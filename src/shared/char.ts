import { router } from "@/router"
import { useCharacterInfo } from "@/store/info/index.ts"
import { ElLoading } from "element-plus"
import { queryCharacter, userChat } from '@/utils/api'
import { useMainStore } from "@/store/main"
import type { Ref } from "vue"
import type { Character, MiniCharacter } from "@/definition/character"
import type { Chat } from "@/definition/chat"
import type { CharacterInfoStore } from "@/store/info/index.ts"
import { bindDefaultPersonaToConversation } from "@/utils/chatPersona"

const preConversationIsSameCharacter = (preChatCharacter: Character, curChatCharacter: Character | MiniCharacter) => {
  return preChatCharacter.uuid === curChatCharacter.uuid
}

/**
 * 会话里的角色资料必须是「完整资料」。
 *
 * 列表接口给的是摘要数据：首页 / 搜索卡片、个人主页的收藏 / 已喜歡列表都只返回
 * uuid / name / cover / bio 这几个字段，没有 gender、photos、user_role。
 * 而聊天页模板里会直接读 character.gender（AI 动作弹窗用的是 v-show，没展开也会参与渲染），
 * 用摘要数据建出来的会话在渲染第一帧就抛 TypeError，整块聊天内容渲染不出来 ——
 * 表现就是「右侧空白、左侧会话列表照常显示」。
 *
 * 所以建会话前要用这里判断是否先补一份完整资料；聊天页也会用它判断历史脏会话要不要自愈。
 */
export const CHARACTER_RENDER_FIELDS = ['gender', 'photos', 'user_role']

export const needsCompleteCharacterInfo = (character?: any) => {
  if (!character?.uuid) return true
  return CHARACTER_RENDER_FIELDS.some((key) => character[key] === undefined)
}

// 创建角色聊天
export const createNewChatData = async(character: Character | MiniCharacter, loading: any) => {
  const characterStore: CharacterInfoStore = useCharacterInfo()
  const mainStore = useMainStore()

  try {
    // 会话里的角色资料（chatArr[i].info）是聊天页渲染的前提：模板上整块内容都在
    // v-if="character.uuid" 里。资料缺 uuid 时会建出一个「会话在、资料不可用」的坏会话，
    // 表现为聊天页右侧整块空白（并且 scrollToBottom 会取到空的滚动容器）。
    // 所以这里直接拦掉，不写这种会话。
    if (!character?.uuid) {
      throw new Error('createNewChatData: character.uuid is missing')
    }

    const res = await userChat({
      userId: mainStore.user?.user_id,
      character: character.uuid
    })
    console.log('init chat 响应:', res)
    const newChat = {
      info: character,
      init: res,
      messages: [],
      ts: new Date()
    }
    // 该版本新建聊天不带灵感回复
    newChat.init.topic = [] ;  //清空灵感回复

    characterStore.addChat(newChat)
    characterStore.changeChat(newChat.init.conversation, false)
    // 新会话显式绑定「当时的默认人设」：之后改默认人设不会影响这个会话
    bindDefaultPersonaToConversation(newChat.init.conversation)
    router.push('/chat')
  } catch (error) {
    console.error('init chat 请求失败:', error)
  } finally {
    loading.close()
  }
}

const enterNewCharacterChat = async(character: Character | MiniCharacter) => {
  const mainStore = useMainStore()

  if (!mainStore.user?.user_id) {
    console.warn("user not login")
    return
  }

  const loading = ElLoading.service({
    lock: false,
    text: 'Loading',
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    // 传入的角色可能不完整：只有 sku / uuid（isMini）或者只有摘要字段
    // （个人主页的收藏 / 已喜歡卡片：uuid / name / cover / bio）。
    // 后者的封面让 isMini 判断为 false，但资料仍然缺 gender 等渲染必需字段，
    // 直接建会话会让聊天页右侧整块空白，所以这里按「缺字段」而不是只看 isMini 来补资料。
    let completeCharacter = character as Character
    if (character.isMini || needsCompleteCharacterInfo(character)) {
      const res = await queryCharacter({
        userId: mainStore.user.user_id,
        characterId: [character.uuid]
      })
      // 接口可能返回不完整 / 空的角色资料（缺 uuid）。这种不能拿来当会话的 info：
      // 缺 uuid 时退回调用方传进来的角色（它一定带 uuid），缺的其它字段由聊天页
      // 的会话资料自愈逻辑再补。
      const fetched = Array.isArray(res) ? res[0] : null
      completeCharacter = fetched?.uuid ? fetched : (character as Character)
    }

    await createNewChatData(completeCharacter, loading)
  } catch (error) {
    loading.close()
    console.error('进入角色聊天失败:', error)
  }
}

/**
 * 进入已有会话时顺手修一次会话资料。
 *
 * 历史遗留的会话可能是用列表摘要数据建的（缺 gender 等字段，聊天页拿到就会渲染报错）。
 * 这次点进来的角色资料更完整时补写回会话，聊天页不用再等自己的自愈请求。
 */
const repairConversationInfo = (
  store: CharacterInfoStore,
  chat: Chat,
  incoming: Character | MiniCharacter
) => {
  const stored = chat?.info
  if (!stored?.uuid) return
  if (!needsCompleteCharacterInfo(stored)) return
  if (needsCompleteCharacterInfo(incoming)) return
  store.updateChatCharacterInfo(incoming, stored.uuid)
}

// 首页进入聊天
export const enterCharacterChatPage = (character: Character | MiniCharacter, chatArr: Ref<Chat[]>) => {
  if (!character || !Array.isArray(chatArr)) {
    console.error("enterCharacterChatPage: character or chatArr is not defined")
    return
  }
  const characterStore: CharacterInfoStore = useCharacterInfo()
  const preChatCharacterIx = chatArr.findIndex (item => item.init.conversation === characterStore.curConversationId)

  if (chatArr.length === 0
    || !Number.isInteger(preChatCharacterIx)
    || preChatCharacterIx < 0
    || preChatCharacterIx >= chatArr.length) {
    // createNewChatData(data);
    enterNewCharacterChat(character)
    return
  }

  // 查找本地的聊天记录
  const preChatCharacter = chatArr[preChatCharacterIx].info
  if (preConversationIsSameCharacter(preChatCharacter, character)) {
    repairConversationInfo(characterStore, chatArr[preChatCharacterIx], character)
    router.push('/chat')
  } else {
    // 上一次聊天的角色和当前角色不一致，查找可能的聊天记录
    const index = chatArr.findIndex(item => item.info.uuid === character.uuid)
    if (index > -1) {
      repairConversationInfo(characterStore, chatArr[index], character)
      characterStore.changeChat(chatArr[index].init.conversation)
      router.push('/chat')
    } else {
      enterNewCharacterChat(character)
    }
  }
}

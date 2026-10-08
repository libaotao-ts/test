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

// 创建角色聊天
export const createNewChatData = async(character: Character | MiniCharacter, loading: any) => {
  const characterStore: CharacterInfoStore = useCharacterInfo()
  const mainStore = useMainStore()

  try {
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
    // 传入的角色是不完整的，只包含sku和uuid等身份信息
    let completeCharacter = character as Character
    if (character.isMini) {
      const res = await queryCharacter({
        userId: mainStore.user.user_id,
        characterId: [character.uuid]
      })
      completeCharacter = res?.[0] || (character as Character)
    }

    await createNewChatData(completeCharacter, loading)
  } catch (error) {
    loading.close()
    console.error('进入角色聊天失败:', error)
  }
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
    router.push('/chat')
  } else {
    // 上一次聊天的角色和当前角色不一致，查找可能的聊天记录
    const index = chatArr.findIndex(item => item.info.uuid === character.uuid)
    if (index > -1) {
      characterStore.changeChat(chatArr[index].init.conversation)
      router.push('/chat')
    } else {
      enterNewCharacterChat(character)
    }
  }
}

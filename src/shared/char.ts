import { router } from "@/router"
import { useCharacterInfo } from "@/store/info/index.ts"
import { ElLoading } from "element-plus"
import { quarySku, queryCharacter, userChat } from '@/utils/api'
import { useMainStore } from "@/store/main"
import { parseActionParams } from "@/utils/global"
import { settingStore as useSettingStore } from "@/store/notPresist"
import type { Ref } from "vue"
import type { Character, MiniCharacter } from "@/definition/character"
import type { Chat } from "@/definition/chat"
import type { CharacterInfoStore } from "@/store/info/index.ts"
import { bindDefaultPersonaToConversation, readCachedDefaultPersonaId } from "@/utils/chatPersona"
import { clearStoryChatHandoff, suppressStoryChatRestore } from '@/utils/story/storyChatHandoff'
import { getPreferredLanguage, resolveSupportedLanguage } from '@/i18n'
import { getSavedChatNickname } from '@/utils/persona'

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

// 进入聊天页的导航方式：
// - push（默认）：从首页 / 搜索 / 创作中心等进入，返回时回到原页面。
// - replace：从角色主页这类「不该留在聊天页后面」的页面进入。
//   否则历史里会变成 角色主页 → 聊天页，聊天页再点返回又回到角色主页，
//   用户看到的就是「聊天页和角色主页来回跳」。
// - back：上一页本来就是聊天页（角色主页是从聊天页打开的），直接退回去，
//   既不新增历史，也不把角色主页留在聊天页后面。
type ChatEntryNavigation = 'push' | 'replace' | 'back'

// 必须带语言前缀：不带前缀的路径会被路由守卫用 next({ ..., replace: false }) 补前缀，
// replace 会被它变成一次 push，历史里就多出一条，聊天页返回又回到来源页。
const chatRoutePath = () => {
  const lang = resolveSupportedLanguage(router.currentRoute.value.params.lang) || getPreferredLanguage()
  return `/${lang}/chat`
}

const navigateToChat = (navigation: ChatEntryNavigation = 'push') => {
  if (navigation === 'back') {
    return router.back()
  }
  if (navigation === 'replace') {
    return router.replace(chatRoutePath())
  }
  return router.push(chatRoutePath())
}

// 创建角色聊天
export const createNewChatData = async(
  character: Character | MiniCharacter,
  loading: any,
  navigation: ChatEntryNavigation = 'push'
) => {
  const characterStore: CharacterInfoStore = useCharacterInfo()
  const mainStore = useMainStore()

  try {
    // 捕获创建开始时的默认人设；请求期间切换预设不影响本次新会话。
    const defaultPersonaId = readCachedDefaultPersonaId()
    // 会话里的角色资料（chatArr[i].info）是聊天页渲染的前提：模板上整块内容都在
    // v-if="character.uuid" 里。资料缺 uuid 时会建出一个「会话在、资料不可用」的坏会话，
    // 表现为聊天页右侧整块空白（并且 scrollToBottom 会取到空的滚动容器）。
    // 所以这里直接拦掉，不写这种会话。
    if (!character?.uuid) {
      throw new Error('createNewChatData: character.uuid is missing')
    }

    const autoGen = characterStore.autoGenGlobalEnabled
    const res = await userChat({
      userId: mainStore.user?.user_id,
      character: character.uuid,
      auto_gen: autoGen
    })
    console.log('init chat 响应:', res)
    const newChat = {
      info: character,
      init: {
        ...res,
        topic: Array.isArray(res?.topic)
          ? res.topic.filter((item: unknown) => typeof item === 'string' && item.trim())
          : []
      },
      messages: [],
      ts: new Date(),
      auto_gen: autoGen
    }

    characterStore.addChat(newChat)
    characterStore.changeChat(newChat.init.conversation, false)
    // 新会话显式绑定「当时的默认人设」：之后改默认人设不会影响这个会话
    bindDefaultPersonaToConversation(newChat.init.conversation, defaultPersonaId)
    await navigateToChat(navigation)
  } catch (error) {
    console.error('init chat 请求失败:', error)
  } finally {
    loading?.close?.()
  }
}

/**
 * 把接口给的 paid 归一成布尔；拿不到明确值时返回 null（无法判定）。
 * 这里不直接取真值：后端若把 paid 返回成 'false' 这种字符串，Boolean('false') 会是 true，
 * 反而把未付费的角色放进来。
 */
const toPaidFlag = (value: unknown): boolean | null => {
  if (typeof value === 'boolean') return value
  if (value === 1 || value === '1' || value === 'true') return true
  if (value === 0 || value === '0' || value === 'false') return false
  return null
}

/**
 * 判定角色是否已付费，返回三态：true 已付费 / false 未付费 / null 无法判定。
 *
 * 优先信 /v3/ai/product 的返回，但它对「无商品记录（免费）的角色」可能返回空对象或
 * 缺 paid 字段，这时不能直接当成未付费（免费角色会被误拦在解锁弹窗外），
 * 要回落到 mainStore.skuList —— 也就是首页卡片 notPaid 用的那份数据：
 * 列表里有数据但查不到这个角色，就说明它是免费的。
 * 两边都给不出结论时返回 null，由调用方决定（当前策略是放行，宁可漏拦也不误拦）。
 */
export const resolveCharacterPaid = (skuRes: any, paySku: string, skuList: any): boolean | null => {
  const fromApi = toPaidFlag(skuRes?.paid)
  if (fromApi !== null) return fromApi

  const list = Array.isArray(skuList) ? skuList : []
  const matched = list.find((item) => item?.sku === paySku)
  const fromList = toPaidFlag(matched?.paid)
  if (fromList !== null) return fromList
  // 与首页 notPaid 同口径：商品列表里有数据但查不到该角色 = 免费
  if (list.length > 0 && !matched) return false

  return null
}

/**
 * 进入一个还没有本地会话的角色。
 *
 * 两步（并行发，避免多一次串行往返）：
 * 1. 补资料：列表给的是摘要数据（缺 gender / photos 等渲染必需字段），直接建会话会让
 *    聊天页右侧整块空白，所以缺字段时先拉一次完整资料；
 * 2. 付费校验：只有明确判出「未付费」时才不建会话，改为弹解锁弹窗
 *    （unlockPhotoDialogModel + unlockTargetType: 'character'，由 unlock-photo.vue 承接）；
 *    接口说不清时回落到 skuList，仍无结论则放行（详见 resolveCharacterPaid）。
 *    这一步曾经在「统一进入聊天逻辑」那次改动里被整体删掉，导致付费角色可以免解锁直接进聊天。
 */
const enterNewCharacterChat = async(
  character: Character | MiniCharacter,
  { navigation = 'push', showLoading = true }: { navigation?: ChatEntryNavigation; showLoading?: boolean } = {}
) => {
  const mainStore = useMainStore()
  const settingStore = useSettingStore()

  if (!mainStore.user?.user_id) {
    console.warn("user not login")
    settingStore.showLogin = true
    return
  }

  const loading = showLoading ? ElLoading.service({
    lock: false,
    text: 'Loading',
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  }) : null

  try {
    // 传入的角色可能不完整：只有 sku / uuid（isMini）或者只有摘要字段
    // （个人主页的收藏 / 已喜歡卡片：uuid / name / cover / bio）。
    // 后者的封面让 isMini 判断为 false，但资料仍然缺 gender 等渲染必需字段，
    // 直接建会话会让聊天页右侧整块空白，所以这里按「缺字段」而不是只看 isMini 来补资料。
    const needCompleteInfo = character.isMini || needsCompleteCharacterInfo(character)
    const completeCharacterPromise = needCompleteInfo
      ? queryCharacter({ userId: mainStore.user.user_id, characterId: [character.uuid] })
      : null

    // 付费校验：和资料请求并行，避免多一次串行往返。
    // sku 缺失时回落到 uuid：本项目里角色的商品 sku 就是它的 uuid
    // （见 router 里 chat?character=xxx 的注释、首页卡片的 skuList 匹配口径），
    // 而个人主页的收藏 / 已喜歡卡片只带 uuid，不带 sku。
    const paySku = character.sku || character.uuid
    const skuPromise = quarySku({
      userId: mainStore.user.user_id,
      sku: paySku
    })

    const [skuRes, completeCharacterRes] = await Promise.all([skuPromise, completeCharacterPromise])
    // 接口可能返回不完整 / 空的角色资料（缺 uuid）。这种不能拿来当会话的 info：
    // 缺 uuid 时退回调用方传进来的角色（它一定带 uuid），缺的其它字段由聊天页
    // 的会话资料自愈逻辑再补。
    const fetched = Array.isArray(completeCharacterRes) ? completeCharacterRes[0] : null
    const completeCharacter = fetched?.uuid ? fetched : (character as Character)

    const nickname = completeCharacter.user_role?.name?.trim() || getSavedChatNickname(mainStore.user.user_id)
    if (!nickname) {
      settingStore.pendingChatCharacterId = character.uuid
      settingStore.personaDialogSource = 'first-open'
      settingStore.personaDialogMode = 'choice'
      settingStore.showPersonaCreate = true
      loading?.close?.()
      return
    }

    // 付费判定：只有「明确未付费」才拦去解锁，其余（已付费 / 无法判定）都正常建会话进聊天。
    // 无法判定时放行是有意为之 —— 接口对免费角色可能返回空对象或缺 paid 字段，
    // 旧写法 `if (skuRes?.paid)` 会把这种免费角色当成未付费，弹解锁窗把用户挡在聊天外面。
    const paid = resolveCharacterPaid(skuRes, paySku, mainStore.skuList)
    if (paid !== false) {
      if (paid === null) {
        console.warn('付费状态无法判定，按免费放行:', { sku: paySku, skuRes })
      }
      await createNewChatData(completeCharacter, loading, navigation)
      return
    }

    // 明确未付费：不建会话，弹解锁弹窗（文案 / 价格都来自接口返回的 action）。
    // action 里没有 title 时旧写法 obj.title.match 会抛 TypeError，这里统一兜底成空串。
    const actionParams = parseActionParams(skuRes?.action)
    const priceMatches = String(actionParams.title || '').match(/\d+/g)
    const needPayGems = priceMatches ? Number(priceMatches[0]) : null
    settingStore.unlockPhotoDialogModel.coverImg = completeCharacter.cover
    settingStore.unlockPhotoDialogModel.targetSku = skuRes?.sku || paySku
    settingStore.unlockPhotoDialogModel.needPayGems = needPayGems || 50
    settingStore.unlockPhotoDialogModel.unlockTargetType = 'character'
    settingStore.unlockPhotoDialogModel.showFlag = true
    loading?.close?.()
  } catch (error) {
    loading?.close?.()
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

// 进入聊天
// navigation 见 navigateToChat：从角色主页进入时传 'replace' / 'back'，
// 避免角色主页留在聊天页后面（否则聊天页的返回又会回到角色主页）。
export const enterCharacterChatPage = async(
  character: Character | MiniCharacter,
  chatArr: Ref<Chat[]> | Chat[],
  { navigation = 'push', showLoading = true }: { navigation?: ChatEntryNavigation; showLoading?: boolean } = {}
) => {
  const chats = Array.isArray(chatArr) ? chatArr : chatArr?.value
  if (!character || !Array.isArray(chats)) {
    console.error("enterCharacterChatPage: character or chatArr is not defined")
    return
  }
  // 已经在聊天页（右侧栏换角色等）时用 replace：同一个 /chat 地址没必要再压一条历史。
  const currentName = router.currentRoute.value.name
  const resolvedNavigation = navigation
    || (currentName === 'chat' || currentName === 'chat-sidebar' ? 'replace' : 'push')
  // 进入的是普通角色聊天：清掉 Story 聊天的恢复标记，并压制切换瞬间的恢复 watcher，
  // 避免旧的 storySessionId 把页面又抢回 Story。
  suppressStoryChatRestore()
  clearStoryChatHandoff()
  const characterStore: CharacterInfoStore = useCharacterInfo()
  // 聊天模式临时挂进来的剧场会话（isStorySession）不是普通聊天，不能在这里复用
  const isNormalChat = (item: Chat) => !(item as any).isStorySession
  const preChatCharacterIx = chats.findIndex(
    item => isNormalChat(item) && item.init.conversation === characterStore.curConversationId
  )

  if (chats.length === 0
    || !Number.isInteger(preChatCharacterIx)
    || preChatCharacterIx < 0
    || preChatCharacterIx >= chats.length) {
    // 当前没有普通会话：这个角色已有普通会话就直接复用，确实没有才新建
    const existingIndex = chats.findIndex(item => isNormalChat(item) && item.info.uuid === character.uuid)
    if (existingIndex > -1) {
      repairConversationInfo(characterStore, chats[existingIndex], character)
      characterStore.changeChat(chats[existingIndex].init.conversation)
      await navigateToChat(resolvedNavigation)
    } else {
      await enterNewCharacterChat(character, { navigation: resolvedNavigation, showLoading })
    }
    return
  }

  // 查找本地的聊天记录
  const preChatCharacter = chats[preChatCharacterIx].info
  if (preConversationIsSameCharacter(preChatCharacter, character)) {
    repairConversationInfo(characterStore, chats[preChatCharacterIx], character)
    await navigateToChat(resolvedNavigation)
  } else {
    // 上一次聊天的角色和当前角色不一致，查找可能的聊天记录
    const index = chats.findIndex(item => isNormalChat(item) && item.info.uuid === character.uuid)
    if (index > -1) {
      repairConversationInfo(characterStore, chats[index], character)
      characterStore.changeChat(chats[index].init.conversation)
      await navigateToChat(resolvedNavigation)
    } else {
      await enterNewCharacterChat(character, { navigation: resolvedNavigation, showLoading })
    }
  }
}

import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { queryCharacter } from '@/utils/api'

/**
 * 「本地化数据」的语言标记。
 *
 * 接口返回的角色内容（名字、简介、标签、开场白）都是跟着请求头 x-language 走的，
 * 而下面这些是本地缓存，切语言后仍然是上一次语言的快照：
 *   - 会话列表里的角色资料 chatArr[i].info（聊天左侧边栏的人物、聊天页头部角色名/头像）
 *   - 角色主页的预取缓存 pendingCharacterForRole（不处理的话会一直显示旧语言的角色内容）
 *   - 灵感推荐句子 inspirationAutoReply.byConversation（按语言生成，需要重新生成）
 *
 * 用户切语言会整页重载（setUserLanguage → window.location.assign），所以这里在启动后
 * 对比一次标记，语言变了就按新语言重新拉一遍 / 清空，避免界面已经换了语言、角色内容还是旧的。
 */
const DATA_LANGUAGE_KEY = 'localizedDataLanguage'

export const readLocalizedDataLanguage = () => {
  try {
    return localStorage.getItem(DATA_LANGUAGE_KEY) || ''
  } catch {
    return ''
  }
}

export const writeLocalizedDataLanguage = (language) => {
  try {
    localStorage.setItem(DATA_LANGUAGE_KEY, String(language || ''))
  } catch {
    // 无痕模式等写不进去时忽略：本次会话仍然会按新语言拉一次
  }
}

/**
 * 语言没变 → 什么都不做，返回 false。
 * 语言变了 → 作废本地缓存并按新语言重新拉一次角色信息，返回 true。
 */
export const syncLocalizedDataForLanguage = async(language) => {
  const lang = String(language || '')
  if (!lang) return false
  if (readLocalizedDataLanguage() === lang) return false

  const characterStore = useCharacterInfo()
  const mainStore = useMainStore()

  // 会话列表是从 IndexedDB 异步恢复的：必须等它回来再判断，
  // 否则会把「还没恢复」当成「没有会话需要刷新」，标记写下去之后就再也不会补刷了。
  await characterStore.$hydrate?.()
  await mainStore.$hydrate?.()

  // 先记下新语言：即使下面的请求失败，也不必每次启动都重来一遍
  writeLocalizedDataLanguage(lang)

  // 角色主页预取缓存作废（角色页会按新语言重新拉）；灵感句子清掉，用户下次点灵感时按新语言重生成
  characterStore.pendingCharacterForRole = null
  characterStore.clearAllInspiration?.()

  const chats = Array.isArray(characterStore.chatArr) ? characterStore.chatArr : []
  const uuids = [...new Set(chats.map(item => item?.info?.uuid).filter(Boolean))]
  if (!uuids.length) return true

  try {
    const res = await queryCharacter({
      userId: mainStore.user?.user_id,
      characterId: uuids
    })
    const list = Array.isArray(res) ? res : []
    if (!list.length) return true

    list.forEach(info => {
      if (info?.uuid) characterStore.updateChatCharacterInfo(info, info.uuid)
    })

    // 还没聊过的新会话：开场白在服务端是随会话存的快照，用本地化后的角色 greeting 对齐；
    // 已经有消息的会话只换角色资料，不动聊过的内容。
    const freshByUuid = new Map(list.map(info => [info?.uuid, info]))
    chats.forEach(item => {
      if (item?.messages?.length) return
      const fresh = freshByUuid.get(item?.info?.uuid)
      if (fresh?.greeting && item?.init?.message) {
        if (Array.isArray(item.init.message.greeting_blocks) && item.init.message.greeting_blocks.length) {
          item.init.message.greeting_blocks = item.init.message.greeting_blocks.map(block =>
            block?.type === 'text' ? { ...block, text: fresh.greeting } : block
          )
        } else {
          item.init.message.content = fresh.greeting
        }
        if (item.init.messageNew) {
          item.init.messageNew = {
            ...item.init.message,
            ts: item.init.messageNew.ts || item.init.message.ts
          }
        }
      }
    })
    return true
  } catch (error) {
    console.warn('[i18n] 语言切换后刷新本地化数据失败:', error)
    return false
  }
}

import { reactive, computed } from 'vue'
import { switchChatProfile } from '@/utils/api'

/**
 * 会话 ↔ 人设 的绑定。
 *
 * 产品口径：默认人设只对「此后新建的会话」生效 —— 一个已经在用人设 B 的会话，
 * 不应该因为默认人设改成 A 就跟着变成 A。为此这里做两件事：
 *
 *  1. 按会话记录该会话用的人设（本地映射 personaCurrentIdMap），显示层只认这条记录，
 *     不再每次现取 is_default（原来那样会让所有历史会话跟着默认变）。
 *  2. 新建会话时，把「当时的默认人设」显式绑定给这个会话（服务端 + 本地映射），
 *     这样后端也就有了这条会话的记录，之后改默认不影响它。
 */

export const PERSONA_MAP_KEY = 'personaCurrentIdMap'
const DEFAULT_PERSONA_KEY = 'personaDefaultId'

/**
 * 共享的「当前人设」显示状态。
 * 人设列表 / 当前会话使用的人设由 chat-right-sidebar 负责写入（拉列表、切会话、切换人设时更新），
 * chat-content 读取它来渲染用户消息气泡的头像，保证两侧用同一份数据。
 */
export const personaDisplayState = reactive({
  list: [],
  currentId: ''
})

// 当前使用的人设：会话记录优先，其次 is_default，否则第一个
export const currentPersona = computed(() => {
  const list = personaDisplayState.list
  if (!list.length) return null
  return list.find((p) => p.uuid === personaDisplayState.currentId)
    || list.find((p) => p.is_default)
    || list[0]
})

export const readPersonaMap = () => {
  try {
    const map = JSON.parse(localStorage.getItem(PERSONA_MAP_KEY) || '{}')
    return map && typeof map === 'object' ? map : {}
  } catch {
    return {}
  }
}

export const writePersonaByConversation = (conversationId, personaId) => {
  if (!conversationId) return
  try {
    const map = readPersonaMap()
    if (personaId) {
      map[conversationId] = personaId
    } else {
      delete map[conversationId]
    }
    localStorage.setItem(PERSONA_MAP_KEY, JSON.stringify(map))
  } catch (error) {
    console.error('记录会话人设失败:', error)
  }
}

/**
 * 缓存「当前默认人设」的 id。
 * 建会话的入口（探索页 / 角色主页 / 创作页 / 侧栏）手里没有人设列表，
 * 缓存一份就不用为绑定多打一次列表接口。侧栏每次拉到列表后刷新它。
 */
export const cacheDefaultPersonaId = (personaId) => {
  try {
    localStorage.setItem(DEFAULT_PERSONA_KEY, personaId || '')
  } catch (error) {
    console.error('缓存默认人设失败:', error)
  }
}

export const readCachedDefaultPersonaId = () => {
  try {
    return localStorage.getItem(DEFAULT_PERSONA_KEY) || ''
  } catch {
    return ''
  }
}

/**
 * 人设被删除时调用：清掉各会话对它的绑定，使这些会话回落到默认人设。
 * （放在这里是为了让「会话→人设映射」的读写只有一个出处）
 */
export const clearPersonaFromAllConversations = (personaUuid) => {
  if (!personaUuid) return
  try {
    const map = readPersonaMap()
    let changed = false
    Object.keys(map).forEach((conversationId) => {
      if (map[conversationId] === personaUuid) {
        delete map[conversationId]
        changed = true
      }
    })
    if (changed) localStorage.setItem(PERSONA_MAP_KEY, JSON.stringify(map))
  } catch (error) {
    console.error('清除会话人设记录失败:', error)
  }
}

/**
 * 新建会话后调用：把当时的默认人设显式绑定给这个会话。
 *
 * 刻意「不 await + 自己吞异常」：绑定失败不该影响建会话、也不该拦住进入聊天。
 * 本地映射先写（乐观），所以即使接口失败，显示层和实际用的默认人设也是一致的。
 */
export const bindDefaultPersonaToConversation = (conversationId) => {
  const profileId = readCachedDefaultPersonaId()
  if (!conversationId || !profileId) return

  writePersonaByConversation(conversationId, profileId)
  switchChatProfile({ profileId, conversationId }).catch((error) => {
    console.error('新会话绑定默认人设失败:', error)
  })
}

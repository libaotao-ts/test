import { reactive, computed } from 'vue'
import { getCharacterCollection, switchChatProfile } from '@/utils/api'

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
// 人设最近一次「保存修改」的时间：列表接口不一定按修改时间排序，
// 本地记一份，回到个人中心 / 创作中心时把刚改过的人设排到预设人设后面。
const PERSONA_EDITED_AT_KEY = 'personaEditedAt'
const PERSONA_LIST_CACHE_PREFIX = 'personaListCache:'
const PERSONA_LIST_CACHE_VERSION = 2
const PERSONA_LIST_CACHE_TTL = 10 * 60 * 1000

const personaListCacheKey = (userId) => `${PERSONA_LIST_CACHE_PREFIX}${String(userId || '')}`

export const readPersonaListCache = (userId) => {
  if (!userId) return null
  try {
    const cached = JSON.parse(localStorage.getItem(personaListCacheKey(userId)) || 'null')
    if (!cached || cached.version !== PERSONA_LIST_CACHE_VERSION || !Array.isArray(cached.data)) return null
    return {
      data: cached.data,
      updatedAt: Number(cached.updatedAt) || 0,
      version: cached.version
    }
  } catch {
    return null
  }
}

export const writePersonaListCache = (userId, data) => {
  if (!userId || !Array.isArray(data)) return
  try {
    localStorage.setItem(personaListCacheKey(userId), JSON.stringify({
      version: PERSONA_LIST_CACHE_VERSION,
      updatedAt: Date.now(),
      data
    }))
  } catch (error) {
    console.error('缓存人设列表失败:', error)
  }
}

export const clearPersonaListCache = (userId) => {
  if (!userId) return
  try {
    localStorage.removeItem(personaListCacheKey(userId))
  } catch (error) {
    console.error('清除人设列表缓存失败:', error)
  }
}

export const isPersonaListCacheStale = (cache) =>
  !cache || !cache.updatedAt || Date.now() - cache.updatedAt >= PERSONA_LIST_CACHE_TTL

export const refreshPersonaListCache = async(userId) => {
  if (!userId) return []
  clearPersonaListCache(userId)
  try {
    const res = await getCharacterCollection({ userId, type: 3, page: 1 })
    const data = mergeLocalDefaultIntoPersonaList(Array.isArray(res?.data) ? res.data : [])
    writePersonaListCache(userId, data)
    // 只做初始化：本地已有默认人设时，旧列表里的 is_default 不能把它覆盖掉。
    syncDefaultPersonaFromServer(data)
    return data
  } catch (error) {
    console.error('刷新人设列表缓存失败:', error)
    return []
  }
}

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

const personaIdOf = (item) => String(item?.uuid || item?.character_id || '')

/**
 * 用户刚在创作中心设置的默认人设，不能被随后返回的旧列表覆盖。
 * 本地默认人设还在列表里时，把它标成 is_default；不在列表里则保持接口原样
 *（通常是该人设已被删除，由 syncDefaultPersonaFromServer 回落到服务端默认）。
 */
export const mergeLocalDefaultIntoPersonaList = (list) => {
  const source = Array.isArray(list) ? list : []
  const localId = readCachedDefaultPersonaId()
  if (!localId || !source.some((item) => personaIdOf(item) === localId)) return source
  return source.map((item) => ({ ...item, is_default: personaIdOf(item) === localId }))
}

/**
 * 服务端列表只负责「初始化」本地默认人设：
 * - 本地还没有默认人设时，采用接口的 is_default；
 * - 本地已有默认人设时保持不动。
 *
 * 不能反过来用接口覆盖本地值：列表接口不一定返回 is_default，且刚设置默认后
 * 接口可能短暂返回旧值，无条件覆盖会让用户刚设置的预设变回旧人设。
 */
export const syncDefaultPersonaFromServer = (list) => {
  const source = Array.isArray(list) ? list : []
  const localId = readCachedDefaultPersonaId()
  if (localId) return localId
  const serverId = personaIdOf(source.find((item) => item.is_default))
  if (serverId) cacheDefaultPersonaId(serverId)
  return serverId
}

const readPersonaEditedAt = () => {
  try {
    const map = JSON.parse(localStorage.getItem(PERSONA_EDITED_AT_KEY) || '{}')
    return map && typeof map === 'object' ? map : {}
  } catch {
    return {}
  }
}

/** 人设保存成功后记录修改时间，列表排序用（最近修改的排在预设人设后面）。 */
export const markPersonaEdited = (personaId) => {
  const id = String(personaId || '').trim()
  if (!id) return
  try {
    const map = readPersonaEditedAt()
    map[id] = Date.now()
    localStorage.setItem(PERSONA_EDITED_AT_KEY, JSON.stringify(map))
  } catch {
    // localStorage 不可用时只是排序回退到接口顺序，不影响功能
  }
}

const personaCreatedAtOf = (item) => {
  const value = item?.created_at
    ?? item?.createdAt
    ?? item?.create_time
    ?? item?.createTime
    ?? item?.ts
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (value === undefined || value === null || value === '') return 0
  const numeric = Number(value)
  if (Number.isFinite(numeric)) return numeric
  const parsed = Date.parse(String(value))
  return Number.isFinite(parsed) ? parsed : 0
}

/**
 * 人设列表排序：预设人设始终第一，其余按最近修改时间从新到旧。
 *
 * 未修改过的人设不再依赖接口返回顺序（接口顺序会随「最近使用」变化，
 * 导致切换人设后各页面顺序不一致）：再按创建时间从新到旧，最后按 uuid 兜底，
 * 保证同一批人设在聊天页 / Story / 创作中心拿到的是完全相同的固定顺序。
 * 默认人设 id 优先取接口的 is_default，其次用本地缓存兜底（列表接口不一定返回该字段）。
 */
export const sortPersonaList = (list) => {
  const source = Array.isArray(list) ? [...list] : []
  const idOf = (item) => String(item?.uuid || item?.character_id || '')
  const editedAt = readPersonaEditedAt()

  const defaultId = idOf(source.find((item) => item.is_default)) || readCachedDefaultPersonaId()
  const defaultIndex = defaultId ? source.findIndex((item) => idOf(item) === defaultId) : -1

  const rest = source
    .map((item) => ({ item, at: Number(editedAt[idOf(item)]) || 0, createdAt: personaCreatedAtOf(item) }))
    .filter((_, index) => index !== defaultIndex)
    .sort((a, b) => (b.at - a.at)
      || (b.createdAt - a.createdAt)
      || idOf(a.item).localeCompare(idOf(b.item)))

  return defaultIndex >= 0 ? [source[defaultIndex], ...rest.map((entry) => entry.item)] : rest.map((entry) => entry.item)
}

// ---- 我的创作（OC）最近修改排序 ----
// 和人设分开存：创作中心「我的创作」点进来编辑保存后，这张卡要排到第一位。
const CHARACTER_EDITED_AT_KEY = 'characterEditedAt'

const readCharacterEditedAt = () => {
  try {
    const map = JSON.parse(localStorage.getItem(CHARACTER_EDITED_AT_KEY) || '{}')
    return map && typeof map === 'object' ? map : {}
  } catch {
    return {}
  }
}

export const markCharacterEdited = (characterId) => {
  const id = String(characterId || '').trim()
  if (!id) return
  try {
    const map = readCharacterEditedAt()
    map[id] = Date.now()
    localStorage.setItem(CHARACTER_EDITED_AT_KEY, JSON.stringify(map))
  } catch {
    // 存储不可用时保持接口顺序，不影响功能
  }
}

/** 「我的创作」排序：刚编辑保存过的排最前，其余保持接口顺序。 */
export const sortCharactersByRecentEdit = (list) => {
  const source = Array.isArray(list) ? [...list] : []
  const idOf = (item) => String(item?.uuid || item?.character_id || '')
  const editedAt = readCharacterEditedAt()
  return source
    .map((item, index) => ({ item, index, at: Number(editedAt[idOf(item)]) || 0 }))
    .sort((a, b) => (b.at - a.at) || (a.index - b.index))
    .map((entry) => entry.item)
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
export const bindDefaultPersonaToConversation = (
  conversationId,
  personaId = readCachedDefaultPersonaId()
) => {
  const profileId = String(personaId || '').trim()
  if (!conversationId || !profileId) return

  writePersonaByConversation(conversationId, profileId)
  switchChatProfile({ profileId, conversationId }).catch((error) => {
    console.error('新会话绑定默认人设失败:', error)
  })
}

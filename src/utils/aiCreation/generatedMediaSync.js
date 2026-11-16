import { useAiCreationStore } from '@/store/aiCreation'
import { readUserSession, writeUserSession } from '@/store/aiCreation/session'
import {
  MEDIA_TYPE,
  TASK_STATUS,
  mergeHistoryCards,
  normalizeCompletedTaskHistoryCard,
  normalizeHistoryCard
} from '@/utils/aiCreation/aiCreationModels'
import { characterMediaStorageKey, readCharacterMediaEntries } from '@/utils/aiCreation/characterMediaEntries'
import { isSignedUrlExpired } from '@/utils/aiCreation/signedMediaUrl'

/**
 * AI 生成媒体（图片 / 视频）在四个入口之间的同步：
 * - AI 创作历史记录（用户级）
 * - 角色主页的「图片 / 视频」列表（角色级）
 * - 个人中心 / 个人主页的相册（用户级）
 * - 聊天页右侧栏的相簿 / 影片（角色级）
 *
 * 四个入口的数据源并不相同：角色主页与聊天侧栏读本地角色记录
 * `char-media:<userId>:<characterId>`，AI 创作历史读「服务端历史 + 本地任务」，
 * 个人中心相册此前只读服务端历史。各自为政的结果就是「这里删了，那边还在」、
 * 「这里生成了，那边看不到」。这里把这两件事收敛到一处：
 *
 * 1. 读：把本地记录（本地任务 + 各角色的本地媒体记录）聚合成用户级卡片，
 *    供只有服务端数据的页面（个人中心相册）补齐刚生成、服务端还没落库的内容；
 * 2. 删：统一清掉所有本地缓存，并留下「已删除」标记，服务端列表尚未更新时
 *    也不会把删掉的卡片又显示回来。
 */

const TASK_SCOPE = 'tasks'
const DELETED_MEDIA_KEY_PREFIX = 'gen-media-deleted'
// 服务端删除后列表可能短暂延迟：标记保留 7 天足够跨过这段时间，又不会无限增长。
const DELETED_MEDIA_TTL_MS = 7 * 24 * 60 * 60 * 1000
const DELETED_MEDIA_LIMIT = 200

const scopeUserId = userId => String(userId || '')

const deletedMediaStorageKey = userId =>
  `${DELETED_MEDIA_KEY_PREFIX}:${scopeUserId(userId) || 'guest'}`

const characterMediaKeyPrefix = userId => characterMediaStorageKey(scopeUserId(userId), '')

const hasStorage = () => typeof localStorage !== 'undefined'

const readDeletedTaskIds = (userId) => {
  if (!hasStorage()) return new Set()
  try {
    const raw = readDeletedMediaRecords(userId)
    const now = Date.now()
    return new Set(
      raw
        .filter(item => item.taskId && now - item.ts <= DELETED_MEDIA_TTL_MS)
        .map(item => item.taskId)
    )
  } catch {
    return new Set()
  }
}

// 原始标记记录（含过期的），写回时需要保留它们各自的时间，不能统一刷新成当前时间。
const readDeletedMediaRecords = (userId) => {
  if (!hasStorage()) return []
  try {
    const raw = JSON.parse(localStorage.getItem(deletedMediaStorageKey(userId)) || '[]')
    if (!Array.isArray(raw)) return []
    return raw
      .map(item => ({
        taskId: String(item?.taskId || ''),
        ts: Number(item?.ts || 0)
      }))
      .filter(item => item.taskId)
  } catch {
    return []
  }
}

// 记录「这条媒体已经被删掉」：删除接口成功后就该标记，
// 否则服务端历史 / 角色相簿接口晚一步更新，卡片会带着坏图重新出现。
// 角色主页 / 个人中心相册 / 聊天右侧栏三个入口共用这一份标记，
// 任一入口删除后其余入口也会过滤掉；普通聊天、Story 聊天和 Story 历史不读它，仍正常展示。
export const markGeneratedMediaDeleted = (taskId, userId) => {
  const id = String(taskId || '')
  if (!id) return false
  if (!hasStorage()) throw new Error('localStorage is unavailable')
  try {
    const now = Date.now()
    const next = [
      { taskId: id, ts: now },
      ...readDeletedMediaRecords(userId).filter(
        item => item.taskId !== id && now - item.ts <= DELETED_MEDIA_TTL_MS
      )
    ].slice(0, DELETED_MEDIA_LIMIT)
    localStorage.setItem(deletedMediaStorageKey(userId), JSON.stringify(next))
    return true
  } catch (error) {
    // 让调用方感知写入失败，避免 UI 显示删除成功但刷新后媒体复现。
    console.warn('[AI创作] 写入媒体删除标记失败:', error)
    throw error
  }
}

// 兜底判断：物理清缓存覆盖不到的地方（服务端列表、当前会话里已加载的卡片）靠它过滤。
export const isGeneratedMediaDeleted = (taskId, userId) => {
  const id = String(taskId || '')
  return Boolean(id) && readDeletedTaskIds(userId).has(id)
}

const defaultTaskIdOf = card => String(card?.taskId ?? card?.task_id ?? '')

/**
 * 过滤掉已删除的媒体卡片。列表接口的字段口径不统一（taskId / task_id），
 * 用 taskIdOf 可以按调用方的结构取值。
 */
export const filterDeletedGeneratedMedia = (cards, userId, taskIdOf = defaultTaskIdOf) => {
  const list = Array.isArray(cards) ? cards : []
  if (!list.length) return list
  const deleted = readDeletedTaskIds(userId)
  if (!deleted.size) return list
  return list.filter(card => !deleted.has(String(taskIdOf(card) || '')))
}

// 本地任务：store 已绑定当前用户时用内存里的（最新），否则读持久化会话，避免为了读数据切换作用域。
const readLocalTasks = (userId) => {
  const aiStore = useAiCreationStore()
  if (scopeUserId(aiStore.activeUserId) === scopeUserId(userId)) {
    return Array.isArray(aiStore.tasks) ? aiStore.tasks : []
  }
  if (!hasStorage()) return []
  try {
    const saved = readUserSession(localStorage, TASK_SCOPE, userId, { tasks: [] })
    return Array.isArray(saved?.tasks) ? saved.tasks : []
  } catch {
    return []
  }
}

const buildCharacterMediaCard = (entry, characterId) => {
  const taskId = String(entry?.taskId || '')
  const resultUrl = String(entry?.resultUrl || '')
  if (!taskId || !resultUrl) return null
  const isVideo = entry.mediaType === MEDIA_TYPE.VIDEO
  const card = normalizeHistoryCard({
    taskId,
    type: entry.mediaType,
    ...(isVideo ? { video: resultUrl } : { image: resultUrl }),
    cover: entry.posterUrl,
    description: entry.prompt,
    paid: entry.paid
  })
  if (!card) return null
  card.characterId = String(characterId || '')
  card.createdAt = Number(entry?.addedAt || 0)
  return card
}

// 当前用户名下所有角色的本地媒体记录（一个角色一个 key）
export const readUserCharacterMediaScopes = (userId, options = {}) => {
  if (!hasStorage()) return []
  const prefix = characterMediaKeyPrefix(userId)
  const scopes = []
  try {
    const keys = []
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index)
      if (key && key.startsWith(prefix)) keys.push(key)
    }
    keys.forEach(key => {
      const characterId = key.slice(prefix.length)
      const entries = readCharacterMediaEntries(scopeUserId(userId), characterId, options)
      if (entries.length) scopes.push({ characterId, entries })
    })
  } catch {
    return []
  }
  return scopes
}

/**
 * 用户在本地见过的全部生成媒体（本地任务 + 各角色的本地记录），统一成历史卡片结构。
 * 服务端历史还没更新的刚生成内容，靠它补齐；已删除的卡片在这里被摘掉。
 *
 * 签名地址已经失效的旧记录不合并：这些地址渲染出来只会是破图，
 * 长期数据以服务端历史为准（角色主页另有地址续期逻辑，这里没有）。
 */
export const readUserGeneratedMediaCards = (userId) => {
  const scope = scopeUserId(userId)
  if (!scope) return []
  const deleted = readDeletedTaskIds(userId)
  const cards = []

  readLocalTasks(userId).forEach(task => {
    if (task?.status !== TASK_STATUS.COMPLETED) return
    if (deleted.has(String(task.taskId || ''))) return
    const card = normalizeCompletedTaskHistoryCard(task)
    if (!card) return
    if (isSignedUrlExpired(card.resultUrl)) return
    card.characterId = String(task.requestSnapshot?.character || '')
    card.createdAt = Number(task.completedAt || task.createdAt || 0)
    cards.push(card)
  })

  readUserCharacterMediaScopes(userId).forEach(({ characterId, entries }) => {
    entries.forEach(entry => {
      if (deleted.has(String(entry?.taskId || ''))) return
      const card = buildCharacterMediaCard(entry, characterId)
      if (card && !isSignedUrlExpired(card.resultUrl)) cards.push(card)
    })
  })

  // 去重（同一 taskId 在任务和角色记录里各有一份），本地任务带完成时间，排在前面。
  return mergeHistoryCards([], cards)
    .sort((left, right) => Number(right.createdAt || 0) - Number(left.createdAt || 0))
}

const removeTaskFromLocalTaskCache = (taskId, userId) => {
  const id = String(taskId || '')
  if (!id) return false
  const aiStore = useAiCreationStore()
  if (scopeUserId(aiStore.activeUserId) === scopeUserId(userId)) {
    const next = aiStore.tasks.filter(task => String(task.taskId || '') !== id)
    if (next.length === aiStore.tasks.length) return false
    aiStore.tasks = next
    aiStore.persist()
    return true
  }
  if (!hasStorage()) return false
  try {
    const saved = readUserSession(localStorage, TASK_SCOPE, userId, null)
    if (!saved || !Array.isArray(saved.tasks)) return false
    const next = saved.tasks.filter(task => String(task.taskId || '') !== id)
    if (next.length === saved.tasks.length) return false
    writeUserSession(localStorage, TASK_SCOPE, userId, { ...saved, tasks: next })
    return true
  } catch {
    return false
  }
}

/**
 * 删除媒体成功后统一清理本地缓存：这条媒体可能同时存在于多个角色的本地记录
 * （例如同一个角色列表 + 聊天页补录），只清当前角色的话，换个入口又会显示回来。
 *
 * @returns {{ characterIds: string[], removedTasks: number }}
 */
export const purgeGeneratedMediaCaches = ({ taskId, userId } = {}) => {
  const id = String(taskId || '').trim()
  if (!id) return { characterIds: [], removedTasks: 0 }
  const scope = scopeUserId(userId)
  const characterIds = []

  if (hasStorage()) {
    readUserCharacterMediaScopes(scope).forEach(({ characterId }) => {
      const key = characterMediaStorageKey(scope, characterId)
      const current = readCharacterMediaEntries(scope, characterId)
      const next = current.filter(entry => String(entry?.taskId || '') !== id)
      if (next.length === current.length) return
      try {
        localStorage.setItem(key, JSON.stringify(next))
        characterIds.push(characterId)
      } catch {
        // 写不进去时忽略：展示层还有「已删除」标记兜底
      }
    })
  }

  const removedTasks = removeTaskFromLocalTaskCache(id, scope) ? 1 : 0
  markGeneratedMediaDeleted(id, scope)
  return { characterIds, removedTasks }
}

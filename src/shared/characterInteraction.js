import { ElMessage } from 'element-plus'
import i18n from '@/i18n'
import { settingStore } from '@/store/notPresist'
import { useMainStore } from '@/store/main'
import { favorite, like, unfavorite, unlike } from '@/utils/api'

const interactionRequestLocks = new Map()

/**
 * 提交角色的点赞 / 收藏切换请求。
 *
 * 约定的接口行为（与移动端一致）：
 * - 入参 { userId, characterId }
 * - 成功返回 { success: true, message: 'Liked successfully' }
 * - 返回值里没有数量，所以数量由调用方做本地 ±1（乐观更新），失败时回滚
 *
 * 调用方负责乐观更新与回滚，这里只负责登录校验、挑接口、解析返回值。
 */
export const submitCharacterInteraction = async({ type, active, characterId }) => {
  const userId = String(useMainStore().user?.user_id || '')
  if (!userId) {
    settingStore().showLogin = true
    ElMessage.warning(i18n.global.t('store.userNotLoggedIn'))
    return { ok: false, reason: 'login_required' }
  }

  if (!characterId) return { ok: false, reason: 'missing_character' }

  const requestKey = `${userId}:${characterId}:${type}`
  if (interactionRequestLocks.has(requestKey)) {
    return { ok: false, reason: 'in_flight' }
  }

  const request = type === 'favorite'
    ? (active ? favorite : unfavorite)
    : (active ? like : unlike)

  interactionRequestLocks.set(requestKey, true)

  try {
    const res = await request({ userId, characterId })
    // 后端用 success 字段表示业务结果，失败时把后端文案透出
    if (res && res.success === false) {
      ElMessage.error(res.message || i18n.global.t('common.unexpectedErrorTryLater'))
      return { ok: false, reason: res.message || 'request_failed' }
    }
    return { ok: true, userId }
  } catch (error) {
    console.error('[characterInteraction] 点赞/收藏请求失败:', error)
    ElMessage.error(i18n.global.t('common.unexpectedErrorTryLater'))
    return { ok: false, reason: 'request_error', error }
  } finally {
    interactionRequestLocks.delete(requestKey)
  }
}

/**
 * 点赞 / 收藏的本地意图缓存。
 *
 * 背景：后端落库有延迟，而且点赞/收藏接口只返回 { success }，不带最新状态。
 * 用户点完立刻退出再进页面时，读到的还是服务端的旧状态，看起来就像"没保存"。
 *
 * 这里把用户最后一次点击的意图按「用户 + 角色 + 维度」缓存在本地：
 * - 页面拿到服务端数据后，用本地意图覆盖（计数按 ±1 修正）
 * - 服务端追上（值一致）或缓存在 TTL 内没被确认时，自动清理，之后完全以服务端为准
 * - 请求失败时调用方会清掉对应维度的意图，避免本地留下错误状态
 */

const INTENT_STORAGE_PREFIX = 'characterInteractionIntent'

// 本地意图最多保留 5 分钟：超过就认为服务端已经落库（或这次点击彻底失败），以服务端为准
const INTENT_TTL_MS = 5 * 60 * 1000

// 单个用户最多缓存多少个角色的意图，避免 localStorage 无限增长
const INTENT_MAX_CHARACTERS = 50

const getIntentUserId = () => {
  try {
    return String(useMainStore().user?.user_id || '')
  } catch {
    return ''
  }
}

const intentStorageKey = userId => `${INTENT_STORAGE_PREFIX}:${userId}`

const readIntentStore = (userId) => {
  try {
    const raw = localStorage.getItem(intentStorageKey(userId))
    const parsed = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

const writeIntentStore = (userId, store) => {
  try {
    const entries = Object.entries(store)
    if (entries.length > INTENT_MAX_CHARACTERS) {
      // 超出上限时丢最早更新的记录（按各维度里最新的时间戳排序）
      const latestAt = record => Math.max(...Object.values(record || {}).map(item => Number(item?.at) || 0), 0)
      entries
        .sort((a, b) => latestAt(a[1]) - latestAt(b[1]))
        .slice(0, entries.length - INTENT_MAX_CHARACTERS)
        .forEach(([characterId]) => { delete store[characterId] })
    }
    localStorage.setItem(intentStorageKey(userId), JSON.stringify(store))
  } catch {
    // 无痕模式等写不进去时忽略，本次会话仍按内存里的乐观更新展示
  }
}

// 记录一次点击意图（点赞或收藏，两个维度互不影响）
export const markInteractionIntent = (characterId, type, value) => {
  const userId = getIntentUserId()
  const key = String(characterId || '')
  if (!userId || !key || !type) return

  const store = readIntentStore(userId)
  store[key] = { ...(store[key] || {}), [type]: { value: Boolean(value), at: Date.now() } }
  writeIntentStore(userId, store)
}

// 请求失败时清掉对应维度的意图（另一个维度保留）
export const clearInteractionIntent = (characterId, type) => {
  const userId = getIntentUserId()
  const key = String(characterId || '')
  if (!userId || !key || !type) return

  const store = readIntentStore(userId)
  const record = store[key]
  if (!record || !record[type]) return

  delete record[type]
  if (!Object.keys(record).length) delete store[key]
  writeIntentStore(userId, store)
}

/**
 * 用本地意图修正服务端返回的点赞/收藏状态。
 * 传进来的都是服务端原始值，返回合并后的 { liked, favorited, likes, favorites }。
 */
export const resolveInteractionState = ({ characterId, liked = false, favorited = false, likes = 0, favorites = 0 }) => {
  const resolved = {
    liked: Boolean(liked),
    favorited: Boolean(favorited),
    likes: Number(likes) || 0,
    favorites: Number(favorites) || 0
  }

  const userId = getIntentUserId()
  const key = String(characterId || '')
  if (!userId || !key) return resolved

  const store = readIntentStore(userId)
  const record = store[key]
  if (!record) return resolved

  const now = Date.now()
  let storeChanged = false

  const applyIntent = (type, field, countField) => {
    const intent = record[type]
    if (!intent) return

    // 过期：以服务端为准，清掉本地意图
    if (now - (Number(intent.at) || 0) > INTENT_TTL_MS) {
      delete record[type]
      storeChanged = true
      return
    }
    // 服务端已经追上：本地意图完成使命，清掉
    if (resolved[field] === Boolean(intent.value)) {
      delete record[type]
      storeChanged = true
      return
    }
    // 服务端还没追上：按本地意图展示，并把计数补上/减掉
    resolved[field] = Boolean(intent.value)
    resolved[countField] = Math.max(0, resolved[countField] + (resolved[field] ? 1 : -1))
  }

  applyIntent('like', 'liked', 'likes')
  applyIntent('favorite', 'favorited', 'favorites')

  if (!Object.keys(record).length) {
    delete store[key]
    storeChanged = true
  }
  if (storeChanged) writeIntentStore(userId, store)

  return resolved
}

/**
 * 把「本地还没被服务端确认的点击意图」叠加到给定状态上。
 *
 * 与 resolveInteractionState 的区别：
 * - 以调用方传入的状态为基准（通常是界面上正在显示的值），只补本地意图带来的差异，
 *   不回落服务端快照 —— 首页卡片这类组件的服务端快照可能比界面还旧，
 *   直接回落会把用户刚点出来的状态又抹回去；
 * - 不清缓存：意图留给其它页面用，由 resolveInteractionState 或 TTL 收尾。
 *
 * 用途：首页卡片被 keep-alive 缓存、不会重建，从角色主页点完赞 / 收藏回到首页时，
 * 需要在重新激活的那一刻补一次同步。
 */
export const applyPendingInteractionIntent = ({ characterId, liked = false, favorited = false, likes = 0, favorites = 0 }) => {
  const merged = {
    liked: Boolean(liked),
    favorited: Boolean(favorited),
    likes: Number(likes) || 0,
    favorites: Number(favorites) || 0
  }

  const userId = getIntentUserId()
  const key = String(characterId || '')
  if (!userId || !key) return merged

  const record = readIntentStore(userId)[key]
  if (!record) return merged

  const now = Date.now()

  const mergeIntent = (type, field, countField) => {
    const intent = record[type]
    if (!intent) return
    // 过期意图不参与合并，留给 resolveInteractionState 清掉
    if (now - (Number(intent.at) || 0) > INTENT_TTL_MS) return
    // 与当前状态一致：说明这次点击已经落在界面上，不能重复加减计数
    if (merged[field] === Boolean(intent.value)) return

    merged[field] = Boolean(intent.value)
    merged[countField] = Math.max(0, merged[countField] + (merged[field] ? 1 : -1))
  }

  mergeIntent('like', 'liked', 'likes')
  mergeIntent('favorite', 'favorited', 'favorites')

  return merged
}

import { useMainStore } from '@/store/main'

/**
 * 「关注创作者」的本地意图缓存。
 *
 * 背景：关注 / 取消关注接口（POST /v3/ai/follow、/v3/ai/unfollow）只返回
 * { success }，不带最新状态，而且后端落库有延迟（和点赞 / 收藏一样）。
 * 用户点完关注后马上返回、再进这个主页时，读到的还是服务端的旧状态，
 * 看起来就像「没关注成功」——按钮又变回「关注」。
 *
 * 处理方式和点赞 / 收藏一致（见 characterInteraction.js）：
 * - 关注 / 取消关注后，把最后一次意图按「当前用户 + 创作者」记在本地
 * - 主页拿到服务端资料后，用本地意图覆盖服务端还没追上的状态与粉丝数
 * - 服务端追上（值一致）或超过 TTL 就自动清理，之后完全以服务端为准
 * - 请求失败时调用方清掉意图，避免本地留下错误状态
 */

const FOLLOW_INTENT_PREFIX = 'creatorFollowIntent'
// 本地意图最多保留 5 分钟：超过就认为这次点击彻底失败，以服务端为准
const FOLLOW_INTENT_TTL_MS = 5 * 60 * 1000
// 单个用户最多缓存多少个创作者，避免 localStorage 无限增长
const FOLLOW_INTENT_MAX_CREATORS = 50

const currentUserId = () => {
  try {
    return String(useMainStore().user?.user_id || '')
  } catch {
    return ''
  }
}

const intentStorageKey = userId => `${FOLLOW_INTENT_PREFIX}:${userId}`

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
    if (entries.length > FOLLOW_INTENT_MAX_CREATORS) {
      // 超出上限时丢最早更新的记录
      entries
        .sort((a, b) => (Number(a[1]?.at) || 0) - (Number(b[1]?.at) || 0))
        .slice(0, entries.length - FOLLOW_INTENT_MAX_CREATORS)
        .forEach(([creatorId]) => { delete store[creatorId] })
    }
    localStorage.setItem(intentStorageKey(userId), JSON.stringify(store))
  } catch {
    // 无痕模式等写不进去时忽略，本次会话仍按内存里的乐观更新展示
  }
}

// 记录一次关注 / 取消关注意图
export const markFollowIntent = (creatorId, subscribed) => {
  const userId = currentUserId()
  const key = String(creatorId || '')
  if (!userId || !key) return

  const store = readIntentStore(userId)
  store[key] = { value: Boolean(subscribed), at: Date.now() }
  writeIntentStore(userId, store)
}

// 请求失败时清掉意图，避免留下错误状态
export const clearFollowIntent = (creatorId) => {
  const userId = currentUserId()
  const key = String(creatorId || '')
  if (!userId || !key) return

  const store = readIntentStore(userId)
  if (!store[key]) return
  delete store[key]
  writeIntentStore(userId, store)
}

/**
 * 用本地意图修正服务端返回的关注状态。
 * 传进来的是服务端原始值，返回合并后的 { subscribed, followers }。
 */
export const resolveFollowState = ({ creatorId, subscribed = false, followers = 0 }) => {
  const resolved = {
    subscribed: Boolean(subscribed),
    followers: Number(followers) || 0
  }

  const userId = currentUserId()
  const key = String(creatorId || '')
  if (!userId || !key) return resolved

  const store = readIntentStore(userId)
  const intent = store[key]
  if (!intent) return resolved

  const now = Date.now()
  // 过期：以服务端为准，清掉本地意图
  if (now - (Number(intent.at) || 0) > FOLLOW_INTENT_TTL_MS) {
    delete store[key]
    writeIntentStore(userId, store)
    return resolved
  }
  // 服务端已经追上：本地意图完成使命，清掉
  if (resolved.subscribed === Boolean(intent.value)) {
    delete store[key]
    writeIntentStore(userId, store)
    return resolved
  }
  // 服务端还没追上：按本地意图展示，并把粉丝数补上 / 减掉
  resolved.subscribed = Boolean(intent.value)
  resolved.followers = Math.max(0, resolved.followers + (resolved.subscribed ? 1 : -1))

  return resolved
}

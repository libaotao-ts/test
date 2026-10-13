import { useMainStore } from '@/store/main'

const FOLLOW_INTENT_PREFIX = 'creatorFollowIntent'
// 本地意图最多保留 30 天。
const FOLLOW_INTENT_TTL_MS = 30 * 24 * 60 * 60 * 1000
// 落库窗口：刚点完关注 / 取关之后的这段时间里，服务端（关注关系、关注列表）都可能
// 还没追上这次操作，接口读到的还是旧值。
//
// 用途：本地意图的「刚点过」有效期 —— 主页拿关注列表核对状态前，先用意图的时间戳判断
export const FOLLOW_SETTLE_WINDOW_MS = 5 * 60 * 1000
// 单个用户最多缓存多少个创作者，避免 localStorage 无限增长
const FOLLOW_INTENT_MAX_CREATORS = 50

// 本地记下的「已关注创作者」：{ [creatorId]: { at, name, avatar, followers } }。
const FOLLOWED_AT_PREFIX = 'creatorFollowedAt'
// 单个用户最多记多少个，避免 localStorage 无限增长（超出时丢最早的）
const FOLLOWED_AT_MAX_CREATORS = 100

// 本地记下的「粉丝数预支」：{ [creatorId]: { delta, before, at } }。
const FOLLOW_COUNT_PENDING_PREFIX = 'creatorFollowCountPending'
// 单个用户最多记多少个，避免 localStorage 无限增长（超出时丢最早的）
const FOLLOW_COUNT_PENDING_MAX_CREATORS = 100
// 兜底有效期：超过它还没等到服务端把计数补上就不再预支，
// 避免后端一直不更新时数字永久偏差（口径对齐点赞 / 收藏那套 intent 的 TTL）。
const FOLLOW_COUNT_PENDING_TTL_MS = 7 * 24 * 60 * 60 * 1000

// 老数据只存了时间戳，这里统一成 { at, name, avatar, followers }
const followedRecordAt = record => (
  typeof record === 'number' ? Number(record) || 0 : Number(record?.at) || 0
)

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

const followedAtStorageKey = userId => `${FOLLOWED_AT_PREFIX}:${userId}`

const readFollowedAtStore = (userId) => {
  try {
    const raw = localStorage.getItem(followedAtStorageKey(userId))
    const parsed = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

const writeFollowedAtStore = (userId, store) => {
  try {
    const entries = Object.entries(store)
    if (entries.length > FOLLOWED_AT_MAX_CREATORS) {
      entries
        .sort((a, b) => followedRecordAt(a[1]) - followedRecordAt(b[1]))
        .slice(0, entries.length - FOLLOWED_AT_MAX_CREATORS)
        .forEach(([creatorId]) => { delete store[creatorId] })
    }
    localStorage.setItem(followedAtStorageKey(userId), JSON.stringify(store))
  } catch {
    // 无痕模式等写不进去时忽略：只影响关注列表的排序与本地兜底，不影响关注本身
  }
}

// 关注：记下这次关注的时间与展示信息；取关：把记录摘掉（不再出现在关注列表里，留着也没用）
const updateFollowedAt = (userId, creatorId, subscribed, at, profile) => {
  const store = readFollowedAtStore(userId)
  if (subscribed) {
    store[creatorId] = {
      at,
      name: typeof profile?.name === 'string' ? profile.name : '',
      avatar: typeof profile?.avatar === 'string' ? profile.avatar : '',
      followers: Number(profile?.followers) || 0
    }
  } else {
    delete store[creatorId]
  }
  writeFollowedAtStore(userId, store)
}

const followCountStorageKey = userId => `${FOLLOW_COUNT_PENDING_PREFIX}:${userId}`

const readFollowCountStore = (userId) => {
  try {
    const raw = localStorage.getItem(followCountStorageKey(userId))
    const parsed = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

const writeFollowCountStore = (userId, store) => {
  try {
    const entries = Object.entries(store)
    if (entries.length > FOLLOW_COUNT_PENDING_MAX_CREATORS) {
      entries
        .sort((a, b) => (Number(a[1]?.at) || 0) - (Number(b[1]?.at) || 0))
        .slice(0, entries.length - FOLLOW_COUNT_PENDING_MAX_CREATORS)
        .forEach(([creatorId]) => { delete store[creatorId] })
    }
    localStorage.setItem(followCountStorageKey(userId), JSON.stringify(store))
  } catch {
    // 无痕模式等写不进去时忽略：只影响粉丝数的乐观预支，不影响关注本身
  }
}

 //记下一次关注 / 取关带来的「粉丝数预支」。

export const markFollowCountPending = (creatorId, delta, before) => {
  const userId = currentUserId()
  const key = String(creatorId || '')
  if (!userId || !key) return

  const store = readFollowCountStore(userId)
  store[key] = {
    delta: Number(delta) >= 0 ? 1 : -1,
    before: Number(before) || 0,
    at: Date.now()
  }
  writeFollowCountStore(userId, store)
}

// 这次点击没生效（请求失败）时清掉预支，避免下次进主页还多算一个。
export const clearFollowCountPending = (creatorId) => {
  const userId = currentUserId()
  const key = String(creatorId || '')
  if (!userId || !key) return

  const store = readFollowCountStore(userId)
  if (store[key]) {
    delete store[key]
    writeFollowCountStore(userId, store)
  }
}

 //记录一次关注 / 取消关注意图。
export const markFollowIntent = (creatorId, subscribed, { confirmed = false, profile = null } = {}) => {
  const userId = currentUserId()
  const key = String(creatorId || '')
  if (!userId || !key) return

  const at = Date.now()
  const store = readIntentStore(userId)
  store[key] = { value: Boolean(subscribed), at, confirmed: Boolean(confirmed) }
  writeIntentStore(userId, store)

  // confirmed（关注列表反查确认的关系）不是用户刚点的关注，不记关注时间，
  // 否则进一次创作者主页就会把人家顶到关注列表最前面。
  if (!confirmed) updateFollowedAt(userId, key, Boolean(subscribed), at, profile)
}

// 请求失败时清掉意图，避免留下错误状态。
// 同时摘掉「已关注」记录：这次点击服务端没有生效，关注列表的本地兜底也不能再显示他
// （否则列表里会出现一条服务端并不存在的关注）。
export const clearFollowIntent = (creatorId) => {
  const userId = currentUserId()
  const key = String(creatorId || '')
  if (!userId || !key) return

  const store = readIntentStore(userId)
  if (store[key]) {
    delete store[key]
    writeIntentStore(userId, store)
  }

  const followedStore = readFollowedAtStore(userId)
  if (followedStore[key]) {
    delete followedStore[key]
    writeFollowedAtStore(userId, followedStore)
  }
}

/**
 * 读取某个创作者当前的本地意图（没有则返回 null）。
 *
 * 关注 / 取关接口落库有延迟：调用方（创作者主页的关注列表核对）用里面的 at
 * 判断用户是不是刚点过按钮——刚点过时列表快照可能还没包含这次变更，
 * 拿它核对会把状态改反。
 */
export const readFollowIntent = (creatorId) => {
  const userId = currentUserId()
  const key = String(creatorId || '')
  if (!userId || !key) return null

  const intent = readIntentStore(userId)[key]
  if (!intent) return null

  return {
    value: Boolean(intent.value),
    at: Number(intent.at) || 0,
    confirmed: Boolean(intent.confirmed)
  }
}

/**
 * 用本地意图修正服务端返回的关注状态与粉丝数。
 * 传进来的是服务端原始值，返回合并后的 { subscribed, followers }。
 *
 * - 关注状态：服务端还没追上时按本地意图展示（按钮别回退成未关注）；
 * - 粉丝数：服务端计数还没追上这次操作时，用本地「预支」顶上（见 markFollowCountPending）。
 */
export const resolveFollowState = ({ creatorId, subscribed = false, followers = 0 }) => {
  const resolved = {
    subscribed: Boolean(subscribed),
    followers: Number(followers) || 0
  }

  const userId = currentUserId()
  const key = String(creatorId || '')
  if (!userId || !key) return resolved

  const now = Date.now()

  // ---- 1. 关注状态：用本地意图补上服务端还没追上的那一次点击 ----
  const store = readIntentStore(userId)
  const intent = store[key]
  if (intent) {
    const intentAt = Number(intent.at) || 0
    // 过期：以服务端为准，清掉本地意图
    if (now - intentAt > FOLLOW_INTENT_TTL_MS) {
      delete store[key]
      writeIntentStore(userId, store)
    } else if (resolved.subscribed === Boolean(intent.value)) {
      // 服务端值和意图一致：本地意图完成使命，清掉。
      // 但资料接口的 subscribed 并不可靠（关注关系建好后也可能一直返回未关注），
      // 「值一致」不代表服务端真的处理完了这次点击：刚点出来的意图先留到落库窗口结束，
      // 主页要靠这条记录的时间戳判断用户刚动过、别拿旧快照把状态改回去。
      if (now - intentAt > FOLLOW_SETTLE_WINDOW_MS) {
        delete store[key]
        writeIntentStore(userId, store)
      }
    } else {
      // 服务端还没追上：只按本地意图把「关注状态」补上（按钮别回退成未关注）。
      resolved.subscribed = Boolean(intent.value)
    }
  }

  // ---- 2. 粉丝数：服务端计数还没追上这次关注 / 取关时，用本地「预支」顶上 ----
  //
  // 点完关注 / 取关会记一条 { before, delta }（见 markFollowCountPending）。
  // 判「服务端算上了没有」用的是计数本身，而不是上面那个不可靠的 subscribed：
  // - 关注：followers ≥ before + 1 说明已经把你算进去了 → 改用服务端值并清掉预支；
  // - 取关：followers ≤ before - 1 同理。
  // 还没追上就继续按乐观值展示 —— 这样退出再进来不会掉回原值，服务端追上后自动收敛。
  const countStore = readFollowCountStore(userId)
  const pending = countStore[key]
  if (pending) {
    const before = Number(pending.before) || 0
    const delta = Number(pending.delta) >= 0 ? 1 : -1
    const settled = delta > 0 ? resolved.followers >= before + 1 : resolved.followers <= before - 1
    if (settled || now - (Number(pending.at) || 0) > FOLLOW_COUNT_PENDING_TTL_MS) {
      delete countStore[key]
      writeFollowCountStore(userId, countStore)
    } else {
      resolved.followers = Math.max(0, resolved.followers + delta)
    }
  }

  return resolved
}

/**
 * 本地记下的「已关注创作者」表：{ [creatorId]: { at, name, avatar, followers } }
 * （老数据是纯时间戳，这里统一补成同样的结构）。
 *
 * 供两处使用：
 * - 关注列表按「后关注的排前面」排序（列表接口不返回关注时间）；
 * - /v3/ai/following 还没把刚关注的人返回时，用这份记录补进列表兜底。
 */
export const readFollowedCreatorMap = () => {
  const userId = currentUserId()
  if (!userId) return {}

  const normalized = {}
  Object.entries(readFollowedAtStore(userId)).forEach(([creatorId, record]) => {
    if (!creatorId) return
    if (typeof record === 'number') {
      normalized[creatorId] = { at: Number(record) || 0, name: '', avatar: '', followers: 0 }
      return
    }
    if (!record || typeof record !== 'object') return
    normalized[creatorId] = {
      at: Number(record.at) || 0,
      name: typeof record.name === 'string' ? record.name : '',
      avatar: typeof record.avatar === 'string' ? record.avatar : '',
      followers: Number(record.followers) || 0
    }
  })
  return normalized
}

/**
 * 本地记下的「关注时间」表：{ [creatorId]: 时间戳(ms) }。
 */
export const readFollowedAtMap = () => {
  const map = readFollowedCreatorMap()
  const atMap = {}
  Object.entries(map).forEach(([creatorId, record]) => { atMap[creatorId] = record.at })
  return atMap
}

import { useMainStore } from '@/store/main'

/**
 * 「关注创作者」的本地意图缓存。
 *
 * 背景：关注 / 取消关注接口（POST /v3/ai/follow、/v3/ai/unfollow）只返回
 * { success }，不带最新状态，而且后端落库有延迟（和点赞 / 收藏一样）。
 * 用户点完关注后马上返回、再进这个主页时，读到的还是服务端的旧状态，
 * 看起来就像「没关注成功」——按钮又变回「关注」。
 *
 * 另外还记一份「关注时间」（见文件末尾 readFollowedAtMap）：关注列表接口不返回
 * 关注时间，但列表要求「后关注的排前面」，排序依据就落在这份记录上。
 *
 * 处理方式和点赞 / 收藏一致（见 characterInteraction.js）：
 * - 关注 / 取消关注后，把最后一次意图按「当前用户 + 创作者」记在本地
 * - 主页拿到服务端资料后，用本地意图覆盖服务端还没追上的状态与粉丝数
 * - 服务端追上（值一致）或超过 TTL 就自动清理，之后完全以服务端为准
 * - 请求失败时调用方清掉意图，避免本地留下错误状态
 */

const FOLLOW_INTENT_PREFIX = 'creatorFollowIntent'
// 本地意图最多保留 30 天。
//
// 关注 / 取关接口只返回 { success }，而 /v3/ai/profile 的 subscribed 在关系已经
// 建立后仍会长时间（实测是一直）返回未关注 —— 「已经关注过的创作者，过一段时间从
// 角色主页再进来又显示未关注」就是这么来的；个人中心的关注列表是准的。
// 意图只保留 5 分钟的话，过期后按钮就会回落到服务端那个错误的状态，用户再点一次
// 就成了重复关注，粉丝数被重复 +1。所以这里只在「服务端与意图一致」或「请求失败」
// 时清理，TTL 只作为最后的兜底。
const FOLLOW_INTENT_TTL_MS = 30 * 24 * 60 * 60 * 1000
// 落库窗口：刚点完关注 / 取关之后的这段时间里，服务端（关注数、关注列表）都可能
// 还没追上这次操作，接口读到的还是旧值。
//
// 两个用途：
// - 粉丝数补偿：只在这段时间里按本地意图 ±1，避免长期显示多一个 / 少一个；
// - 本地意图的「刚点过」有效期：主页拿关注列表核对状态前，先用意图的时间戳判断
//   用户是不是刚点过（见 readFollowIntent）——刚点过说明列表快照可能还是旧的，
//   那时的核对结果不能用来改按钮状态。
export const FOLLOW_SETTLE_WINDOW_MS = 5 * 60 * 1000
// 单个用户最多缓存多少个创作者，避免 localStorage 无限增长
const FOLLOW_INTENT_MAX_CREATORS = 50

// 本地记下的「已关注创作者」：{ [creatorId]: { at, name, avatar, followers } }。
// - at：关注时间。关注列表接口不返回关注时间，而列表要求「后关注的排前面」；
// - name / avatar / followers：展示信息。关注接口落库有延迟，/v3/ai/following 里可能
//   还没有刚关注的这个人（个人中心表现成「关注数量对、列表里却找不到他」），
//   这时用本地记的这几项把他补进列表兜底（见 creator-info 的本地兜底行）。
// 单独存一份、不挂在意图里：意图在服务端状态追上后会被清掉，而这份要留着。
const FOLLOWED_AT_PREFIX = 'creatorFollowedAt'
// 单个用户最多记多少个，避免 localStorage 无限增长（超出时丢最早的）
const FOLLOWED_AT_MAX_CREATORS = 100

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

/**
 * 记录一次关注 / 取消关注意图。
 *
 * @param {string} creatorId
 * @param {boolean} subscribed
 * @param {{ confirmed?: boolean, profile?: { name?: string, avatar?: string, followers?: number } }} [options]
 *   confirmed=true 表示这次不是用户刚点的，而是被「关注列表」这类权威来源确认过的关系：
 *   状态要长期保留，但不做粉丝数补偿（服务端本来就算过这条关系，不是还没追上）。
 *   profile 是这次关注对象的展示信息，关注列表接口还没返回他时用它兜底渲染。
 */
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
  // 服务端值和意图一致：本地意图完成使命，清掉。
  // 但资料接口的 subscribed 并不可靠（关注关系建好后也可能一直返回未关注），
  // 「值一致」不代表服务端真的处理完了这次点击：刚点出来的意图先留到落库窗口结束，
  // 主页要靠这条记录的时间戳判断用户刚动过、别拿旧快照把状态改回去。
  if (resolved.subscribed === Boolean(intent.value)) {
    if (now - (Number(intent.at) || 0) > FOLLOW_SETTLE_WINDOW_MS) {
      delete store[key]
      writeIntentStore(userId, store)
    }
    return resolved
  }
  // 服务端还没追上：按本地意图展示
  resolved.subscribed = Boolean(intent.value)
  // 粉丝数补偿只在刚操作后的一小段时间内做（那才是服务端计数还没追上的窗口）；
  // 由关注列表确认过的意图不补偿，否则会把服务端已经算过的这条关系又加一次。
  const withinAdjustWindow = now - (Number(intent.at) || 0) <= FOLLOW_SETTLE_WINDOW_MS
  if (withinAdjustWindow && !intent.confirmed) {
    resolved.followers = Math.max(0, resolved.followers + (resolved.subscribed ? 1 : -1))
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

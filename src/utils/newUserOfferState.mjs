// 新用户购买包阶段 3 地基：当日关闭记录、每日消息计数、本地已购记录、触发阶梯判定与快照聚合。
// 全部为纯函数 + storage 显式注入，Node 可直接测试；触发器挂载与 UI 接线在支付联调通过后进行。

export const NEW_USER_OFFER_CLOSED_KEY = 'new_user_offer_closed_v1'
export const NEW_USER_OFFER_MSG_COUNT_KEY = 'new_user_offer_daily_msg_count_v1'
export const NEW_USER_OFFER_PURCHASES_KEY = 'new_user_offer_purchases_v1'

const STORAGE_VERSION = 1

export const NEW_USER_OFFER_IDS = ['sum2', 'sum3']
export const DEFAULT_HIGH_FREQUENCY_MESSAGE_THRESHOLD = 20

const WEB_PRODUCT_ID_PREFIX = 'com.aismart.webchat.'

const asText = (value) => String(value ?? '').trim()

const parseObject = (value) => {
  if (!value) return null
  if (typeof value === 'object') return value
  try {
    const parsed = JSON.parse(value)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

// 本地自然日 YYYY-MM-DD（对齐 iOS getTodayKey；与签到模块的 UTC 日期是两套口径，互不影响）。
export const getLocalDateKey = (now = new Date()) => {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

const createEmptyBucket = () => ({ version: STORAGE_VERSION, users: {} })

// 关闭记录与消息计数共用版本化分桶结构；解析失败回退空桶，不让坏数据影响业务。
const normalizeBucket = (value) => {
  const parsed = parseObject(value)
  if (parsed?.version === STORAGE_VERSION && parsed.users && typeof parsed.users === 'object') {
    return parsed
  }
  return createEmptyBucket()
}

const readBucket = (storage, key) => normalizeBucket(storage?.getItem(key))

const writeBucket = (storage, key, bucket) => {
  try {
    storage?.setItem(key, JSON.stringify(bucket))
  } catch (error) {
    console.warn('[NewUserOffers] 写入本地状态失败：', error)
  }
}

// ==================== 本地已购记录 ====================
// 版本化且按 userId 分桶，避免换号后把 A 账号的购买结果写到 B 账号。
// 仅用于后端资格刷新前隐藏已购商品；最终到账与资格仍以后端结果为准。

const normalizePurchaseState = (value) => {
  const parsed = parseObject(value)
  if (parsed?.version === STORAGE_VERSION && parsed.users && typeof parsed.users === 'object') {
    return parsed
  }
  return { version: STORAGE_VERSION, users: {} }
}

export const markNewUserOfferPurchased = (state, { userId, offerId, productId, purchasedAt = new Date().toISOString() }) => {
  const normalized = normalizePurchaseState(state)
  const normalizedUserId = asText(userId)
  const normalizedOfferId = asText(offerId)
  if (!normalizedUserId || !normalizedOfferId) return normalized

  return {
    ...normalized,
    users: {
      ...normalized.users,
      [normalizedUserId]: {
        ...(normalized.users[normalizedUserId] || {}),
        [normalizedOfferId]: {
          productId: asText(productId),
          purchasedAt
        }
      }
    }
  }
}

export const getNewUserOfferPurchase = (state, userId, offerId) => {
  const normalized = normalizePurchaseState(state)
  return normalized.users[asText(userId)]?.[asText(offerId)] || null
}

export const readNewUserOfferPurchase = (storage, userId, offerId) => {
  return getNewUserOfferPurchase(storage?.getItem(NEW_USER_OFFER_PURCHASES_KEY), userId, offerId)
}

export const persistNewUserOfferPurchase = (storage, purchase) => {
  const current = storage?.getItem(NEW_USER_OFFER_PURCHASES_KEY)
  const next = markNewUserOfferPurchased(current, purchase)
  try {
    storage?.setItem(NEW_USER_OFFER_PURCHASES_KEY, JSON.stringify(next))
  } catch (error) {
    console.warn('[NewUserOffers] 写入本地已购记录失败：', error)
  }
  return next
}

// ==================== 当日关闭记录 ====================
// 值只与「今天」比较：次日自然失效，不做主动清理；按账号分桶，换号互不影响。

export const markNewUserOfferClosed = (storage, { userId, offerId, dateKey = getLocalDateKey() }) => {
  const normalizedUserId = asText(userId)
  const normalizedOfferId = asText(offerId)
  if (!normalizedUserId || !normalizedOfferId) return readBucket(storage, NEW_USER_OFFER_CLOSED_KEY)

  const bucket = readBucket(storage, NEW_USER_OFFER_CLOSED_KEY)
  const next = {
    ...bucket,
    users: {
      ...bucket.users,
      [normalizedUserId]: {
        ...(bucket.users[normalizedUserId] || {}),
        [normalizedOfferId]: dateKey
      }
    }
  }
  writeBucket(storage, NEW_USER_OFFER_CLOSED_KEY, next)
  return next
}

export const isNewUserOfferClosedToday = (storage, userId, offerId, dateKey = getLocalDateKey()) => {
  const bucket = readBucket(storage, NEW_USER_OFFER_CLOSED_KEY)
  return bucket.users[asText(userId)]?.[asText(offerId)] === dateKey
}

// ==================== 每日消息计数 ====================
// 服务「高频活跃」触发；只在本地自然日内累计，跨天从零开始。

export const getTodayMessageCount = (storage, userId, dateKey = getLocalDateKey()) => {
  const record = readBucket(storage, NEW_USER_OFFER_MSG_COUNT_KEY).users[asText(userId)]
  if (!record || record.date !== dateKey) return 0
  return Number(record.count) || 0
}

export const incrementTodayMessageCount = (storage, userId, dateKey = getLocalDateKey()) => {
  const normalizedUserId = asText(userId)
  if (!normalizedUserId) return 0

  const bucket = readBucket(storage, NEW_USER_OFFER_MSG_COUNT_KEY)
  const count = getTodayMessageCount(storage, normalizedUserId, dateKey) + 1
  writeBucket(storage, NEW_USER_OFFER_MSG_COUNT_KEY, {
    ...bucket,
    users: {
      ...bucket.users,
      [normalizedUserId]: { date: dateKey, count }
    }
  })
  return count
}

// ==================== 远程配置解析 ====================
// 配置后台可能给自定义字段加下划线前缀（如 _productId），两种形态都接受。
export const readOfferConfigField = (item, name) => item?.[name] ?? item?.[`_${name}`]

// 触发链只认 Web 可售 SKU：必须属于 webchat bundle 且尾段与业务 ID 一致（iOS SKU 在 Web 不可售）。
const isWebOfferProductId = (productId, id) => {
  const normalized = asText(productId)
  return normalized.startsWith(WEB_PRODUCT_ID_PREFIX) && normalized.split('.').pop() === id
}

export const findNewUserOfferConfig = (configs, id) => {
  if (!Array.isArray(configs)) return null

  return configs.find(item => {
    const configId = asText(readOfferConfigField(item, 'id'))
    return configId === id || isWebOfferProductId(readOfferConfigField(item, 'productId'), id)
  }) || null
}

// 触发链资格只看远程配置、不做本地兜底：配置缺失视为功能未上线。
export const isNewUserOfferConfigEnabled = (configs, id) => {
  const config = findNewUserOfferConfig(configs, id)
  if (!config) return false
  if (readOfferConfigField(config, 'is_purchasable') !== true) return false
  return isWebOfferProductId(readOfferConfigField(config, 'productId'), id)
}

// 高频阈值跟随 sum3 Remote Config；非法、缺失配置与 iOS 一致回退 20。
export const getHighFrequencyMessageThreshold = (
  configs,
  fallback = DEFAULT_HIGH_FREQUENCY_MESSAGE_THRESHOLD
) => {
  const config = findNewUserOfferConfig(configs, 'sum3')
  const parsed = Number(readOfferConfigField(config, 'daily_chat_count'))
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

// Gem Pass 只在后端返回的有效期内提供每日签到加成；数值跟随 sum2 远程配置。
// 本函数只负责前端展示，真实到账仍由 dailyReward 后端收口。
export const getHabitCardDailyGemReward = ({ expiresAtMs, gemDaily } = {}, nowMs = Date.now(), fallback = 60) => {
  const expiresAt = Number(expiresAtMs)
  if (!Number.isFinite(expiresAt) || expiresAt <= nowMs) return 0

  const normalized = typeof gemDaily === 'string' ? gemDaily.trim() : gemDaily
  if (normalized === '') return fallback
  const configuredReward = Number(normalized)
  return Number.isInteger(configuredReward) && configuredReward >= 0
    ? configuredReward
    : fallback
}

// ==================== 快照聚合 ====================

const ENTITLEMENT_FIELD = {
  sum2: 'can_buy_habit_card',
  sum3: 'can_buy_trial_week'
}

/**
 * 聚合触发判定所需的最小状态：远程配置 + 远端资格 + 本地已购记录 + 当日关闭记录。
 * purchasesRaw / closedRaw 为对应 localStorage 的原始字符串（测试可直接传对象）。
 */
export const buildNewUserOfferSnapshot = ({
  configs,
  entitlements,
  purchasesRaw,
  closedRaw,
  userId,
  dateKey = getLocalDateKey()
}) => {
  const closedBucket = normalizeBucket(closedRaw)
  const canBuy = {}
  const purchased = {}
  const purchasedAt = {}
  const closedToday = {}

  NEW_USER_OFFER_IDS.forEach(id => {
    const purchase = getNewUserOfferPurchase(purchasesRaw, userId, id)
    purchasedAt[id] = purchase?.purchasedAt || null
    closedToday[id] = closedBucket.users[asText(userId)]?.[id] === dateKey

    // 远端明确不可购视作已购/不可见；本地已购记录是后端资格刷新期间的兜底（对齐 iOS 语义）。
    const field = ENTITLEMENT_FIELD[id]
    const remotePurchased = entitlements ? entitlements[field] === false : false
    const remoteAllowed = entitlements ? entitlements[field] === true : false
    purchased[id] = Boolean(purchasedAt[id]) || remotePurchased
    canBuy[id] = isNewUserOfferConfigEnabled(configs, id) && remoteAllowed && !purchased[id]
  })

  return { canBuy, purchased, purchasedAt, closedToday }
}

// ==================== 触发判定（纯函数） ====================

export const NEW_USER_OFFER_TRIGGERS = [
  'gems-insufficient',
  'next-day-checkin',
  'high-frequency'
]

// 购买时间是否在今天之前（本地自然日）。远端已购但本地无记录（换机/重装）视为更早购买。
const isPurchasedBeforeToday = (snapshot, id, now) => {
  if (!snapshot.purchased[id]) return false
  const purchasedAt = snapshot.purchasedAt[id]
  if (!purchasedAt) return true
  const purchasedTime = new Date(purchasedAt).getTime()
  if (Number.isNaN(purchasedTime)) return false
  return purchasedTime < new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
}

/**
 * 触发链阶梯判定（Gem Pass → Weekly Pro）：
 * - gems-insufficient：先推 sum2；「当天关闭 sum2」或「已购 sum2」后推 sum3；
 *   进入周卡阶段后当天后续不足继续推周卡（本链不抑制 sum3 的当天关闭）。
 * - next-day-checkin：昨天及更早购买 sum2 才推 sum3；当天关闭过不再弹。
 * - high-frequency：只推周卡；当天已关闭不再弹。
 * （产品决策 2026-09-09：购买后 5 秒推荐不移植，该设计是 sum1 首购包存续期间的产物。）
 */
export const resolveNewUserOffer = (trigger, snapshot, now = new Date()) => {
  if (!snapshot) return null
  const canShow = id => snapshot.canBuy?.[id] === true
  const closedToday = id => snapshot.closedToday?.[id] === true
  const purchased = id => snapshot.purchased?.[id] === true

  if (trigger === 'gems-insufficient') {
    if (canShow('sum2') && !closedToday('sum2')) return 'sum2'
    if (canShow('sum3') && (closedToday('sum2') || purchased('sum2'))) return 'sum3'
    return null
  }

  if (trigger === 'next-day-checkin') {
    if (isPurchasedBeforeToday(snapshot, 'sum2', now) && canShow('sum3') && !closedToday('sum3')) return 'sum3'
    return null
  }

  if (trigger === 'high-frequency') {
    return canShow('sum3') && !closedToday('sum3') ? 'sum3' : null
  }

  return null
}

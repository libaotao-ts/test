/**
 * 订阅支付成功后的本地乐观状态。
 *
 * 第三方支付回调先到前端，后端写完 userinfo.product 往往还要一会儿。
 * 这段时间内先用本地记住的套餐展示订阅名称/权益，避免页面还显示「升级 Pro」；
 * userinfo 返回的 product 与本地一致后立即清除，始终以服务端为准。
 */

const ATTEMPT_KEY = 'subscription_pending_attempt'
const PENDING_KEY = 'subscription_pending_product'
const PENDING_TTL_MS = 30 * 60 * 1000

const normalize = (value) => String(value || '').trim().toLowerCase()

const readJson = (key) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // localStorage 不可用时仅失去乐观展示，不影响支付流程
  }
}

const matchesUser = (entry, userId) => {
  if (!entry || !userId) return false
  return String(entry.userId || '') === String(userId)
}

/** 下单时记住“正在购买哪个套餐”，此时还不能算订阅成功。 */
export const rememberSubscriptionAttempt = (userId, productId) => {
  const product = normalize(productId)
  if (!userId || !product) return
  writeJson(ATTEMPT_KEY, { userId: String(userId), productId: product, ts: Date.now() })
}

/** 支付成功回调时，把 attempt 提升为待确认订阅。 */
export const promoteSubscriptionAttempt = (userId) => {
  const attempt = readJson(ATTEMPT_KEY)
  if (!matchesUser(attempt, userId) || !attempt.productId) return
  writeJson(PENDING_KEY, {
    userId: String(userId),
    productId: normalize(attempt.productId),
    ts: Date.now()
  })
  localStorage.removeItem(ATTEMPT_KEY)
}

/** 支付失败/取消时丢弃 attempt。 */
export const clearSubscriptionAttempt = (userId = '') => {
  const attempt = readJson(ATTEMPT_KEY)
  if (userId && attempt && !matchesUser(attempt, userId)) return
  localStorage.removeItem(ATTEMPT_KEY)
}

/** 读取仍然有效的待确认订阅，过期自动清除。 */
export const readPendingSubscription = (userId) => {
  const pending = readJson(PENDING_KEY)
  if (!pending) return null
  if (userId && !matchesUser(pending, userId)) return null
  if (!pending.productId || Date.now() - Number(pending.ts || 0) > PENDING_TTL_MS) {
    localStorage.removeItem(PENDING_KEY)
    return null
  }
  return pending
}

export const clearPendingSubscription = (userId = '') => {
  const pending = readJson(PENDING_KEY)
  if (userId && pending && !matchesUser(pending, userId)) return
  localStorage.removeItem(PENDING_KEY)
}

/**
 * 用待确认订阅补全 userinfo：服务端 product 还没更新时沿用本地套餐；
 * 一旦服务端返回同一个 product（或已过期），就清除本地状态。
 */
export const applyPendingSubscription = (userData) => {
  if (!userData || typeof userData !== 'object') return userData
  const userId = userData.user_id || (typeof localStorage !== 'undefined' ? localStorage.getItem('currentUserId') : '')
  const pending = readPendingSubscription(userId)
  if (!pending) return userData

  const serverProduct = normalize(userData.product)
  if (serverProduct === pending.productId) {
    clearPendingSubscription(userId)
    return userData
  }

  return { ...userData, product: pending.productId }
}

/**
 * Web 新用户商品支付上下文：
 * - sessionStorage pending 关联一次支付尝试与命名窗口；
 * - localStorage callback 通知仍停留在原页面的窗口；
 * - 已购记录由 newUserOfferState.mjs 统一按账号保存。
 */
export const PENDING_OFFER_PAYMENT_KEY = 'pending_new_user_offer_payment_v2'
export const OFFER_PAYMENT_CALLBACK_KEY = 'new_user_offer_payment_callback_v2'

const PENDING_VERSION = 2
const PENDING_MAX_AGE_MS = 30 * 60 * 1000
const OFFER_IDS = new Set(['sum2', 'sum3'])
const WEB_PRODUCT_PREFIX = 'com.aismart.webchat.'

const asText = value => String(value ?? '').trim()

const parseObject = value => {
  if (!value) return null
  if (typeof value === 'object' && !Array.isArray(value)) return value
  try {
    const parsed = JSON.parse(value)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

const getCallbackOutcome = searchParams => {
  const checkoutStatus = asText(searchParams?.get('checkout_status')).toLowerCase()
  const legacyStatus = asText(searchParams?.get('status'))

  if (checkoutStatus === 'success' || legacyStatus === '2') return 'success'
  if (['failed', 'failure'].includes(checkoutStatus) || legacyStatus === '1') return 'failure'
  if (['cancel', 'cancelled', 'canceled'].includes(checkoutStatus) || legacyStatus === '3') return 'cancel'
  return null
}

const getFirstSearchParam = (searchParams, keys) => {
  for (const key of keys) {
    const value = asText(searchParams?.get(key))
    if (value) return value
  }
  return ''
}

const isMatchingWebProduct = (productId, offerId) => {
  const normalizedProduct = asText(productId)
  const normalizedOffer = asText(offerId)
  return OFFER_IDS.has(normalizedOffer)
    && normalizedProduct.startsWith(WEB_PRODUCT_PREFIX)
    && normalizedProduct.split('.').at(-1) === normalizedOffer
}

export const createPendingOfferPayment = ({
  attemptId,
  userId,
  productId,
  offerId,
  source,
  paymentMethod,
  reward = null,
  createdAt = Date.now()
}) => {
  const normalizedAttemptId = asText(attemptId)
  return {
    version: PENDING_VERSION,
    attemptId: normalizedAttemptId,
    userId: asText(userId),
    productId: asText(productId),
    offerId: asText(offerId),
    source: asText(source),
    paymentMethod: asText(paymentMethod),
    // Gem Pass 到账反馈数值随 pending 走：同窗口支付回跳后页面已重载，模块态丢失，只能从快照恢复。
    reward: reward && typeof reward === 'object'
      ? {
        instantGems: Number.isInteger(reward.instantGems) ? reward.instantGems : null,
        dailyGems: Number.isInteger(reward.dailyGems) ? reward.dailyGems : null,
        days: Number.isInteger(reward.days) ? reward.days : null
      }
      : null,
    createdAt,
    target: 'popup',
    windowName: `new-user-offer-payment-${normalizedAttemptId}`
  }
}

export const resolveOfferPaymentCallback = ({
  searchParams,
  pending,
  currentUserId,
  windowName,
  now = Date.now()
}) => {
  const parsedPending = parseObject(pending)
  if (!parsedPending || !OFFER_IDS.has(asText(parsedPending.offerId))) {
    return { kind: 'not-applicable' }
  }

  const outcome = getCallbackOutcome(searchParams)
  if (!outcome) return { kind: 'not-applicable' }

  const result = {
    kind: 'new-user-offer',
    outcome,
    valid: false,
    pending: parsedPending
  }

  if (parsedPending.version !== PENDING_VERSION) return { ...result, reason: 'invalid_version' }
  if (!asText(parsedPending.attemptId)) return { ...result, reason: 'invalid_attempt' }
  if (!asText(parsedPending.userId)) return { ...result, reason: 'invalid_account' }
  if (!isMatchingWebProduct(parsedPending.productId, parsedPending.offerId)) {
    return { ...result, reason: 'invalid_product' }
  }
  if (!Number.isFinite(parsedPending.createdAt)) return { ...result, reason: 'invalid_created_at' }
  if (now < parsedPending.createdAt || now - parsedPending.createdAt > PENDING_MAX_AGE_MS) {
    return { ...result, reason: 'expired' }
  }

  const activeUserId = asText(currentUserId)
  if (!activeUserId || activeUserId !== parsedPending.userId) {
    return { ...result, reason: 'account_mismatch' }
  }

  const callbackUserId = getFirstSearchParam(searchParams, ['userId', 'user_id'])
  if (callbackUserId && callbackUserId !== parsedPending.userId) {
    return { ...result, reason: 'account_mismatch' }
  }

  const callbackProductId = getFirstSearchParam(searchParams, ['product', 'productId', 'product_id'])
  if (callbackProductId && callbackProductId !== parsedPending.productId) {
    return { ...result, reason: 'product_mismatch' }
  }

  if (asText(windowName) !== asText(parsedPending.windowName)) {
    return { ...result, reason: 'window_mismatch' }
  }

  return { ...result, valid: true }
}

export const savePendingOfferPayment = (storage, pending) => {
  storage?.setItem(PENDING_OFFER_PAYMENT_KEY, JSON.stringify(pending))
}

export const readPendingOfferPayment = storage => parseObject(
  storage?.getItem(PENDING_OFFER_PAYMENT_KEY)
)

export const clearPendingOfferPayment = storage => {
  storage?.removeItem(PENDING_OFFER_PAYMENT_KEY)
}

export const setPendingOfferPaymentTarget = (pending, target) => ({
  ...pending,
  target: target === 'same-window' ? 'same-window' : 'popup'
})

export const publishOfferPaymentCallback = (storage, callback) => {
  storage?.setItem(OFFER_PAYMENT_CALLBACK_KEY, JSON.stringify({
    attemptId: asText(callback?.attemptId),
    offerId: asText(callback?.offerId),
    productId: asText(callback?.productId),
    outcome: asText(callback?.outcome),
    valid: callback?.valid === true,
    notifiedAt: Date.now()
  }))
}

export const readOfferPaymentCallback = value => parseObject(value)

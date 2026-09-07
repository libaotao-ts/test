/**
 * 新用户商品的 Web 支付上下文分成三类存储：
 * 1. sessionStorage pending：只关联一次支付尝试和它打开的窗口；
 * 2. localStorage purchases：按账号记录已确认的 offer，供商店在后端资格刷新前兜底隐藏；
 * 3. localStorage callback：让支付子窗口通知仍停留在商店的原窗口解除锁定并刷新。
 * 这些值只用于前端状态关联，最终到账与资格仍以后端结果为准。
 */
export const PENDING_NEW_USER_PAYMENT_KEY = 'pending_new_user_payment_v1'
export const NEW_USER_OFFER_PURCHASES_KEY = 'new_user_offer_purchases_v1'
export const NEW_USER_PAYMENT_CALLBACK_KEY = 'new_user_payment_callback_v1'

const PENDING_VERSION = 1
const PURCHASES_VERSION = 1
const PENDING_MAX_AGE_MS = 30 * 60 * 1000

const asText = (value) => String(value ?? '').trim()

// 同时兼容新版 checkout_status 和旧版 OnlyPay 数字状态，业务层只处理统一结果。
const getCallbackOutcome = (searchParams) => {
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

const isWebSum1Product = (productId) => {
  const parts = asText(productId).split('.')
  return parts.length >= 4
    && parts[0] === 'com'
    && parts[1] === 'aismart'
    && parts[2] === 'webchat'
    && parts.at(-1) === 'sum1'
}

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

export const createPendingNewUserPayment = ({
  attemptId,
  userId,
  productId,
  offerId,
  source,
  paymentMethod,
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
    createdAt,
    target: 'popup',
    // 命名窗口既能避免回跳落到其他 Tab，也能识别用户复制到新窗口的旧回调 URL。
    windowName: `new-user-payment-${normalizedAttemptId}`
  }
}

/**
 * 只校验带 sum1 pending 的支付回调；没有支付状态的普通 /home 导航必须原样放行，
 * 否则用户在支付子窗口仍打开时回首页会误清除正在进行的支付上下文。
 */
export const resolveNewUserPaymentCallback = ({
  searchParams,
  pending,
  currentUserId,
  windowName,
  now = Date.now()
}) => {
  const parsedPending = parseObject(pending)
  if (!parsedPending || parsedPending.offerId !== 'sum1') {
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

  // 先验证本地上下文结构和时效，再比较当前账号、回调显式字段与目标窗口。
  // 任何一步不一致都只能显示失败，不能写已购记录或发送 purchase_success。
  if (parsedPending.version !== PENDING_VERSION) return { ...result, reason: 'invalid_version' }
  if (!asText(parsedPending.attemptId)) return { ...result, reason: 'invalid_attempt' }
  if (!asText(parsedPending.userId)) return { ...result, reason: 'invalid_account' }
  if (!isWebSum1Product(parsedPending.productId)) return { ...result, reason: 'invalid_product' }
  if (!Number.isFinite(parsedPending.createdAt)) return { ...result, reason: 'invalid_created_at' }
  if (now < parsedPending.createdAt || now - parsedPending.createdAt > PENDING_MAX_AGE_MS) {
    return { ...result, reason: 'expired' }
  }

  const activeUserId = asText(currentUserId)
  if (!activeUserId || activeUserId !== parsedPending.userId) {
    return { ...result, reason: 'account_mismatch' }
  }

  const callbackUserId = getFirstSearchParam(searchParams, ['userId', 'user_id'])
  // 第三方若返回账号/商品字段就做二次核对；未返回时仍由本次 pending 负责关联。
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

export const savePendingNewUserPayment = (storage, pending) => {
  storage?.setItem(PENDING_NEW_USER_PAYMENT_KEY, JSON.stringify(pending))
}

export const readPendingNewUserPayment = (storage) => {
  return parseObject(storage?.getItem(PENDING_NEW_USER_PAYMENT_KEY))
}

export const clearPendingNewUserPayment = (storage) => {
  storage?.removeItem(PENDING_NEW_USER_PAYMENT_KEY)
}

export const setPendingPaymentTarget = (pending, target) => ({
  ...pending,
  // target 记录弹窗是否被浏览器拦截，便于后续排查真实支付发生在哪个窗口。
  target: target === 'same-window' ? 'same-window' : 'popup'
})

// 版本化且按 userId 分桶，避免换号后把 A 账号的首购结果写到 B 账号。
const normalizePurchaseState = (value) => {
  const parsed = parseObject(value)
  if (parsed?.version === PURCHASES_VERSION && parsed.users && typeof parsed.users === 'object') {
    return parsed
  }
  return { version: PURCHASES_VERSION, users: {} }
}

export const markNewUserOfferPurchased = (state, {
  userId,
  offerId,
  productId,
  purchasedAt = new Date().toISOString()
}) => {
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
  storage?.setItem(NEW_USER_OFFER_PURCHASES_KEY, JSON.stringify(next))
  return next
}

export const publishNewUserPaymentCallback = (storage, callback) => {
  // storage 事件不会回发给写入它的支付窗口，只会通知同源的其他窗口。
  storage?.setItem(NEW_USER_PAYMENT_CALLBACK_KEY, JSON.stringify({
    attemptId: asText(callback?.attemptId),
    outcome: asText(callback?.outcome),
    valid: callback?.valid === true,
    notifiedAt: Date.now()
  }))
}

export const readNewUserPaymentCallback = (value) => parseObject(value)

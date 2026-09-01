import { config } from '@/config/data.ts'
import { cryptoPay, onlypay } from '@/utils/api'
import { buyGemsSetmeal, buySubscription } from '@/utils/interact_custom/buy'
import { logEvent } from '@/utils/logger'

type PaymentScene = 'subscription' | 'gems'

type PaymentRequest = {
  user: { user_id: string }
  productId: string
  scene: PaymentScene
}

const LEGACY_METHOD = 'legacy'
const unknownMethodReportedSet = new Set<string>()

const resolvePaymentMethod = () => {
  const method = String(config.PAYMENT_SWITCH?.method || LEGACY_METHOD).trim().toLowerCase()
  return method
}

const getLegacyPayUrl = async({ user, productId, scene }: PaymentRequest) => {
  const orderRes = scene === 'subscription'
    ? await buySubscription(user, productId)
    : await buyGemsSetmeal(user, productId)

  if (!orderRes) {
    throw new Error('Order creation failed')
  }

  if (orderRes.provider === 'whop') {
    return orderRes.payUrl;
  }

  const payRes = await onlypay(orderRes, process.env.NODE_ENV !== 'production')
  const payUrl = payRes?.data?.payParams?.payUrl
  if (!payUrl) {
    throw new Error('URL error')
  }

  return payUrl
}

const getCryptoPayUrl = async({ user, productId }: PaymentRequest) => {
  const payRes = await cryptoPay(user.user_id, productId)
  const payUrl = payRes?.invoice_url
  if (!payUrl) {
    throw new Error('URL error')
  }

  return payUrl
}

const paymentHandlers: Record<string, (params: PaymentRequest) => Promise<string>> = {
  legacy: getLegacyPayUrl,
  crypto: getCryptoPayUrl,
  web3: getCryptoPayUrl,
  whop: getLegacyPayUrl,
}

export const getCurrentPaymentMethod = () => {
  const method = resolvePaymentMethod()
  if (paymentHandlers[method]) {
    return method
  }

  if (!unknownMethodReportedSet.has(method)) {
    unknownMethodReportedSet.add(method)
    logEvent('payment_method_fallback', {
      raw_method: method,
      fallback_method: LEGACY_METHOD
    })
  }

  return LEGACY_METHOD
}

export const createPayUrl = async(params: PaymentRequest) => {
  const method = getCurrentPaymentMethod()
  const handler = paymentHandlers[method] || paymentHandlers[LEGACY_METHOD]
  return handler(params)
}

// Try to open a blank tab during user gesture, then navigate it after async payUrl is ready.
// If blocked by browser popup policy, caller should fallback to current window navigation.
export const openPendingPaymentWindow = () => {
  if (typeof window === 'undefined') return null

  const paymentWindow = window.open('', '_blank')
  if (!paymentWindow) return null

  try {
    paymentWindow.opener = null
    paymentWindow.document.title = 'Redirecting...'
    paymentWindow.document.body.innerHTML = '<p style="font-family: sans-serif; padding: 16px;">Redirecting to payment...</p>'
  } catch (error) {
    // Ignore cross-origin or browser restrictions on blank document operations.
  }

  return paymentWindow
}

export const navigateToPayment = (payUrl: string, paymentWindow: Window | null) => {
  if (paymentWindow && !paymentWindow.closed) {
    paymentWindow.location.href = payUrl
    return
  }

  window.location.href = payUrl
}

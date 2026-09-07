/**
 * GA4 standard event helpers
 *
 * Wraps logEvent so every standard event carries the correct parameter schema
 * required by Google Ads (purchase, begin_checkout, login, view_item_list).
 *
 * How to add a new standard event:
 *  1. Add a helper function here.
 *  2. Call the helper from the relevant component / router guard.
 */
import { logEvent } from '@/utils/logger'

const DEFAULT_CURRENCY = 'USD'

// ─── helpers ──────────────────────────────────────────────────────────────────

const parsePriceValue = (priceStr: string): number =>
  parseFloat(String(priceStr || '').replace(/[^0-9.]/g, '')) || 0

const buildItem = (
  itemId: string,
  itemName: string,
  category: 'subscription' | 'gems',
  price: number
) => ({
  item_id: itemId,
  item_name: itemName,
  item_category: category,
  price,
  quantity: 1,
  currency: DEFAULT_CURRENCY
})

// ─── standard events ──────────────────────────────────────────────────────────

/**
 * GA4 standard: begin_checkout
 * Also persists the purchase payload to sessionStorage so that purchase()
 * can be fired from the payment callback route.
 */
export const ga4BeginCheckout = (params: {
  itemId: string
  itemName: string
  category: 'subscription' | 'gems'
  priceStr: string
  paymentMethod?: string
}) => {
  const value = parsePriceValue(params.priceStr)
  const items = [buildItem(params.itemId, params.itemName, params.category, value)]
  const transactionId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

  // Persist so that the payment-callback route can fire purchase()
  try {
    sessionStorage.setItem(
      'pending_ga4_purchase',
      JSON.stringify({ transaction_id: transactionId, value, currency: DEFAULT_CURRENCY, items })
    )
  } catch (_) { /* sessionStorage unavailable */ }

  logEvent('begin_checkout', {
    currency: DEFAULT_CURRENCY,
    value,
    items,
    payment_method: params.paymentMethod ?? ''
  })
}

/**
 * GA4 standard: purchase
 * Called from the payment callback route after status=2 is detected.
 * Reads the payload saved by ga4BeginCheckout(); no-ops if nothing is stored.
 */
export const ga4FlushPurchase = () => {
  try {
    const raw = sessionStorage.getItem('pending_ga4_purchase')
    if (!raw) return
    sessionStorage.removeItem('pending_ga4_purchase')
    const data = JSON.parse(raw)
    logEvent('purchase', data)
  } catch (_) { /* corrupted storage — skip */ }
}

/**
 * purchase_fail
 * Called from the payment callback route after status=1 is detected.
 * Reads the payload saved by ga4BeginCheckout(); no-ops if nothing is stored.
 */
export const ga4FlushPurchaseFail = () => {
  try {
    const raw = sessionStorage.getItem('pending_ga4_purchase')
    if (!raw) return
    sessionStorage.removeItem('pending_ga4_purchase')
    const data = JSON.parse(raw)
    logEvent('purchase_fail', data)
  } catch (_) { /* corrupted storage — skip */ }
}

/**
 * purchase_cancel
 * Called from the payment callback route after status=3 is detected.
 * Reads the payload saved by ga4BeginCheckout(); no-ops if nothing is stored.
 */
export const ga4FlushPurchaseCancel = () => {
  try {
    const raw = sessionStorage.getItem('pending_ga4_purchase')
    if (!raw) return
    sessionStorage.removeItem('pending_ga4_purchase')
    const data = JSON.parse(raw)
    logEvent('purchase_cancel', data)
  } catch (_) { /* corrupted storage — skip */ }
}

export const ga4DiscardPendingPurchase = () => {
  // 回调校验失败或支付窗口直接关闭时必须丢弃，避免下次无关支付误复用这次 begin_checkout。
  try {
    sessionStorage.removeItem('pending_ga4_purchase')
  } catch { /* sessionStorage unavailable */ }
}

/**
 * GA4 standard: login
 * method: 'Google' | 'Apple' | …
 */
export const ga4Login = (method: string) => {
  logEvent('login', { method })
}

/**
 * GA4 standard: view_item_list
 * Fires when the store page becomes visible.
 */
export const ga4ViewItemList = (listId: string, listName: string) => {
  logEvent('view_item_list', {
    item_list_id: listId,
    item_list_name: listName
  })
}

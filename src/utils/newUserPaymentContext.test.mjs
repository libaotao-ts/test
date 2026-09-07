import test from 'node:test'
import assert from 'node:assert/strict'

import {
  createPendingNewUserPayment,
  getNewUserOfferPurchase,
  markNewUserOfferPurchased,
  resolveNewUserPaymentCallback
} from './newUserPaymentContext.mjs'

const basePending = createPendingNewUserPayment({
  attemptId: 'attempt-1',
  userId: 'user-1',
  productId: 'com.aismart.webchat.first.sum1',
  offerId: 'sum1',
  source: 'store',
  paymentMethod: 'legacy',
  createdAt: 1_000
})

test('accepts a matching sum1 success callback in its payment window', () => {
  const result = resolveNewUserPaymentCallback({
    searchParams: new URLSearchParams('status=2'),
    pending: basePending,
    currentUserId: 'user-1',
    windowName: basePending.windowName,
    now: 2_000
  })

  assert.equal(result.kind, 'new-user-offer')
  assert.equal(result.outcome, 'success')
  assert.equal(result.valid, true)
})

test('accepts a matching checkout callback in same-window fallback mode', () => {
  const result = resolveNewUserPaymentCallback({
    searchParams: new URLSearchParams('checkout_status=success'),
    pending: { ...basePending, target: 'same-window' },
    currentUserId: 'user-1',
    windowName: basePending.windowName,
    now: 2_000
  })

  assert.equal(result.valid, true)
})

test('rejects a callback after the account changes', () => {
  const result = resolveNewUserPaymentCallback({
    searchParams: new URLSearchParams('status=2'),
    pending: basePending,
    currentUserId: 'user-2',
    windowName: basePending.windowName,
    now: 2_000
  })

  assert.equal(result.valid, false)
  assert.equal(result.reason, 'account_mismatch')
})

test('rejects an explicitly returned product that differs from pending sum1', () => {
  const result = resolveNewUserPaymentCallback({
    searchParams: new URLSearchParams('status=2&product=com.aismart.webchat.item1'),
    pending: basePending,
    currentUserId: 'user-1',
    windowName: basePending.windowName,
    now: 2_000
  })

  assert.equal(result.valid, false)
  assert.equal(result.reason, 'product_mismatch')
})

test('rejects a copied callback URL opened in a different window', () => {
  const result = resolveNewUserPaymentCallback({
    searchParams: new URLSearchParams('status=2'),
    pending: basePending,
    currentUserId: 'user-1',
    windowName: 'another-window',
    now: 2_000
  })

  assert.equal(result.valid, false)
  assert.equal(result.reason, 'window_mismatch')
})

test('rejects expired pending payment context', () => {
  const result = resolveNewUserPaymentCallback({
    searchParams: new URLSearchParams('status=2'),
    pending: basePending,
    currentUserId: 'user-1',
    windowName: basePending.windowName,
    now: basePending.createdAt + (31 * 60 * 1000)
  })

  assert.equal(result.valid, false)
  assert.equal(result.reason, 'expired')
})

test('recognizes failed and cancelled checkout callbacks', () => {
  const failed = resolveNewUserPaymentCallback({
    searchParams: new URLSearchParams('checkout_status=failed'),
    pending: basePending,
    currentUserId: 'user-1',
    windowName: basePending.windowName,
    now: 2_000
  })
  const cancelled = resolveNewUserPaymentCallback({
    searchParams: new URLSearchParams('checkout_status=cancelled'),
    pending: basePending,
    currentUserId: 'user-1',
    windowName: basePending.windowName,
    now: 2_000
  })

  assert.equal(failed.outcome, 'failure')
  assert.equal(cancelled.outcome, 'cancel')
})

test('leaves unrelated payment callbacks on the existing generic path', () => {
  const result = resolveNewUserPaymentCallback({
    searchParams: new URLSearchParams('status=2'),
    pending: null,
    currentUserId: 'user-1',
    windowName: '',
    now: 2_000
  })

  assert.deepEqual(result, { kind: 'not-applicable' })
})

test('does not consume pending payment during a normal home navigation', () => {
  const result = resolveNewUserPaymentCallback({
    searchParams: new URLSearchParams(''),
    pending: basePending,
    currentUserId: 'user-1',
    windowName: '',
    now: 2_000
  })

  assert.deepEqual(result, { kind: 'not-applicable' })
})

test('stores purchased offers in independent account buckets', () => {
  let state = markNewUserOfferPurchased(null, {
    userId: 'user-1',
    offerId: 'sum1',
    productId: 'com.aismart.webchat.first.sum1',
    purchasedAt: '2026-09-07T00:00:00.000Z'
  })
  state = markNewUserOfferPurchased(state, {
    userId: 'user-2',
    offerId: 'sum1',
    productId: 'com.aismart.webchat.other.sum1',
    purchasedAt: '2026-09-07T00:01:00.000Z'
  })

  assert.equal(getNewUserOfferPurchase(state, 'user-1', 'sum1')?.productId, 'com.aismart.webchat.first.sum1')
  assert.equal(getNewUserOfferPurchase(state, 'user-2', 'sum1')?.productId, 'com.aismart.webchat.other.sum1')
  assert.equal(getNewUserOfferPurchase(state, 'user-3', 'sum1'), null)
})

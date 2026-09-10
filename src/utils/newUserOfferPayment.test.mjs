import assert from 'node:assert/strict'
import test from 'node:test'

import {
  createPendingOfferPayment,
  readOfferPaymentCallback,
  resolveOfferPaymentCallback,
  setPendingOfferPaymentTarget
} from './newUserOfferPayment.mjs'

const createPending = (offerId = 'sum2') => createPendingOfferPayment({
  attemptId: 'attempt-1',
  userId: 'user-1',
  productId: `com.aismart.webchat.${offerId}`,
  offerId,
  source: 'gems-insufficient',
  paymentMethod: 'whop',
  createdAt: 1_000
})

test('pending 携带 Gem Pass 到账数值快照，非法值归一为 null', () => {
  const pending = createPendingOfferPayment({
    attemptId: 'attempt-reward',
    userId: 'user-1',
    productId: 'com.aismart.webchat.sum2',
    offerId: 'sum2',
    source: 'gems-insufficient',
    paymentMethod: 'whop',
    reward: { instantGems: 200, dailyGems: 60, days: 7 },
    createdAt: 1_000
  })
  assert.deepEqual(pending.reward, { instantGems: 200, dailyGems: 60, days: 7 })
  // sessionStorage 往返后字段保持（同窗口回跳恢复的依赖路径）
  const restored = JSON.parse(JSON.stringify(pending))
  assert.deepEqual(restored.reward, { instantGems: 200, dailyGems: 60, days: 7 })

  const withoutReward = createPending('sum3')
  assert.equal(withoutReward.reward, null)

  const invalidReward = createPendingOfferPayment({
    attemptId: 'attempt-bad',
    userId: 'user-1',
    productId: 'com.aismart.webchat.sum2',
    offerId: 'sum2',
    source: 'test',
    paymentMethod: 'whop',
    reward: { instantGems: 'abc' },
    createdAt: 1_000
  })
  assert.deepEqual(invalidReward.reward, { instantGems: null, dailyGems: null, days: null })
})

test('接受 sum2 与 sum3 在命名窗口中的成功回调', () => {
  for (const offerId of ['sum2', 'sum3']) {
    const pending = createPending(offerId)
    const result = resolveOfferPaymentCallback({
      searchParams: new URLSearchParams('checkout_status=success'),
      pending,
      currentUserId: 'user-1',
      windowName: pending.windowName,
      now: 2_000
    })

    assert.equal(result.kind, 'new-user-offer')
    assert.equal(result.outcome, 'success')
    assert.equal(result.valid, true)
  }
})

test('兼容旧数字状态与当前窗口回退模式', () => {
  const pending = setPendingOfferPaymentTarget(createPending(), 'same-window')
  const result = resolveOfferPaymentCallback({
    searchParams: new URLSearchParams('status=2'),
    pending,
    currentUserId: 'user-1',
    windowName: pending.windowName,
    now: 2_000
  })

  assert.equal(result.valid, true)
})

test('拒绝账号、显式商品和窗口不一致', () => {
  const pending = createPending()
  const accountMismatch = resolveOfferPaymentCallback({
    searchParams: new URLSearchParams('status=2'),
    pending,
    currentUserId: 'user-2',
    windowName: pending.windowName,
    now: 2_000
  })
  const productMismatch = resolveOfferPaymentCallback({
    searchParams: new URLSearchParams('status=2&product=com.aismart.webchat.sum3'),
    pending,
    currentUserId: 'user-1',
    windowName: pending.windowName,
    now: 2_000
  })
  const windowMismatch = resolveOfferPaymentCallback({
    searchParams: new URLSearchParams('status=2'),
    pending,
    currentUserId: 'user-1',
    windowName: 'copied-window',
    now: 2_000
  })

  assert.equal(accountMismatch.reason, 'account_mismatch')
  assert.equal(productMismatch.reason, 'product_mismatch')
  assert.equal(windowMismatch.reason, 'window_mismatch')
})

test('拒绝商品业务 ID 与 Web SKU 不匹配', () => {
  const pending = {
    ...createPending('sum2'),
    productId: 'com.aismart.webchat.sum3'
  }
  const result = resolveOfferPaymentCallback({
    searchParams: new URLSearchParams('status=2'),
    pending,
    currentUserId: 'user-1',
    windowName: pending.windowName,
    now: 2_000
  })

  assert.equal(result.valid, false)
  assert.equal(result.reason, 'invalid_product')
})

test('拒绝过期与未来时间的 pending', () => {
  const pending = createPending()
  const expired = resolveOfferPaymentCallback({
    searchParams: new URLSearchParams('status=2'),
    pending,
    currentUserId: 'user-1',
    windowName: pending.windowName,
    now: pending.createdAt + (31 * 60 * 1000)
  })
  const future = resolveOfferPaymentCallback({
    searchParams: new URLSearchParams('status=2'),
    pending,
    currentUserId: 'user-1',
    windowName: pending.windowName,
    now: pending.createdAt - 1
  })

  assert.equal(expired.reason, 'expired')
  assert.equal(future.reason, 'expired')
})

test('识别失败与取消回调', () => {
  const pending = createPending()
  const failed = resolveOfferPaymentCallback({
    searchParams: new URLSearchParams('checkout_status=failed'),
    pending,
    currentUserId: 'user-1',
    windowName: pending.windowName,
    now: 2_000
  })
  const cancelled = resolveOfferPaymentCallback({
    searchParams: new URLSearchParams('checkout_status=cancelled'),
    pending,
    currentUserId: 'user-1',
    windowName: pending.windowName,
    now: 2_000
  })

  assert.equal(failed.outcome, 'failure')
  assert.equal(cancelled.outcome, 'cancel')
})

test('普通首页导航和无 pending 的支付回调交给原链路', () => {
  const pending = createPending()
  assert.deepEqual(resolveOfferPaymentCallback({
    searchParams: new URLSearchParams(''),
    pending,
    currentUserId: 'user-1',
    windowName: '',
    now: 2_000
  }), { kind: 'not-applicable' })
  assert.deepEqual(resolveOfferPaymentCallback({
    searchParams: new URLSearchParams('status=2'),
    pending: null,
    currentUserId: 'user-1',
    windowName: '',
    now: 2_000
  }), { kind: 'not-applicable' })
})

test('跨窗口通知只接受对象 JSON', () => {
  assert.deepEqual(readOfferPaymentCallback('{"attemptId":"a1","outcome":"success"}'), {
    attemptId: 'a1',
    outcome: 'success'
  })
  assert.equal(readOfferPaymentCallback('{broken'), null)
  assert.equal(readOfferPaymentCallback('[1,2]'), null)
})

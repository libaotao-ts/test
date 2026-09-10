import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
  NEW_USER_OFFER_CLOSED_KEY,
  NEW_USER_OFFER_MSG_COUNT_KEY,
  NEW_USER_OFFER_PURCHASES_KEY,
  buildNewUserOfferSnapshot,
  findNewUserOfferConfig,
  getHabitCardDailyGemReward,
  getHighFrequencyMessageThreshold,
  getLocalDateKey,
  getNewUserOfferPurchase,
  getTodayMessageCount,
  incrementTodayMessageCount,
  isNewUserOfferClosedToday,
  isNewUserOfferConfigEnabled,
  markNewUserOfferClosed,
  persistNewUserOfferPurchase,
  resolveNewUserOffer
} from './newUserOfferState.mjs'

// 内存版 storage，接口与 localStorage 一致。
const createStorage = () => {
  const map = new Map()
  return {
    getItem: key => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: key => map.delete(key)
  }
}

const TODAY = new Date('2026-09-09T15:00:00')
const TODAY_KEY = getLocalDateKey(TODAY)
const YESTERDAY_ISO = '2026-09-08T10:00:00.000Z'

const CONFIGS = [
  { _id: 'sum2', _productId: 'com.aismart.webchat.sum2', _price: '$1.99', _is_purchasable: true },
  { _id: 'sum3', _productId: 'com.aismart.webchat.sum3', _price: '$2.99', _is_purchasable: true }
]

const ALL_ALLOWED = {
  can_buy_habit_card: true,
  can_buy_trial_week: true
}

// 快捷构造快照；未提到的维度按「可购、未购、未关闭」给默认值。
const makeSnapshot = (overrides = {}) => ({
  canBuy: { sum2: true, sum3: true },
  purchased: { sum2: false, sum3: false },
  purchasedAt: { sum2: null, sum3: null },
  closedToday: { sum2: false, sum3: false },
  ...overrides
})

describe('本地已购记录', () => {
  test('写入后可读，按账号与商品隔离', () => {
    const storage = createStorage()
    persistNewUserOfferPurchase(storage, { userId: 'u1', offerId: 'sum2', productId: 'com.aismart.webchat.sum2' })
    const purchase = getNewUserOfferPurchase(storage.getItem(NEW_USER_OFFER_PURCHASES_KEY), 'u1', 'sum2')
    assert.equal(purchase?.productId, 'com.aismart.webchat.sum2')
    assert.ok(purchase?.purchasedAt)
    assert.equal(getNewUserOfferPurchase(storage.getItem(NEW_USER_OFFER_PURCHASES_KEY), 'u1', 'sum3'), null)
    assert.equal(getNewUserOfferPurchase(storage.getItem(NEW_USER_OFFER_PURCHASES_KEY), 'u2', 'sum2'), null)
  })

  test('坏数据回退为空记录；缺 userId/offerId 不写入', () => {
    assert.equal(getNewUserOfferPurchase('{broken', 'u1', 'sum2'), null)
    const storage = createStorage()
    persistNewUserOfferPurchase(storage, { userId: '', offerId: 'sum2', productId: 'x' })
    assert.equal(getNewUserOfferPurchase(storage.getItem(NEW_USER_OFFER_PURCHASES_KEY), 'u1', 'sum2'), null)
  })
})

describe('当日关闭记录', () => {
  test('标记后当天可读，次日自动失效', () => {
    const storage = createStorage()
    markNewUserOfferClosed(storage, { userId: 'u1', offerId: 'sum2', dateKey: TODAY_KEY })
    assert.equal(isNewUserOfferClosedToday(storage, 'u1', 'sum2', TODAY_KEY), true)
    assert.equal(isNewUserOfferClosedToday(storage, 'u1', 'sum2', '2026-09-10'), false)
  })

  test('按账号隔离', () => {
    const storage = createStorage()
    markNewUserOfferClosed(storage, { userId: 'u1', offerId: 'sum3', dateKey: TODAY_KEY })
    assert.equal(isNewUserOfferClosedToday(storage, 'u2', 'sum3', TODAY_KEY), false)
    assert.equal(isNewUserOfferClosedToday(storage, 'u1', 'sum2', TODAY_KEY), false)
  })

  test('坏数据不抛异常且视为未关闭；缺 userId/offerId 不写', () => {
    const storage = createStorage()
    storage.setItem(NEW_USER_OFFER_CLOSED_KEY, '{broken')
    assert.equal(isNewUserOfferClosedToday(storage, 'u1', 'sum2', TODAY_KEY), false)
    markNewUserOfferClosed(storage, { userId: '', offerId: 'sum2', dateKey: TODAY_KEY })
    assert.equal(isNewUserOfferClosedToday(storage, 'u1', 'sum2', TODAY_KEY), false)
  })
})

describe('每日消息计数', () => {
  test('当天递增，跨天重置', () => {
    const storage = createStorage()
    assert.equal(incrementTodayMessageCount(storage, 'u1', TODAY_KEY), 1)
    assert.equal(incrementTodayMessageCount(storage, 'u1', TODAY_KEY), 2)
    assert.equal(getTodayMessageCount(storage, 'u1', TODAY_KEY), 2)
    assert.equal(incrementTodayMessageCount(storage, 'u1', '2026-09-10'), 1)
  })

  test('按账号隔离；空 userId 不计数', () => {
    const storage = createStorage()
    incrementTodayMessageCount(storage, 'u1', TODAY_KEY)
    assert.equal(getTodayMessageCount(storage, 'u2', TODAY_KEY), 0)
    assert.equal(incrementTodayMessageCount(storage, '', TODAY_KEY), 0)
    assert.equal(getTodayMessageCount(storage, '', TODAY_KEY), 0)
  })

  test('坏数据回退为 0', () => {
    const storage = createStorage()
    storage.setItem(NEW_USER_OFFER_MSG_COUNT_KEY, '[1,2,3]')
    assert.equal(getTodayMessageCount(storage, 'u1', TODAY_KEY), 0)
  })
})

describe('远程配置解析（下划线前缀兼容）', () => {
  test('按 id 或 Web SKU 尾段定位配置', () => {
    assert.equal(findNewUserOfferConfig(CONFIGS, 'sum2')?._price, '$1.99')
    assert.equal(findNewUserOfferConfig([{ productId: 'com.aismart.webchat.sum3', is_purchasable: true }], 'sum3')?.is_purchasable, true)
    assert.equal(findNewUserOfferConfig(null, 'sum2'), null)
  })

  test('可售判定：is_purchasable 为 true 且 SKU 属于 webchat', () => {
    assert.equal(isNewUserOfferConfigEnabled(CONFIGS, 'sum2'), true)
    assert.equal(isNewUserOfferConfigEnabled([{ _id: 'sum2', _productId: 'com.aismart.webchat.sum2', _is_purchasable: false }], 'sum2'), false)
    // iOS SKU 即使配置开启也不能在 Web 触发
    assert.equal(isNewUserOfferConfigEnabled([{ _id: 'sum2', _productId: 'com.aismart.talk.sum2', _is_purchasable: true }], 'sum2'), false)
    // 触发链无本地兜底：配置缺失即不可用
    assert.equal(isNewUserOfferConfigEnabled([], 'sum2'), false)
  })

  test('高频消息阈值读取 sum3 配置，缺失或非法时回退 20', () => {
    assert.equal(getHighFrequencyMessageThreshold([
      { _id: 'sum3', _productId: 'com.aismart.webchat.sum3', _daily_chat_count: 6 }
    ]), 6)
    assert.equal(getHighFrequencyMessageThreshold([{ id: 'sum3', daily_chat_count: '8' }]), 8)
    assert.equal(getHighFrequencyMessageThreshold([{ id: 'sum3', daily_chat_count: 0 }]), 20)
    assert.equal(getHighFrequencyMessageThreshold([], 12), 12)
  })

  test('Gem Pass 只在有效期内按 sum2 配置提供每日签到加成', () => {
    const now = Date.parse('2026-09-10T00:00:00.000Z')
    assert.equal(getHabitCardDailyGemReward({ expiresAtMs: now + 1000, gemDaily: 80 }, now), 80)
    assert.equal(getHabitCardDailyGemReward({ expiresAtMs: now + 1000, gemDaily: undefined }, now), 60)
    assert.equal(getHabitCardDailyGemReward({ expiresAtMs: now, gemDaily: 80 }, now), 0)
    assert.equal(getHabitCardDailyGemReward({ expiresAtMs: null, gemDaily: 80 }, now), 0)
  })
})

describe('快照聚合', () => {
  test('资格允许 + 配置开启 + 无已购 → 可购', () => {
    const snapshot = buildNewUserOfferSnapshot({
      configs: CONFIGS, entitlements: ALL_ALLOWED, purchasesRaw: null, closedRaw: null, userId: 'u1', dateKey: TODAY_KEY
    })
    assert.deepEqual(snapshot.canBuy, { sum2: true, sum3: true })
    assert.deepEqual(snapshot.purchased, { sum2: false, sum3: false })
  })

  test('远端明确 false 视为已购不可见；接口失败（null）一律按不可购', () => {
    const denied = buildNewUserOfferSnapshot({
      configs: CONFIGS,
      entitlements: { ...ALL_ALLOWED, can_buy_habit_card: false },
      purchasesRaw: null, closedRaw: null, userId: 'u1', dateKey: TODAY_KEY
    })
    assert.equal(denied.canBuy.sum2, false)
    assert.equal(denied.purchased.sum2, true)
    assert.equal(denied.canBuy.sum3, true)

    const failed = buildNewUserOfferSnapshot({
      configs: CONFIGS, entitlements: null, purchasesRaw: null, closedRaw: null, userId: 'u1', dateKey: TODAY_KEY
    })
    assert.deepEqual(failed.canBuy, { sum2: false, sum3: false })
  })

  test('本地已购记录兜底隐藏；当日关闭进入快照', () => {
    const storage = createStorage()
    markNewUserOfferClosed(storage, { userId: 'u1', offerId: 'sum3', dateKey: TODAY_KEY })
    persistNewUserOfferPurchase(storage, {
      userId: 'u1', offerId: 'sum2', productId: 'com.aismart.webchat.sum2', purchasedAt: YESTERDAY_ISO
    })
    const snapshot = buildNewUserOfferSnapshot({
      configs: CONFIGS,
      entitlements: ALL_ALLOWED,
      purchasesRaw: storage.getItem(NEW_USER_OFFER_PURCHASES_KEY),
      closedRaw: storage.getItem(NEW_USER_OFFER_CLOSED_KEY),
      userId: 'u1',
      dateKey: TODAY_KEY
    })
    assert.equal(snapshot.purchased.sum2, true)
    assert.equal(snapshot.purchasedAt.sum2, YESTERDAY_ISO)
    assert.equal(snapshot.canBuy.sum2, false)
    assert.equal(snapshot.closedToday.sum3, true)
    // 已购记录按账号隔离：其他账号不受影响
    const other = buildNewUserOfferSnapshot({
      configs: CONFIGS,
      entitlements: ALL_ALLOWED,
      purchasesRaw: storage.getItem(NEW_USER_OFFER_PURCHASES_KEY),
      closedRaw: null,
      userId: 'u2',
      dateKey: TODAY_KEY
    })
    assert.equal(other.canBuy.sum2, true)
  })
})

describe('触发阶梯判定（sum2→sum3）', () => {
  test('gems-insufficient：先推 sum2 → 关 sum2 推 sum3；进入 sum3 后当天继续推 sum3', () => {
    assert.equal(resolveNewUserOffer('gems-insufficient', makeSnapshot(), TODAY), 'sum2')
    assert.equal(resolveNewUserOffer('gems-insufficient', makeSnapshot({ closedToday: { sum2: true, sum3: false } }), TODAY), 'sum3')
    assert.equal(resolveNewUserOffer('gems-insufficient', makeSnapshot({ closedToday: { sum2: true, sum3: true } }), TODAY), 'sum3')
  })

  test('gems-insufficient：已购 sum2 同样推进；全部不可购返回 null', () => {
    const purchasedSum2 = makeSnapshot({
      canBuy: { sum2: false, sum3: true },
      purchased: { sum2: true, sum3: false }
    })
    assert.equal(resolveNewUserOffer('gems-insufficient', purchasedSum2, TODAY), 'sum3')

    const noneBuyable = makeSnapshot({ canBuy: { sum2: false, sum3: false } })
    assert.equal(resolveNewUserOffer('gems-insufficient', noneBuyable, TODAY), null)
  })

  test('next-day-checkin：昨天购 sum2 推 sum3；今天购不推；当天关闭不弹', () => {
    const boughtYesterday = makeSnapshot({
      canBuy: { sum2: false, sum3: true },
      purchased: { sum2: true, sum3: false },
      purchasedAt: { sum2: YESTERDAY_ISO, sum3: null }
    })
    assert.equal(resolveNewUserOffer('next-day-checkin', boughtYesterday, TODAY), 'sum3')

    const boughtToday = makeSnapshot({
      canBuy: { sum2: false, sum3: true },
      purchased: { sum2: true, sum3: false },
      purchasedAt: { sum2: TODAY.toISOString(), sum3: null }
    })
    assert.equal(resolveNewUserOffer('next-day-checkin', boughtToday, TODAY), null)

    const closedSum3 = makeSnapshot({
      canBuy: { sum2: false, sum3: true },
      purchased: { sum2: true, sum3: false },
      purchasedAt: { sum2: YESTERDAY_ISO, sum3: null },
      closedToday: { sum2: false, sum3: true }
    })
    assert.equal(resolveNewUserOffer('next-day-checkin', closedSum3, TODAY), null)
  })

  test('next-day-checkin：远端已购但本地无记录视为更早购买', () => {
    const remotePurchasedNoLocal = makeSnapshot({
      canBuy: { sum2: false, sum3: true },
      purchased: { sum2: true, sum3: false },
      purchasedAt: { sum2: null, sum3: null }
    })
    assert.equal(resolveNewUserOffer('next-day-checkin', remotePurchasedNoLocal, TODAY), 'sum3')
  })

  test('high-frequency：只推 sum3，当天关闭不再弹', () => {
    assert.equal(resolveNewUserOffer('high-frequency', makeSnapshot(), TODAY), 'sum3')
    const closedSum3 = makeSnapshot({ closedToday: { sum2: false, sum3: true } })
    assert.equal(resolveNewUserOffer('high-frequency', closedSum3, TODAY), null)
    const sum3Bought = makeSnapshot({ canBuy: { sum2: true, sum3: false } })
    assert.equal(resolveNewUserOffer('high-frequency', sum3Bought, TODAY), null)
  })

  test('未知触发器或空快照返回 null', () => {
    assert.equal(resolveNewUserOffer('unknown', makeSnapshot(), TODAY), null)
    assert.equal(resolveNewUserOffer('gems-insufficient', null, TODAY), null)
  })
})

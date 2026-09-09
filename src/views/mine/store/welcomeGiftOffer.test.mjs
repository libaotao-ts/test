import assert from 'node:assert/strict'
import test from 'node:test'
import { resolveWelcomeGiftOffer } from './welcomeGiftOffer.mjs'

const eligibleAccount = { can_buy_first_pack: true }

// 与生产远程配置一致的下划线前缀格式
const remoteUnderscored = [{
  _id: 'sum1',
  _productId: 'com.aismart.webchat.sum1',
  _price: '$0.99',
  _gem_count: '300',
  _is_purchasable: true
}]

test('uses remote underscore-prefixed config values for an eligible account', () => {
  assert.deepEqual(
    resolveWelcomeGiftOffer(remoteUnderscored, eligibleAccount, '100'),
    {
      productId: 'com.aismart.webchat.sum1',
      priceLabel: '$0.99',
      gemsAmount: '300',
      originalGemsAmount: '100'
    }
  )
})

test('accepts plain field names when the config backend fixes the prefix', () => {
  const plain = [{
    id: 'sum1',
    productId: 'com.aismart.webchat.sum1',
    price: '$1.49',
    gem_count: 400,
    is_purchasable: true
  }]

  assert.deepEqual(
    resolveWelcomeGiftOffer(plain, eligibleAccount, '100'),
    {
      productId: 'com.aismart.webchat.sum1',
      priceLabel: '$1.49',
      gemsAmount: '400',
      originalGemsAmount: '100'
    }
  )
})

test('remote values win over local fallback constants', () => {
  const remote = [{
    _id: 'sum1',
    _productId: 'com.aismart.webchat.sum1',
    _price: '$1.49',
    _gem_count: '500',
    _is_purchasable: true
  }]

  const offer = resolveWelcomeGiftOffer(remote, eligibleAccount, '100')
  assert.equal(offer.priceLabel, '$1.49')
  assert.equal(offer.gemsAmount, '500')
})

test('falls back to local constants when remote config is absent or unusable', () => {
  const expected = {
    productId: 'com.aismart.webchat.sum1',
    priceLabel: '$0.99',
    gemsAmount: '300',
    originalGemsAmount: '100'
  }

  assert.deepEqual(resolveWelcomeGiftOffer(undefined, eligibleAccount, '100'), expected)
  assert.deepEqual(resolveWelcomeGiftOffer([], eligibleAccount, '100'), expected)
  assert.deepEqual(resolveWelcomeGiftOffer(null, eligibleAccount, '100'), expected)
})

test('falls back to local constants when the remote entry is malformed', () => {
  const malformed = [
    [{ _id: 'sum1', _productId: 'com.aismart.webchat.sum1', _is_purchasable: true }], // 缺价格和宝石数
    [{ _id: 'sum1', _productId: 'com.aismart.webchat.item1', _price: '$0.99', _gem_count: '300', _is_purchasable: true }], // 普通 SKU 冒充首购
    [{ _id: 'sum1', _productId: 'com.aismart.talk.sum1', _price: '$0.99', _gem_count: '300', _is_purchasable: true }] // iOS SKU
  ]

  for (const configs of malformed) {
    const offer = resolveWelcomeGiftOffer(configs, eligibleAccount, '100')
    assert.equal(offer.productId, 'com.aismart.webchat.sum1')
    assert.equal(offer.priceLabel, '$0.99')
    assert.equal(offer.gemsAmount, '300')
  }
})

test('remote explicit is_purchasable=false kills the offer without local fallback', () => {
  const disabled = [{
    _id: 'sum1',
    _productId: 'com.aismart.webchat.sum1',
    _price: '$0.99',
    _gem_count: '300',
    _is_purchasable: false
  }]

  assert.equal(resolveWelcomeGiftOffer(disabled, eligibleAccount, '100'), null)
})

test('keeps the normal first gem card when the account is not eligible', () => {
  assert.equal(resolveWelcomeGiftOffer(remoteUnderscored, { can_buy_first_pack: false }, '100'), null)
  assert.equal(resolveWelcomeGiftOffer(remoteUnderscored, null, '100'), null)
  assert.equal(resolveWelcomeGiftOffer(remoteUnderscored, undefined, '100'), null)
  assert.equal(resolveWelcomeGiftOffer(undefined, null, '100'), null)
})

test('keeps the normal first gem card when its gems amount is unusable', () => {
  assert.equal(resolveWelcomeGiftOffer(remoteUnderscored, eligibleAccount, undefined), null)
  assert.equal(resolveWelcomeGiftOffer(remoteUnderscored, eligibleAccount, ''), null)
  assert.equal(resolveWelcomeGiftOffer(remoteUnderscored, eligibleAccount, 'abc'), null)
  assert.equal(resolveWelcomeGiftOffer(remoteUnderscored, eligibleAccount, 0), null)
})

test('does not package an ordinary offer as a gift when it is not better than the normal tier', () => {
  assert.equal(resolveWelcomeGiftOffer(remoteUnderscored, eligibleAccount, 300), null)
  assert.equal(resolveWelcomeGiftOffer(undefined, eligibleAccount, 300), null)
  assert.equal(resolveWelcomeGiftOffer(undefined, eligibleAccount, 500), null)
})

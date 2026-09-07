import assert from 'node:assert/strict'
import test from 'node:test'
import { resolveWelcomeGiftOffer } from './welcomeGiftOffer.mjs'

const enabledWelcomeGift = {
  id: 'sum1',
  productId: 'com.aismart.webchat.sum1',
  price: '$0.99',
  gem_count: 300,
  is_purchasable: true
}

test('uses the remote sum1 Web SKU only for an eligible first-purchase account', () => {
  assert.deepEqual(
    resolveWelcomeGiftOffer([enabledWelcomeGift], { can_buy_first_pack: true }, '100'),
    {
      productId: 'com.aismart.webchat.sum1',
      priceLabel: '$0.99',
      gemsAmount: '300',
      originalGemsAmount: '100',
      bonusLabel: '+200'
    }
  )
})

test('accepts a valid Web sum1 SKU when the remote config omits its logical id', () => {
  const { id, ...idlessWelcomeGift } = enabledWelcomeGift

  assert.deepEqual(
    resolveWelcomeGiftOffer([idlessWelcomeGift], { can_buy_first_pack: true }, '100'),
    {
      productId: 'com.aismart.webchat.sum1',
      priceLabel: '$0.99',
      gemsAmount: '300',
      originalGemsAmount: '100',
      bonusLabel: '+200'
    }
  )
})

test('keeps the normal first gem card when the account is not eligible', () => {
  assert.equal(
    resolveWelcomeGiftOffer([enabledWelcomeGift], { can_buy_first_pack: false }, '100'),
    null
  )
})

test('keeps the normal first gem card when sum1 is disabled remotely', () => {
  assert.equal(
    resolveWelcomeGiftOffer([
      { ...enabledWelcomeGift, is_purchasable: false }
    ], { can_buy_first_pack: true }, '100'),
    null
  )
})

test('does not render a purchasable-looking Welcome Gift without a real Web SKU', () => {
  assert.equal(
    resolveWelcomeGiftOffer([
      { ...enabledWelcomeGift, productId: '   ' }
    ], { can_buy_first_pack: true }, '100'),
    null
  )
})

test('rejects a normal Web gem SKU even when a malformed config labels it sum1', () => {
  assert.equal(
    resolveWelcomeGiftOffer([
      { ...enabledWelcomeGift, productId: 'com.aismart.webchat.item1' }
    ], { can_buy_first_pack: true }, '100'),
    null
  )
})

test('rejects the native sum1 SKU from an otherwise eligible Web card', () => {
  assert.equal(
    resolveWelcomeGiftOffer([
      { ...enabledWelcomeGift, productId: 'com.aismart.talk.sum1' }
    ], { can_buy_first_pack: true }, '100'),
    null
  )
})

test('rejects a valid-looking Web SKU when the logical id belongs to another offer', () => {
  assert.equal(
    resolveWelcomeGiftOffer([
      { ...enabledWelcomeGift, id: 'sum2' }
    ], { can_buy_first_pack: true }, '100'),
    null
  )
})

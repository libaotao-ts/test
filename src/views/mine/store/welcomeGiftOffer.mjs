// Remote Config 中数字字段可能以 number 或 string 下发，先统一成可校验文本，
// 避免直接用 truthy 判断把空字符串、NaN 或小数当成可售商品数据。
const normalizeText = value => {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (typeof value !== 'string') return ''
  return value.trim()
}

const toPositiveInteger = value => {
  const normalized = normalizeText(value)
  if (!normalized) return null

  const parsed = Number(normalized)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

const WEB_PRODUCT_ID_PREFIX = 'com.aismart.webchat.'

// 这里只接受 Web bundle 的 sum1。普通 item1 和 iOS 的 com.aismart.talk.sum1
// 即使被错误标记为首购，也不能替换商城第一档商品。
const isWebWelcomeGiftProductId = productId => (
  productId.startsWith(WEB_PRODUCT_ID_PREFIX)
  && productId.split('.').pop() === 'sum1'
)

const findWelcomeGiftConfig = configs => {
  if (!Array.isArray(configs)) return null

  return configs.find(item => {
    const id = normalizeText(item?.id)
    const productId = normalizeText(item?.productId)
    // 兼容后端暂未下发逻辑 id 的旧配置，但 SKU 本身仍必须明确属于 sum1。
    return (!id || id === 'sum1') && isWebWelcomeGiftProductId(productId)
  }) || null
}

/**
 * 将远程商品配置和账号资格收敛成商店卡片需要的最小数据。
 * 两个远端来源必须同时确认：配置可售、账号可首购、SKU 属于 Web sum1；
 * 任一字段不可信就返回 null，让页面继续展示原来的普通 item1。
 */
export const resolveWelcomeGiftOffer = (purchaseConfigs, entitlements, normalGemsAmount) => {
  if (entitlements?.can_buy_first_pack !== true) return null

  const config = findWelcomeGiftConfig(purchaseConfigs)
  if (!config || config.is_purchasable !== true) return null

  const productId = normalizeText(config.productId)
  const priceLabel = normalizeText(config.price)
  const gemsAmount = toPositiveInteger(config.gem_count)
  const originalGemsAmount = toPositiveInteger(normalGemsAmount)

  if (!productId || !priceLabel || !gemsAmount || !originalGemsAmount) return null
  // 首购数量没有高于普通最低档时不展示“礼包”，避免把普通商品包装成优惠商品。
  if (gemsAmount <= originalGemsAmount) return null

  return {
    productId,
    priceLabel,
    gemsAmount: String(gemsAmount),
    originalGemsAmount: String(originalGemsAmount),
    bonusLabel: `+${gemsAmount - originalGemsAmount}`
  }
}

// Web 端新用户首购商品与存量宝石档保持同一惯例：远程配置优先、前端写死兜底。
// 是否展示先由后端 entitlements 首购资格决定；远程缺失或字段不可用时回退本地常量，
// 只有远程显式 is_purchasable=false 才视为关停，不再兜底展示。
const LOCAL_WELCOME_GIFT = {
  productId: 'com.aismart.webchat.sum1',
  priceLabel: '$0.99',
  gemsAmount: 300
}

const WEB_PRODUCT_ID_PREFIX = 'com.aismart.webchat.'

// 配置后台可能给自定义字段加下划线前缀（如 _productId），两种形态都接受。
const readConfigField = (item, name) => item?.[name] ?? item?.[`_${name}`]

const normalizeText = value => {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (typeof value !== 'string') return ''
  return value.trim()
}

const toPositiveInteger = value => {
  const parsed = typeof value === 'number' ? value : Number(normalizeText(value))
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

// 只接受 Web bundle 的 sum1。普通 item1 和 iOS 的 com.aismart.talk.sum1
// 即使被错误标记为首购，也不能替换商城第一档商品。
const isWebWelcomeGiftProductId = productId => (
  productId.startsWith(WEB_PRODUCT_ID_PREFIX)
  && productId.split('.').pop() === 'sum1'
)

// 在 new_user_purchase_config 中定位 sum1：逻辑 id 缺失或为 sum1，且 SKU 属于 Web sum1。
const findWelcomeGiftConfig = configs => {
  if (!Array.isArray(configs)) return null

  return configs.find(item => {
    const id = normalizeText(readConfigField(item, 'id'))
    const productId = normalizeText(readConfigField(item, 'productId'))
    return (!id || id === 'sum1') && isWebWelcomeGiftProductId(productId)
  }) || null
}

// 远程条目完整可售时返回远程值；字段残缺视为无效条目，回退本地常量。
const resolveRemoteWelcomeGift = configs => {
  const entry = findWelcomeGiftConfig(configs)
  if (!entry) return null

  const productId = normalizeText(readConfigField(entry, 'productId'))
  const priceLabel = normalizeText(readConfigField(entry, 'price'))
  const gemsAmount = toPositiveInteger(readConfigField(entry, 'gem_count'))
  if (!productId || !priceLabel || !gemsAmount) return null

  return { productId, priceLabel, gemsAmount }
}

/**
 * 将远程商品配置（可选）和账号资格收敛成商店卡片需要的最小数据。
 * 资格未通过、远程显式关停、或首购包不优于普通最低档时返回 null，
 * 页面继续展示原来的普通 item1。
 */
export const resolveWelcomeGiftOffer = (purchaseConfigs, entitlements, normalGemsAmount) => {
  if (entitlements?.can_buy_first_pack !== true) return null

  const originalGemsAmount = toPositiveInteger(normalGemsAmount)
  if (!originalGemsAmount) return null

  const remoteEntry = findWelcomeGiftConfig(purchaseConfigs)
  if (remoteEntry && readConfigField(remoteEntry, 'is_purchasable') === false) return null

  const offer = resolveRemoteWelcomeGift(purchaseConfigs) ?? LOCAL_WELCOME_GIFT
  if (offer.gemsAmount <= originalGemsAmount) return null

  return {
    productId: offer.productId,
    priceLabel: offer.priceLabel,
    gemsAmount: String(offer.gemsAmount),
    originalGemsAmount: String(originalGemsAmount)
  }
}

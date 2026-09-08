// 移植自 iOS `AIChat_MP/src/utils/subscriptionBenefits.ts`（逻辑零改动）。
// 后缀匹配（endsWith('.yearly')）天然兼容 Web 的 `com.aismart.webchat.yearly` 等 product 值。
const PROMOTED_DAILY_GEM_REWARD = 200

// sum2/habit_card 只提供 7 日签到宝石加成，不属于订阅会员。
const SUBSCRIPTION_PRODUCT_IDS = [
  'sum3',
  'trial_week',
  'weekly',
  'monthly',
  'semiannually',
  'yearly'
] as const

// 周卡仍属于订阅，但未包含模型切换等完整会员权益。
const FULL_SUBSCRIPTION_BENEFIT_PRODUCT_IDS = [
  'monthly',
  'semiannually',
  'yearly'
] as const

const DAILY_GEM_REWARD_BY_PRODUCT = [
  { productId: 'semiannually', reward: 100 },
  { productId: 'yearly', reward: 200 },
  { productId: 'monthly', reward: 10 }
] as const

const normalizeProduct = (product?: string | null): string =>
  product?.trim().toLowerCase() || ''

const matchesProductId = (product: string, productId: string): boolean =>
  product === productId || product.endsWith(`.${productId}`)

export const isSubscriptionProduct = (product?: string | null): boolean => {
  const normalizedProduct = normalizeProduct(product)
  if (!normalizedProduct) return false

  return SUBSCRIPTION_PRODUCT_IDS.some(
    (productId) => matchesProductId(normalizedProduct, productId)
  )
}

export const hasFullSubscriptionBenefits = (product?: string | null): boolean => {
  const normalizedProduct = normalizeProduct(product)
  if (!normalizedProduct) return false

  return FULL_SUBSCRIPTION_BENEFIT_PRODUCT_IDS.some(
    (productId) => matchesProductId(normalizedProduct, productId)
  )
}

export const getSubscriptionDailyGemReward = (product?: string | null): number => {
  const normalizedProduct = normalizeProduct(product)

  // 未拥有完整权益时展示最高档宣传值；周卡在该权益上与非订阅用户一致。
  if (!normalizedProduct) return PROMOTED_DAILY_GEM_REWARD

  return (
    DAILY_GEM_REWARD_BY_PRODUCT.find(({ productId }) =>
      matchesProductId(normalizedProduct, productId)
    )?.reward ?? PROMOTED_DAILY_GEM_REWARD
  )
}

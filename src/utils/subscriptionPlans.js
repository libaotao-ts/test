import { ref } from 'vue'
import { getNewUserEntitlements, getStoreSetting } from '@/utils/api'

// 支付系统认的商品 id 是 `com.aismart.webchat.<名字>` 这一套，
// 而远程配置 subscriptions_config 里给的是短名（如 elite.yearly）。
// 所以下单/匹配时都要补上前缀；已经带前缀的值原样返回，重复调用也安全。
export const PAY_PRODUCT_PREFIX = 'com.aismart.webchat.'
export const toPayProductId = (raw) => {
  const value = String(raw ?? '').trim()
  if (!value) return ''
  return value.startsWith(PAY_PRODUCT_PREFIX) ? value : `${PAY_PRODUCT_PREFIX}${value}`
}

// 后台可能给自定义字段加下划线前缀（如 _productId），两种形态都接受（同 newUserOfferState.mjs）
export const readField = (item, name) => item?.[name] ?? item?.[`_${name}`]

const TIER_CONFIG_KEYS = ['basic_config', 'premium_config', 'elite_config']

// ---------------------------------------------------------------------------
// subscriptions_config 的模块级缓存。
// 这份配置本来只有商店页会拉，但「当前订阅」徽章在顶栏（top-message），
// 聊天页等也会渲染 —— 所以这里做一层缓存：谁先拿到就写进来，之后全 app 复用，
// 不再每个页面重发一次 remoteconfig。
// ---------------------------------------------------------------------------
const subscriptionsConfig = ref(null)
const inflight = null
let storeSettingCache = null
let storeSettingInflight = null
const entitlementCache = new Map()
const entitlementInflight = new Map()

// 按用户预加载首购资格，避免订阅页先显示原价再切换成首购价。
export const ensureSubscriptionEntitlement = async(userId) => {
  const id = String(userId || '').trim()
  if (!id) return null
  if (entitlementCache.has(id)) return entitlementCache.get(id)
  if (entitlementInflight.has(id)) return entitlementInflight.get(id)

  const request = getNewUserEntitlements({ userId: id }, { silent: true })
    .then((res) => {
      entitlementCache.set(id, res || {})
      return res || {}
    })
    .catch(() => null)
    .finally(() => { entitlementInflight.delete(id) })
  entitlementInflight.set(id, request)
  return request
}

export const clearSubscriptionEntitlement = (userId = '') => {
  const id = String(userId || '').trim()
  if (id) entitlementCache.delete(id)
}

// 应用启动时预加载完整商店配置；商店页打开时直接复用这份响应，避免再次等待接口。
export const ensureStoreSetting = async() => {
  if (storeSettingCache) return storeSettingCache
  if (storeSettingInflight) return storeSettingInflight
  storeSettingInflight = getStoreSetting({ silent: true })
    .then((res) => {
      storeSettingCache = res
      if (res?.subscriptions_config) setSubscriptionsConfig(res.subscriptions_config)
      return res
    })
    .catch(() => null)
    .finally(() => { storeSettingInflight = null })
  return storeSettingInflight
}

export const setSubscriptionsConfig = (config) => {
  if (config && typeof config === 'object') subscriptionsConfig.value = config
}

export const ensureSubscriptionsConfig = async() => {
  if (subscriptionsConfig.value) return subscriptionsConfig.value
  const res = await ensureStoreSetting()
  return subscriptionsConfig.value || res?.subscriptions_config || null
}

// 新版订阅是 `com.aismart.webchat.<档位>.<周期>` 两段式；老版（monthly / trial_week…）只有一段。
// 这个前缀判断不依赖远程配置，用来避免老用户白拉一次 remoteconfig。
export const isTieredSubscriptionProduct = (product) =>
  /^com\.aismart\.webchat\.[a-z0-9]+\.[a-z0-9]+$/i.test(String(product ?? '').trim())

/**
 * 把用户的 product 映射到 subscriptions_config 里的那条 setmeal。
 * 只在「两段式的新版订阅 + 配置已加载 + 确实匹配到」时返回，其余一律 null，
 * 由调用方回退到老产品的逻辑。
 * @returns {{ tier: string, setmeal: object } | null} tier 为 basic / premium / elite
 */
export const resolveSubscriptionSetmeal = (product) => {
  const config = subscriptionsConfig.value
  if (!config || !isTieredSubscriptionProduct(product)) return null
  const wanted = String(product).trim().toLowerCase()
  for (const tierKey of TIER_CONFIG_KEYS) {
    const list = config[tierKey]
    if (!Array.isArray(list)) continue
    const hit = list.find((item) => toPayProductId(readField(item, 'productId')).toLowerCase() === wanted)
    if (hit) return { tier: tierKey.replace('_config', ''), setmeal: hit }
  }
  return null
}

/** 把用户的 product 映射到那条 setmeal 的 name（如 BasicWeeklySetmeal），匹配不到返回 '' */
export const resolveSubscriptionPlanName = (product) => {
  const match = resolveSubscriptionSetmeal(product)
  return match ? String(readField(match.setmeal, 'name') ?? '') : ''
}

/**
 * 新版两段式订阅拆成档位和周期，供界面按本地语言展示。
 * 旧版产品（com.aismart.webchat.monthly）返回 null，由调用方走旧映射。
 */
export const resolveTieredPlanParts = (product) => {
  const value = String(product ?? '').trim().toLowerCase()
  const match = /^com\.aismart\.webchat\.(basic|premium|elite)\.(weekly|monthly|yearly)$/.exec(value)
  return match ? { tier: match[1], period: match[2] } : null
}

/**
 * 取某条 setmeal 里某项权益的值（如 extra_gems_on_topup → "20%"）。
 * 权益的 key 也是下划线形态混用的，两种都认。
 */
export const readSetmealRight = (setmeal, rightKey) => {
  const rights = readField(setmeal, 'rights')
  if (!Array.isArray(rights)) return ''
  const hit = rights.find((item) => readField(item, 'key') === rightKey)
  return hit ? String(readField(hit, 'value') ?? '') : ''
}

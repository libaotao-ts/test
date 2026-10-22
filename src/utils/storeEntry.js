import { useMainStore } from '@/store/main'

// 商店有两个并行的页面设计，由 userinfo 返回的 use_old_subscription 字段决定账号看哪一套：
//   /store  → store_old.vue（旧的套餐卡页）
//   /store1 → store_new.vue（新的基本/高级/精英页）
// 全仓库所有「进商店」的入口都必须走这里，否则同一个用户在「点 Pro」和「买宝石」
// 两条路上会看到两套不同设计。
//
// 判的是**字段的值**：`use_old_subscription` 存在且为 true 才走旧页；
// 没有这个字段、或值为 false，都走新页。
// 后端字段命名可能带 _ 前缀（见 docs 里 new_user_purchase_config 的约定），两种形态都认。
export const STORE_ROUTE_NAMES = ['store', 'store1']

const OLD_SUBSCRIPTION_FIELDS = ['use_old_subscription', '_use_old_subscription']

export const usesLegacySubscription = (user) => !!user && OLD_SUBSCRIPTION_FIELDS.some((field) => Boolean(user[field]))

export const getStorePath = () => {
  const user = useMainStore().user
  // user 还没加载（未登录 / 首次进页）时按「没有字段」处理，走新页
  return usesLegacySubscription(user) ? '/store' : '/store1'
}

// 「当前已经在商店页上了」。用路由名而不是 fullPath 判断：
// 路由带 /:lang? 前缀（/en/store），拿 fullPath 比 '/store' 在本地化路径下永远不相等。
export const isStoreRoute = (route) => STORE_ROUTE_NAMES.includes(String(route?.name || ''))

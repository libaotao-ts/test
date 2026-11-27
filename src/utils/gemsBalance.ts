import { useMainStore } from '@/store/main'

/**
 * 钻石余额的「脏标记」。
 *
 * 背景：聊天 / 送礼 / 生图成功都会扣钻石，但 userinfo 是重量级接口。
 * 试过两种做法都不理想：
 *   1. 每次扣费后立刻 updateUser —— 连续对话时等于每条消息一个请求；
 *   2. 让顶栏余额在每次渲染时刷新 —— 首页来回切换时会反复请求，同样高频。
 *
 * 现在改成「按需刷新」：
 *   - 扣费成功后只**打标记**（markGemsDirty），不请求；
 *   - 真正需要展示余额的地方（首页、商店/购买页）在进入时调用
 *     refreshGemsIfDirty()，只有标记为脏时才拉一次 userinfo，拉完即清除标记。
 *
 * 这样「发 N 条消息」= 0 次请求，回到首页/进购买页 = 1 次请求，且一定是最新值。
 *
 * 标记刻意放在模块作用域而不是 Pinia store：
 *   main / not-persist 会被持久化或跨会话残留，而「余额待刷新」只对本次页面会话有意义。
 *   刷新后重新加载页面时 store 本来就会重新拉 userinfo，不需要恢复这个标记。
 */
let gemsDirty = false

/** 标记余额已过期（扣费成功后调用）。不发起任何请求。 */
export const markGemsDirty = () => {
  gemsDirty = true
}

/** 当前是否有待刷新的余额（仅用于调试 / 测试）。 */
export const isGemsDirty = () => gemsDirty

/**
 * 如果余额被标记为脏，就拉一次最新 userinfo。
 * 未标记时什么都不做，因此可以放心地在每次页面进入时调用。
 *
 * 先清标记再请求：请求失败时不做无限重试，下次扣费会重新打标记；
 * 这样网络异常不会导致每次进页面都卡在同一个失败请求上。
 *
 * @returns {Promise<boolean>} 是否真的发起了刷新
 */
export const refreshGemsIfDirty = async() => {
  if (!gemsDirty) return false
  gemsDirty = false

  const mainStore = useMainStore()
  if (!mainStore.user?.user_id) {
    // 未登录时没有余额可刷，保持标记清除状态（登录后路由守卫会拉一次 userinfo）。
    return false
  }
  await mainStore.updateUser()
  return true
}

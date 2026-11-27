import { router } from '@/router'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { isSubscriptionProduct } from '@/utils/subscriptionBenefits'
import { getStorePath } from '@/utils/storeEntry'
import { markGemsDirty, refreshGemsIfDirty } from '@/utils/gemsBalance'
import { markGemsInsufficientStoreEntry } from '@/views/NewUserOffers/useNewUserOffers'
/**
 * 宝石不足时必须按当前账号的真实订阅状态分流，不能由后端旧 action 决定。
 * 订阅用户直接补充宝石；非订阅用户进入 Premium 购买页及新用户商品阶梯。
 *
 * 余额刷新遵循「脏标记」：只有本次会话扣过钻石（标记为脏）时才真的请求，
 * 否则弹窗直接展示 store 里的现值——既不显示旧数据，也不做无谓请求。
 */
export const openGemsInsufficientPurchase = async() => {
  const mainStore = useMainStore()
  // 打开购买入口前确保余额是最新的，否则弹窗显示的是扣费前的旧值。
  // 但不能无限等：网络慢时最多阻塞 1.5s，超时就先按当前值打开（用户要的是立刻看到入口）。
  await Promise.race([
    refreshGemsIfDirty(),
    new Promise(resolve => setTimeout(resolve, 1500))
  ])

  if (isSubscriptionProduct(mainStore.user?.product)) {
    settingStore().showGemsDialog = true
    return
  }

  // 跳商店页时让商店自己消费脏标记刷新；这里先标记，确保商店页一定会刷新。
  markGemsDirty()
  markGemsInsufficientStoreEntry()
  void router.push(getStorePath())
}

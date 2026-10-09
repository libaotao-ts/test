import { router } from '@/router'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { isSubscriptionProduct } from '@/utils/subscriptionBenefits'
import { getStorePath } from '@/utils/storeEntry'
import { markGemsInsufficientStoreEntry } from '@/views/NewUserOffers/useNewUserOffers'

/**
 * 宝石不足时必须按当前账号的真实订阅状态分流，不能由后端旧 action 决定。
 * 订阅用户直接补充宝石；非订阅用户进入 Premium 购买页及新用户商品阶梯。
 */
export const openGemsInsufficientPurchase = () => {
  const mainStore = useMainStore()

  if (isSubscriptionProduct(mainStore.user?.product)) {
    settingStore().showGemsDialog = true
    return
  }

  markGemsInsufficientStoreEntry()
  void router.push(getStorePath())
}

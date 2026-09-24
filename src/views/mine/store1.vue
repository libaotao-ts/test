<template>
  <!-- 订阅页 -->
  <div class="store-page">
    <header>
      <div class="header-below">
        <div class="back-btn-wrapper">
          <div class="back-btn" @click="goBack">
            <img src="@/assets/pic/back-arrow.png" alt="" />
          </div>
        </div>
        <TopMessage class="top-menu"></TopMessage>
      </div>
    </header>
    <main>
      <div class="store-main-layout" :class="{ 'is-stacked': isStacked }">
        <div class="left-container">
        <div class="aiChat">
          <div class="brand-header">
            <img src="@/assets/pic/crown.png" alt="crown" class="brand-crown" />
            <span class="brand-name">Soultalk</span>
            <div class="pro">Pro</div>
          </div>
          <div class="comparison-intro">
            {{ t('store.upgradeDesc') }}
          </div>
          <!-- 对比表格 -->
          <div class="comparison-table" :class="{ 'lang-fr': locale === 'fr', 'lang-es': locale === 'es', 'lang-pt': locale === 'pt-BR', 'lang-ru': locale === 'ru', 'lang-it': locale === 'it' }">
            <!-- 第一列: 左侧标签 -->
            <div class="table-column labels-column">
              <div class="table-cell label-cell plan-name-cell">{{ t('store.subscriptionLevel') }}</div>
              <div class="table-cell label-cell">{{ t('store.priceComparison') }}</div>
              <div class="table-cell label-cell bold-label" v-if="!isBelow" style="white-space:nowrap"><span class="white-text">{{ unlimitedMessages.keyword }}</span>&nbsp;{{ unlimitedMessages.other }}</div>
              <div class="table-cell label-cell bold-label" v-else><span class="white-text">{{ unlimitedMessages.keyword }}</span> {{ unlimitedMessages.other }}</div>
              <div class="table-cell label-cell">{{ t('store.characterImages') }}</div>
              <div class="table-cell label-cell">{{ t('store.power.gemsPerDay') }}</div>
              <div class="table-cell label-cell">{{ t('store.power.moreModels') }}</div>
              <div class="table-cell label-cell">{{ t('store.power.proModel16k') }}</div>
              <div class="table-cell label-cell bold-label" v-if="!isBelow" style="white-space:nowrap"><span class="white-text">{{ unlimitedInspiration.keyword }}</span>&nbsp;{{ unlimitedInspiration.other }}</div>
              <div class="table-cell label-cell bold-label" v-else><span class="white-text">{{ unlimitedInspiration.keyword }}</span> {{ unlimitedInspiration.other }}</div>
              <div class="table-cell label-cell">{{ t('store.power.longTermMemory') }}</div>
            </div>

            <!-- 第二列: Yearly -->
            <div class="table-column yearly-column" :class="{ active: selectedPlan === 'yearly' }" @click="selectedPlan = 'yearly'">
              <div class="table-cell yearly-cell plan-name-cell">{{ t('store.setmeal.yearly') }}</div>
              <div class="table-cell yearly-cell highlight-text" v-if="!isBelow">$0.77/{{ t('store.weekly') }}</div>
              <div class="table-cell yearly-cell highlight-text" v-else>$0.77<br/>{{ t('store.weekly') }}</div>
              <div class="table-cell yearly-cell"><span class="icon-check"><el-icon><Check /></el-icon></span></div>
              <!-- <div class="table-cell yearly-cell">{{ t('store.unlimited') }}</div> -->
              <div class="table-cell yearly-cell">300</div>

              <div class="table-cell yearly-cell">200</div>
              <div class="table-cell yearly-cell"><span class="icon-check"><el-icon><Check /></el-icon></span></div>
              <div class="table-cell yearly-cell"><span class="icon-check"><el-icon><Check /></el-icon></span></div>
              <div class="table-cell yearly-cell"><span class="icon-check"><el-icon><Check /></el-icon></span></div>
              <div class="table-cell yearly-cell"><span class="icon-check"><el-icon><Check /></el-icon></span></div>
            </div>

            <!-- 第三列: 6 Months -->
            <div class="table-column semi-column" :class="{ active: selectedPlan === 'semi' }" @click="selectedPlan = 'semi'">
              <div class="table-cell semi-cell plan-name-cell">{{ t('store.setmeal.semiannually') }}</div>
              <div class="table-cell semi-cell" v-if="!isBelow">$1.15/{{ t('store.weekly') }}</div>
              <div class="table-cell semi-cell" v-else>$1.15<br/>{{ t('store.weekly') }}</div>
              <div class="table-cell semi-cell"><span class="icon-check"><el-icon><Check /></el-icon></span></div>
              <div class="table-cell semi-cell">100</div>
              <div class="table-cell semi-cell">100</div>
              <div class="table-cell semi-cell"><span class="icon-cross"><el-icon><Close /></el-icon></span></div>
              <div class="table-cell semi-cell"><span class="icon-check"><el-icon><Check /></el-icon></span></div>
              <div class="table-cell semi-cell"><span class="icon-check"><el-icon><Check /></el-icon></span></div>
              <div class="table-cell semi-cell"><span class="icon-check"><el-icon><Check /></el-icon></span></div>
            </div>

            <!-- 第四列: Month -->
            <div class="table-column month-column" :class="{ active: selectedPlan === 'month' }" @click="selectedPlan = 'month'">
              <div class="table-cell month-cell plan-name-cell">{{ t('store.setmeal.monthly') }}</div>
              <div class="table-cell month-cell" v-if="!isBelow">$2.31/{{ t('store.weekly') }}</div>
              <div class="table-cell month-cell" v-else>$2.31<br/>{{ t('store.weekly') }}</div>
              <div class="table-cell month-cell"><span class="icon-check"><el-icon><Check /></el-icon></span></div>
              <div class="table-cell month-cell"><span class="icon-cross"><el-icon><Close /></el-icon></span></div>
              <div class="table-cell month-cell">10</div>
              <div class="table-cell month-cell"><span class="icon-cross"><el-icon><Close /></el-icon></span></div>
              <div class="table-cell month-cell"><span class="icon-check"><el-icon><Check /></el-icon></span></div>
              <div class="table-cell month-cell"><span class="icon-check"><el-icon><Check /></el-icon></span></div>
              <div class="table-cell month-cell"><span class="icon-check"><el-icon><Check /></el-icon></span></div>
            </div>
          </div>
          <div class="table-footer">
            <button class="enjoy-btn" @click="handleEnjoyNowClick">{{ planPrices[selectedPlan] }} {{ t('store.enjoyNow') }}</button>
          </div>
        </div>
        </div>
        <!-- 购买钻石 -->
        <div class="moreGems">
          <div class="gems-title">{{ t('store.getMoreGems') }}</div>
          <div class="gems-grid">
            <div class="gem-card" :class="{ selected: !isBelow && selectedGem === 0 }" @click="isBelow ? handleGemClick(0) : selectedGem = 0">
              <div class="gem-tag">
                <span class="gem-tag-text">+100</span>
                <img class="gem-tag-icon" src="@/assets/images/subscribe/gem3.png" alt="" />
              </div>
              <div class="gem-content">
                <div class="gem-info-left">
                  <div class="gem-count">x200 <span class="gem-unit">{{ t('gems.gemsUnit') }}</span></div>
                  <div class="gem-original-price"><s>100 {{ t('gems.gemsUnit') }}</s></div>
                </div>
                <img class="gem-img" src="@/assets/images/subscribe/multi_gems7.png" alt="" />
              </div>
              <div class="gem-price-bar" :class="{ active: isBelow || selectedGem === 0 }">$2.99</div>
            </div>
            <div class="gem-card" :class="{ selected: !isBelow && selectedGem === 1 }" @click="isBelow ? handleGemClick(1) : selectedGem = 1">
              <div class="gem-content">
                <div class="gem-info-left">
                  <div class="gem-count">x600 <span class="gem-unit">{{ t('gems.gemsUnit') }}</span></div>
                </div>
                <img class="gem-img" src="@/assets/images/subscribe/multi_gems7.png" alt="" />
              </div>
              <div class="gem-price-bar" :class="{ active: isBelow || selectedGem === 1 }">$4.99</div>
            </div>
            <div class="gem-card" :class="{ selected: !isBelow && selectedGem === 2 }" @click="isBelow ? handleGemClick(2) : selectedGem = 2">
              <div class="gem-tag gem-tag-left">
                <span class="gem-tag-text">+1000</span>
                <img class="gem-tag-icon" src="@/assets/images/subscribe/gem3.png" alt="" />
              </div>
              <div class="gem-content">
                <div class="gem-info-left">
                  <div class="gem-count">x2500 <span class="gem-unit">{{ t('gems.gemsUnit') }}</span></div>
                  <div class="gem-original-price"><s>1500 {{ t('gems.gemsUnit') }}</s></div>
                </div>
                <img class="gem-img" src="@/assets/images/subscribe/multi_gems7.png" alt="" />
              </div>
              <div class="gem-price-bar" :class="{ active: isBelow || selectedGem === 2 }">$9.99</div>
            </div>
            <div class="gem-card" :class="{ selected: !isBelow && selectedGem === 3 }" @click="isBelow ? handleGemClick(3) : selectedGem = 3">
              <div class="gem-content">
                <div class="gem-info-left">
                  <div class="gem-count">x4000 <span class="gem-unit">{{ t('gems.gemsUnit') }}</span></div>
                </div>
                <img class="gem-img" src="@/assets/images/subscribe/multi_gems7.png" alt="" />
              </div>
              <div class="gem-price-bar" :class="{ active: isBelow || selectedGem === 3 }">$14.99</div>
            </div>
            <div class="gem-card" :class="{ selected: !isBelow && selectedGem === 4 }" @click="isBelow ? handleGemClick(4) : selectedGem = 4">
              <div class="gem-tag gem-tag-left">
                <span class="gem-tag-text">+5000</span>
                <img class="gem-tag-icon" src="@/assets/images/subscribe/gem3.png" alt="" />
              </div>
              <div class="gem-content">
                <div class="gem-info-left">
                  <div class="gem-count">x13000 <span class="gem-unit">{{ t('gems.gemsUnit') }}</span></div>
                  <div class="gem-original-price"><s>8000 {{ t('gems.gemsUnit') }}</s></div>
                </div>
                <img class="gem-img" src="@/assets/images/subscribe/multi_gems8.png" alt="" />
              </div>
              <div class="gem-price-bar" :class="{ active: isBelow || selectedGem === 4 }">$24.99</div>
            </div>
            <div class="gem-card" :class="{ selected: !isBelow && selectedGem === 5 }" @click="isBelow ? handleGemClick(5) : selectedGem = 5">
              <div class="gem-tag gem-tag-left">
                <span class="gem-tag-text">+8000</span>
                <img class="gem-tag-icon" src="@/assets/images/subscribe/gem3.png" alt="" />
              </div>
              <div class="gem-content">
                <div class="gem-info-left">
                  <div class="gem-count">x23000 <span class="gem-unit">{{ t('gems.gemsUnit') }}</span></div>
                  <div class="gem-original-price"><s>15000 {{ t('gems.gemsUnit') }}</s></div>
                </div>
                <img class="gem-img" src="@/assets/images/subscribe/multi_gems8.png" alt="" />
              </div>
              <div class="gem-price-bar" :class="{ active: isBelow || selectedGem === 5 }">$29.99</div>
            </div>
          </div>
          <div class="gems-info-row">
            <div class="gems-info-tag gems-info-tag-small" v-html="isBelow ? t('store.tradeRule.gemToMessage') : t('store.tradeRule.gemToMessage').replace('=', '<br/>=')"></div>
            <div class="gems-info-tag" v-html="isBelow ? t('store.tradeRule.gemsForPhoto') : t('store.tradeRule.gemsForPhoto').replace('=', '<br/>=')"></div>
            <div class="gems-info-tag" v-html="isBelow ? t('store.tradeRule.createAIVideos') : t('store.tradeRule.createAIVideos').replace(/ /, '<br/>')"></div>
          </div>
          <button class="topup-btn" v-if="!isBelow" @click="handleTopUpClick">{{ t('store.topUpNow') }}</button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import Good from '@/components/Good.vue'
import TopMessage from '@/components/mine/top-message.vue'
import { config } from '@/config/data.ts' //引入订阅数据
import { useSetFontSize } from '@/hook/useSetFontSize'
import { settingStore as useSettingStore } from '@/store/notPresist'
import { getStoreSetting } from '@/utils/api'
import { logEvent } from '@/utils/logger'
import { ga4ViewItemList, ga4BeginCheckout } from '@/utils/ga4.ts'
import { createPayUrl, getCurrentPaymentMethod, openPendingPaymentWindow, navigateToPayment } from '@/utils/paymentRouter.ts'
import { safeBackNavigate } from '@/utils/navigation-back'
import SubscribeSetmealNoticeBoard from '@/views/mine/store/SubscribeSetmealNoticeBoard.vue'
import { useMainStore } from '@/store/main'
import { ElLoading, ElMessage } from 'element-plus'
import { useMediaQuery } from '@vueuse/core'
import { computed, onMounted, onUnmounted, provide, ref } from 'vue'
import { Check, Close } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
provide('HotIcon', Good)

useSetFontSize()
const { t, locale } = useI18n()

const router = useRouter()
const route = useRoute()
const isBelow = useMediaQuery('(max-width: 767px)')
const settingStore = useSettingStore()
const selectedGem = ref(0)
const selectedPlan = ref('yearly')

const planPrices = {
  yearly: '$39.99',
  semi: '$29.99',
  month: '$9.99'
}
const planSetmealMap = {
  yearly: 'YearSetmeal',
  semi: 'SemiannualSetmeal',
  month: 'MonthSetmeal'
}

const mainStore = useMainStore()
const user = mainStore.user

// Responsive layout
const layoutMode = ref('desktop') // 'desktop' | 'tablet' | 'stacked' | 'mobile'

// 断点必须与 <style> 里的 media query 保持一致,否则会出现样式叠加冲突:
//   ≤767px → mobile(@media max-width:767px)
//   768–899px → stacked(.is-stacked 类)
//   900–1023px → tablet(@media 900–1023px)
//   ≥1024px → desktop(@media min-width:1024px)
const updateLayout = () => {
  const width = window.innerWidth
  if (width < 768) {
    layoutMode.value = 'mobile'
  } else if (width < 900) {
    layoutMode.value = 'stacked'
  } else if (width < 1024) {
    layoutMode.value = 'tablet'
  } else {
    layoutMode.value = 'desktop'
  }
}

const isStacked = computed(() => layoutMode.value === 'stacked')

// Split text into keyword and other parts for styling
// Only highlight keyword for English locale
const splitKeywordText = (text) => {
  if (!text) return { keyword: '', other: '' }
  // Only apply keyword highlighting for English
  if (locale.value === 'en') {
    const words = text.split(/\s+/)
    const keyword = words[0] || ''
    const other = words.slice(1).join(' ')
    return { keyword, other }
  }
  // For all other languages, no keyword highlighting
  return { keyword: '', other: text }
}

// Pre-split unlimited messages for template
const unlimitedMessages = computed(() => {
  const text = t('store.power.unlimitedMessages')
  return splitKeywordText(text)
})
const unlimitedInspiration = computed(() => {
  const text = t('store.power.unlimitedInspiration')
  return splitKeywordText(text)
})

const handleEnjoyNowClick = async () => {
  const setmealName = planSetmealMap[selectedPlan.value]
  const setmeal = config.PREMIUM_SETMEAL.list.find((item) => item.name === setmealName)
  if (!setmeal?.interact_data?.setmealId) return

  if (!user?.user_id) {
    ElMessage({ showClose: true, message: t('subscribe.pleaseLoginFirst'), type: 'warning' })
    return
  }

  const Loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  const pendingPaymentWindow = openPendingPaymentWindow()

  try {
    const paymentMethod = getCurrentPaymentMethod()
    logEvent('click_buy_subscription', {
      product: setmeal.interact_data.setmealId,
      payment_method: paymentMethod
    })
    ga4BeginCheckout({
      itemId: setmeal.interact_data.setmealId,
      itemName: setmeal.data.title ?? setmeal.interact_data.setmealId,
      category: 'subscription',
      priceStr: setmeal.data.price ?? '',
      paymentMethod
    })

    const payUrl = await createPayUrl({
      user: user,
      productId: setmeal.interact_data.setmealId,
      scene: 'subscription'
    })

    navigateToPayment(payUrl, pendingPaymentWindow)
  } catch (err) {
    if (pendingPaymentWindow && !pendingPaymentWindow.closed) {
      pendingPaymentWindow.close()
    }
    console.error(err)
    ElMessage({ showClose: true, message: t('subscribe.failedPurchaseSubscription'), type: 'error' })
  } finally {
    Loading.close()
  }
}

const handleGemClick = async (index) => {
  const gemSetmeal = config.GEM_SETMEAL.list[index]
  if (!gemSetmeal?.interact_data?.setmealId) return

  if (!user?.user_id) {
    ElMessage({ showClose: true, message: t('subscribe.pleaseLoginFirst'), type: 'warning' })
    return
  }

  const Loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  const pendingPaymentWindow = openPendingPaymentWindow()

  try {
    const paymentMethod = getCurrentPaymentMethod()
    logEvent('click_buy_gems', {
      product: gemSetmeal.interact_data.setmealId,
      payment_method: paymentMethod
    })
    ga4BeginCheckout({
      itemId: gemSetmeal.interact_data.setmealId,
      itemName: `${gemSetmeal.data.gemCount} Gems`,
      category: 'gems',
      priceStr: gemSetmeal.data.price ?? '',
      paymentMethod
    })

    const payUrl = await createPayUrl({
      user: user,
      productId: gemSetmeal.interact_data.setmealId,
      scene: 'gems'
    })

    logEvent('create_payment_success', {
      scene: 'gems',
      product: gemSetmeal.interact_data.setmealId,
      payment_method: paymentMethod
    })

    navigateToPayment(payUrl, pendingPaymentWindow)
  } catch (err) {
    if (pendingPaymentWindow && !pendingPaymentWindow.closed) {
      pendingPaymentWindow.close()
    }
    console.error('failed to purchase', err)
    logEvent('gems_purchase_error', {
      product: gemSetmeal.interact_data.setmealId,
      payment_method: getCurrentPaymentMethod(),
      error_message: err?.message || 'unknown_error'
    })
    ElMessage({ showClose: true, message: err?.message || t('store.failedPurchase'), type: 'error' })
  } finally {
    Loading.close()
  }
}

const handleTopUpClick = async () => {
  const gemSetmeal = config.GEM_SETMEAL.list[selectedGem.value]
  if (!gemSetmeal?.interact_data?.setmealId) return

  if (!user?.user_id) {
    ElMessage({ showClose: true, message: t('subscribe.pleaseLoginFirst'), type: 'warning' })
    return
  }

  const Loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  const pendingPaymentWindow = openPendingPaymentWindow()

  try {
    const paymentMethod = getCurrentPaymentMethod()
    logEvent('click_buy_gems', {
      product: gemSetmeal.interact_data.setmealId,
      payment_method: paymentMethod
    })
    ga4BeginCheckout({
      itemId: gemSetmeal.interact_data.setmealId,
      itemName: `${gemSetmeal.data.gemCount} Gems`,
      category: 'gems',
      priceStr: gemSetmeal.data.price ?? '',
      paymentMethod
    })

    const payUrl = await createPayUrl({
      user: user,
      productId: gemSetmeal.interact_data.setmealId,
      scene: 'gems'
    })

    logEvent('create_payment_success', {
      scene: 'gems',
      product: gemSetmeal.interact_data.setmealId,
      payment_method: paymentMethod
    })

    navigateToPayment(payUrl, pendingPaymentWindow)
  } catch (err) {
    if (pendingPaymentWindow && !pendingPaymentWindow.closed) {
      pendingPaymentWindow.close()
    }
    console.error('failed to purchase', err)
    logEvent('gems_purchase_error', {
      product: gemSetmeal.interact_data.setmealId,
      payment_method: getCurrentPaymentMethod(),
      error_message: err?.message || 'unknown_error'
    })
    ElMessage({ showClose: true, message: err?.message || t('store.failedPurchase'), type: 'error' })
  } finally {
    Loading.close()
  }
}

onMounted(async() => {
  makeSetmealHasPowerItems()
  await storeSetting()
  logEvent('view_store_page', {
    payment_method: config.PAYMENT_SWITCH.method,
    place: 'store_page'
  })
  ga4ViewItemList('store', 'Store')
  updateLayout()
  window.addEventListener('resize', updateLayout)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateLayout)
})

const goBack = () => {
  safeBackNavigate({
    router,
    route,
    defaultBasePath: 'home'
  })
}
const deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b)

const parsePaymentMethod = (remoteConfig) => {
  const rawMethod = remoteConfig?.PAYMENT_SWITCH?.method
    ?? remoteConfig?.PAYMENT_SWITCH
    ?? remoteConfig?.payment?.method
    ?? remoteConfig?.paymentMethod
    ?? remoteConfig?.payment_method
    ?? remoteConfig?.payMethod

  if (typeof rawMethod !== 'string') {
    return
  }

  const method = rawMethod.trim().toLowerCase()
  if (['crypto', 'web3'].includes(method)) {
    config.PAYMENT_SWITCH.method = 'crypto'
    return
  }

  if (['legacy', 'onlypay', 'default'].includes(method)) {
    config.PAYMENT_SWITCH.method = 'legacy'
  }
}

// 获取购买配置项
const storeSetting = async() => {
  try {
    const res = await getStoreSetting()

    Object.keys(config).forEach((key) => {
      if (res[key]) {
        const newVal = res[key].list ?? res[key]
        const oldVal = config[key].list
        if (!deepEqual(newVal, oldVal)) {
          config[key].list = newVal
        }
      }
    })

    parsePaymentMethod(res)
    makeSetmealHasPowerItems()
    // if (Array.isArray(res.store.subscription) && res.store.subscription.length) {
    //   console.log("订阅套餐数据：", res.store.subscription)
    // }

    // if (
    //   res.store.purchase
    //   && Array.isArray(res.store.purchase)
    //   && res.store.purchase.length) {
    //   const sortedPurchase = res.store.purchase.sort((a, b) => a.bonus - b.bonus)
    //   coinsArr.value = sortedPurchase
    //   console.log("宝石套餐数据：", sortedPurchase)
    // }
  } catch (error) {
    console.error('get store 请求失败:', error)
  }
}
// 由于套餐数据和权益数据是分开的（结构类似数据库中的关联表，目的是降低数据的深度和复杂度）。
// 所以需要将权益数据添加到套餐数据中
const makeSetmealHasPowerItems = () => {
  config.PREMIUM_SETMEAL.list.forEach((setmeal) => {
    if (setmeal.name === 'YearSetmeal' && !setmeal.data.powerList) {
      setmeal.data.powerList = config.PREMIUM_POWER_YEAR.list
    } else if (setmeal.name === 'MonthSetmeal' && !setmeal.data.powerList) {
      setmeal.data.powerList = config.PREMIUM_POWER_MONTH.list
    } else if (setmeal.name === 'SemiannualSetmeal' && !setmeal.data.powerList) {
      setmeal.data.powerList = config.PREMIUM_POWER_SEMIANNUAL.list
    }
  })
}

const handleTaskCenterClick = () => {
  settingStore.showBenefits = true
}
</script>

<style lang="scss" scoped>
  .store-page {
    width: 100%;
    height: 100%;
    overflow-x: hidden;


    header {
      width: 100%;
      height: 70px;
      padding: env(safe-area-inset-top) 0 0;
      display: flex;
      justify-content: space-between;
      // min-width: 900px;

      .logo {
        height: 48px;
        position: fixed;
        top: 0;
        left: 60px;
        z-index: 99;

        display: flex;
        align-items: center;

        .logo-icon {
          width: 40px;
          height: 40px;
        }

        .logo-text {
          width: 80px;
          height: 40px;
        }
      }

      .header-below {
        width: 100%;
        padding: 0 15px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        background-color: #141427;
      }

      .back-btn-wrapper {
        height: 70px;
        z-index: 99;
        display: flex;
        align-items: center;
        justify-content: center;
        position: fixed;
        .back-btn {
          padding: 5px;

          img {
            width: 30px;
            height: 30px;
          }
        }
      }

      .top-menu {
        z-index: 98;
        background-color: #141427;
      }
    }

    main {
      position: relative;
      overflow-x: hidden;

      .store-main-layout {
        width: 100%;
        max-width: 1380px;
        margin: 14px 0 0;
        padding: 0 20px 24px 20px;
        display: flex;
        gap: 12px;

        &.is-stacked {
          flex-direction: column;
          align-items: center;
          padding: 0 20px 24px;

          .left-container {
            width: 100%;
            max-width: 700px;
            flex: none;
          }

          .moreGems {
            width: 100%;
            max-width: 700px;
            flex: none;
          }
        }
      }

      .left-container {
        background-color: #1d1d29;
        border-radius: 16px;
        padding: 20px 20px 28px;
        flex: 55;
        min-width: 0;
      }

      .transColor {
        color: transparent;
        background: linear-gradient(
          65.61deg,
          #ffffff 9.57%,
          #b1c3ff 24.62%,
          #d7c7ed 53.86%,
          #d6ffff 87.13%
        );
        background-clip: text;
        -webkit-background-clip: text;
      }

      .aiChat {
        margin-top: 6px;
        padding: 0 8px 0 0;

        .brand-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          margin-bottom: 4px;

          .brand-crown {
            width: 40px;
            height: 40px;
          }

          .brand-name {
            font-size: 36px;
            font-weight: 700;
            letter-spacing: 2px;
            color: transparent;
            background: linear-gradient(
              65.61deg,
              #ffffff 9.57%,
              #b1c3ff 24.62%,
              #d7c7ed 53.86%,
              #d6ffff 87.13%
            );
            background-clip: text;
            -webkit-background-clip: text;
          }

          .pro {
            width: 76px;
            height: 36px;
            display: flex;
            justify-content: center;
            align-items: center;
            border-radius: 18px;
            color: white;
            font-size: calc(16px + 0.5vw);
            background: linear-gradient(93.06deg, #9d74fe 0.21%, #814fff 98.89%);
          }
        }

        .comparison-intro {
          text-align: center;
          font-size: 16px;
          line-height: 1.4;
          color: #b0b0c0;
          margin-bottom: 12px;
          padding: 0 10px;
        }

        .comparison-table {
          display: flex;
          gap: 12px;
          width: 100%;
          margin-top: 12px;
        }

        .table-column {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
          min-width: 0;
          min-height: 420px;
        }

        .labels-column {
          flex: 1.3;
          justify-content: center;
        }

        .yearly-column {
          flex: 0.55;
          min-height: 420px;
          border: 1px solid #4e4d4c;
          border-radius: 16px;
          padding: 0 8px;
        }

        .semi-column {
          flex: 0.55;
          min-height: 420px;
          border: 1px solid #4e4d4c;
          border-radius: 16px;
          padding: 0 8px;
        }

        .month-column {
          flex: 0.55;
          min-height: 420px;
          border: 1px solid #4e4d4c;
          border-radius: 16px;
          padding: 0 8px;
        }

        .yearly-column.active,
        .semi-column.active,
        .month-column.active {
          background: linear-gradient(to bottom, #f5bdf1, #fefbf2 50%, #fefbf2);
          cursor: pointer;
        }

        .table-cell {
          padding: 12px 10px;
          font-size: calc(11px + 0.35vw);
          display: flex;
          align-items: center;
          justify-content: center;
          white-space: normal;
          word-break: break-word;

          &:nth-child(2) {
            white-space: nowrap;
          }
        }

        .plan-name-cell {
          font-size: clamp(15px, 1.6vw, 26px);
          font-weight: 600;
          padding: 14px 4px;
          white-space: nowrap;
          line-height: 1.15;
          color: #ffffff !important;
          // 兜底：任何语言下都不允许方案名溢出到相邻列
          max-width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          overflow-wrap: break-word;
        }

        .yearly-column .plan-name-cell {
          color: #f12a23 !important;
        }

        .semi-column .plan-name-cell {
          color: #ab57ff !important;
        }

        .month-column .plan-name-cell {
          color: #798df7 !important;
        }

        .label-cell {
          justify-content: flex-start;
          padding-left: 8px;
          color: #9f92c1;
          font-size: calc(12px + 0.35vw);
        }

        .bold-label {
          font-weight: 400;
          color: #9f92c1;
        }

        .white-text {
          color: #ffffff;
          font-weight: 700;
        }


        .yearly-cell {
          color: #9f92c1;
        }

        .semi-cell {
          color: #9f92c1;
        }

        .month-cell {
          color: #9f92c1;
        }

        .highlight-text {
          color: #9f92c1;
        }

        .icon-check {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          min-height: 26px;
          border-radius: 50%;
          background-color: #665096;
          color: #ffffff;
        }

        .icon-cross {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          min-height: 26px;
          border-radius: 50%;
          background-color: #4a4a5e;
          color: #999;
        }

        .table-footer {
          padding: 8px 0 0;
          margin-top: 8px;
          width: 100%;
        }

        .enjoy-btn {
          width: 100%;
          padding: 12px 24px;
          border: none;
          border-radius: 12px;
          background: linear-gradient(to right, #fefbf2, #fefbf2 50%, #f5bdf1);
          color: #000000;
          font-size: 26px;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;

          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(212, 69, 106, 0.4);
          }
        }
      }

      .moreGems {
        margin-top: 6px;
        background-color: #1d1d29;
        border-radius: 16px;
        padding: 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        flex: 40;

        .gems-title {
          font-size: 34px;
          font-weight: 700;
          color: transparent;
          background: linear-gradient(
            65.61deg,
            #ffffff 9.57%,
            #b1c3ff 24.62%,
            #d7c7ed 53.86%,
            #d6ffff 87.13%
          );
          background-clip: text;
          -webkit-background-clip: text;
          margin-bottom: 4px;
          text-align: center;
        }

        .gems-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          grid-template-rows: repeat(3, 1fr);
          gap: 12px;
          width: 96%;
        }

        .gem-card {
          position: relative;
          background-color: #1d1d29;
          border-radius: 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
          transition: transform 0.2s;
          border: 2px solid #333333;
          min-width: 0;
          min-height: 120px;

          &:hover {
            transform: translateY(-2px);
          }

          &.selected {
            background: linear-gradient(to right, #fffaee, #fffaee 50%, #48e1f9);
            border: none;
            padding: 2px;

            .gem-tag {
              top: -16px;
              left: -6px;
            }

            .gem-content {
              background-color: #1d1d29;
              border-radius: 8px 8px 0 0;
            }

            .gem-price-bar {
              background-color: #333333;
              border-radius: 0 0 8px 8px;
            }
          }

          .gem-tag {
            position: absolute;
            top: -18px;
            left: -8px;
            background: url('@/assets/images/subscribe/gem-bonus-tag.png') no-repeat center / contain;
            color: #333333;
            font-size: 16px;
            font-weight: 700;
            padding: 20px 28px 20px 22px;
            z-index: 1;
            display: flex;
            align-items: center;
            gap: 4px;

            .gem-tag-text {
              line-height: 1;
            }

            .gem-tag-icon {
              width: 20px;
              height: 20px;
              object-fit: contain;
            }
          }

          .gem-content {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 34px;
            padding: 12px 8px;
            width: 100%;
            min-width: 0;
          }

          .gem-info-left {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            padding-top: 8px;
            min-width: 0;
            flex-shrink: 1;
          }

          .gem-count {
            font-size: clamp(14px, 1.3vw, 18px);
            font-weight: 800;
            color: #ffffff;

            .gem-unit {
              font-weight: 300;
            }
          }

          .gem-original-price {
            font-size: 12px;
            color: #999999;
          }

          .gem-img {
            width: clamp(48px, 5vw, 88px);
            height: clamp(48px, 5vw, 88px);
            object-fit: contain;
            flex-shrink: 0;
          }

          .gem-price-bar {
            width: 100%;
            background-color: #333333;
            padding: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 22px;
            font-weight: 700;
            line-height: 1;
            color: #ffffff;
            transition: background-color 0.2s;
            border-radius: 8px;
            margin-top: auto;

            &.active {
              background: linear-gradient(to right, #fffaee, #fffaee 50%, #48e1f9);
              color: #000000;
            }
          }
        }

        .gems-info-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 10px;
          width: 96%;
        }

        .gems-info-tag {
          background-color: #141423;
          border-radius: 8px;
          padding: 6px 10px;
          color: #b0b0c0;
          font-size: 14px;
          text-align: center;
          white-space: normal;
          word-break: break-word;
          flex: 1;
        }

        .gems-info-tag-small {
          flex: 0.6;
        }

        .topup-btn {
          width: 96%;
          padding: 12px 24px;
          border: none;
          border-radius: 12px;
          background: linear-gradient(to right, #fffaee, #fffaee 50%, #48e1f9);
          color: #000000;
          font-size: 26px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 10px;
          margin-bottom: 8px;
          transition: transform 0.2s, box-shadow 0.2s;

          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(77, 159, 255, 0.4);
          }
        }
      }

      .go-back-btn {
        position: absolute;
        top: 10px;
        right: 100px;
      }

      @media (min-width: 1024px) {
        .store-main-layout {
          display: flex;
          gap: 16px;
          align-items: stretch;
          max-width: 100%;
          margin-top: 12px;
        }

        .left-container {
          width: 60%;
          flex-shrink: 0;
          margin-top: 4px;
          align-self: flex-start;
        }

        .aiChat,
        .moreGems {
          height: 100%;
          display: flex;
          flex-direction: column;
          margin-top: 0;
        }

        .moreGems {
          width: 40%;
          flex-shrink: 0;

          .gems-grid .gem-card:nth-child(1) .gem-tag,
          .gems-grid .gem-card:nth-child(3) .gem-tag {
            top: -20px;
          }

          .gems-grid .gem-card:nth-child(5) .gem-tag,
          .gems-grid .gem-card:nth-child(6) .gem-tag {
            top: -20px;
            left: -10px;
          }

          // 选中时 border→padding 会让绝对定位的 tag 参照盒左移/上移 2px，
          // 用更高优先级把 left/top 各补回 2px，避免 tag 在选中时发生偏移
          .gems-grid .gem-card.selected:nth-child(1) .gem-tag,
          .gems-grid .gem-card.selected:nth-child(3) .gem-tag {
            top: -18px;
            left: -6px;
          }

          .gems-grid .gem-card.selected:nth-child(5) .gem-tag,
          .gems-grid .gem-card.selected:nth-child(6) .gem-tag {
            top: -18px;
            left: -8px;
          }
        }
      }

      @media (min-width: 900px) and (max-width: 1023px) {
        .store-main-layout {
          max-width: 100%;
          margin-top: 8px;
          padding: 0 10px 24px;
          gap: 12px;
          align-items: stretch;
        }

        .left-container {
          flex: 55;
          margin-top: 4px;
        }

        .moreGems {
          flex: 45;
        }
      }

      @media (max-width: 767px) {
        .store-main-layout {
          margin-top: 0;
          padding: 0 0 24px;
          flex-direction: column;
          overflow: hidden;
        }

        .left-container {
          flex: none;
          width: 100%;
          padding: 16px;
          box-sizing: border-box;
          overflow: hidden;
        }

        .moreGems {
          flex: none;
          width: 100%;
          margin-top: 12px;
          padding: 16px;
          box-sizing: border-box;
          overflow: hidden;
        }

        .top-menu {
          display: none;
        }

        .aiChat {
          .brand-header {
            .brand-crown {
              width: 36px;
              height: 36px;
            }

            .brand-name {
              font-size: 32px;
              word-break: break-word;
            }

            .pro {
              width: 60px;
              height: 30px;
              font-size: 14px;
            }
          }

          .comparison-intro {
            font-size: 14px;
            padding: 0 6px;
            word-break: break-word;
          }
        }

        .aiChat {
          padding: 0;
          overflow: hidden;

          .comparison-table {
            gap: 8px;
            font-size: 12px;
            overflow: hidden;
          }

          .table-header {
            padding: 12px 8px;

            .plan-name {
              font-size: 14px;
              word-break: break-word;
            }

            .plan-price {
              font-size: 16px;
            }
          }

          .table-column {
            min-height: auto;
            flex: 1;
          }

          .labels-column {
            flex: 1.8;
          }

          .table-cell {
            padding: 8px 4px;
            font-size: 10px;
            word-break: break-word;
            overflow-wrap: break-word;
            white-space: normal;
            min-height: 36px;
            box-sizing: border-box;
          }

          .label-cell {
            padding-left: 6px;
            word-break: break-word;
            text-align: left;
            display: block;
            min-height: 32px;
          }

          .enjoy-btn {
            font-size: 16px;
            padding: 14px 24px;
          }

          .plan-name-cell {
            font-size: 10px;
            padding: 8px 4px;
          }

          .yearly-column,
          .semi-column,
          .month-column {
            padding: 0 4px;
            border-radius: 12px;

            .table-cell:nth-child(2) {
              font-size: 10px;
              line-height: 1.3;
              word-break: break-all;
              overflow-wrap: break-word;
            }

          }

          .lang-fr .yearly-column,
          .lang-fr .semi-column,
          .lang-fr .month-column {
            .table-cell:nth-child(n+6) {
              min-height: 48px;
            }
          }

          .lang-es .yearly-column,
          .lang-es .semi-column,
          .lang-es .month-column,
          .lang-pt .yearly-column,
          .lang-pt .semi-column,
          .lang-pt .month-column {
            .table-cell {
              min-height: 44px;
            }
          }

          .lang-ru .yearly-column,
          .lang-ru .semi-column,
          .lang-ru .month-column {
            .table-cell:nth-child(n+6) {
              min-height: 48px;
            }
          }

          .icon-check,
          .icon-cross {
            width: 22px;
            height: 22px;
            min-height: 22px;
          }
        }

        .moreGems {
          .gems-title {
            font-size: 32px;
            word-break: break-word;
            line-height: 1.1;
            margin-bottom: 12px;
          }

          .gems-grid {
            gap: 10px;

            .gem-card:nth-child(1) .gem-tag,
            .gem-card:nth-child(3) .gem-tag {
              top: -10px;
            }
            .gem-card:nth-child(5) .gem-tag,
            .gem-card:nth-child(6) .gem-tag {
              top: -10px;
              left: -11px;
            }
          }

          .gem-card {
            min-height: 100px;
            border: 2px solid #a8b8f0;
            padding: 0;

            &.selected .gem-tag {
              top: -10px;
              left: -8px;
            }

            .gem-content {
              padding: 8px 8px 8px 16px;
              gap: 2px;
              background-color: #1d1d29;
              border-radius: 8px 8px 0 0;
            }

            .gem-info-left {
              padding-top: 14px;
              padding-left: 0;
            }

            .gem-tag {
              padding: 10px 14px 10px 12px;
              font-size: 12px;
              top: -12px;
              left: -6px;

              &.gem-tag-left {
                left: -10px;
              }

              .gem-tag-icon {
                width: 14px;
                height: 14px;
              }
            }

            .gem-count {
              font-size: 12px;
              white-space: nowrap;
            }

            .gem-original-price {
              font-size: 10px;
              margin-left: 0;
              white-space: nowrap;
            }

            .gem-unit {
              font-size: 10px;
            }

            .gem-img {
              width: 52px;
              height: 52px;
              margin-left: 0;
              margin-top: 6px;
            }

            .gem-price-bar,
            &.selected .gem-price-bar,
            .gem-price-bar.active {
              font-size: 14px !important;
              line-height: 1 !important;
              padding: 8px !important;
              border-radius: 0 0 6px 6px !important;
              background: linear-gradient(to right, #fffaee, #fffaee 50%, #48e1f9) !important;
              color: #000000 !important;
            }
          }

          .gems-info-row {
            gap: 8px;
            flex-wrap: wrap;
          }

          .gems-info-tag {
            font-size: 11px;
            padding: 6px 8px;
            word-break: break-word;
            overflow-wrap: break-word;
            flex: 1;
            min-height: 56px;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .gems-info-tag-small {
            flex: 1;
          }

        }
      }
    }

    // Russian locale: reduce font sizes and allow wrapping
    .lang-ru .plan-name-cell {
      font-size: clamp(12px, 1.3vw, 20px) !important;
      white-space: normal !important;
      word-break: break-word !important;
      overflow-wrap: break-word !important;
    }

    // 俄语 / 法语方案名较长：允许换行并缩小字号，避免溢出到相邻列
    .lang-ru .yearly-column .plan-name-cell,
    .lang-ru .semi-column .plan-name-cell,
    .lang-ru .month-column .plan-name-cell,
    .lang-fr .yearly-column .plan-name-cell,
    .lang-fr .semi-column .plan-name-cell,
    .lang-fr .month-column .plan-name-cell {
      font-size: clamp(11px, 1.15vw, 18px) !important;
      white-space: normal !important;
      word-break: break-word !important;
      overflow-wrap: break-word !important;
      line-height: 1.2 !important;
    }

    .lang-ru .yearly-column .table-cell,
    .lang-ru .semi-column .table-cell,
    .lang-ru .month-column .table-cell {
      white-space: normal !important;
      word-break: break-word !important;
      overflow-wrap: break-word !important;
    }

    // Russian: allow price cells to wrap
    .lang-ru .yearly-column .table-cell:nth-child(2),
    .lang-ru .semi-column .table-cell:nth-child(2),
    .lang-ru .month-column .table-cell:nth-child(2) {
      white-space: normal !important;
      word-break: break-word !important;
      overflow-wrap: break-word !important;
    }

    .lang-ru .table-cell {
      font-size: calc(9px + 0.28vw) !important;
      white-space: normal !important;
      word-break: break-word !important;
      overflow-wrap: break-word !important;
    }

    .lang-ru .label-cell {
      font-size: calc(10px + 0.28vw) !important;
      white-space: normal !important;
      word-break: break-word !important;
      overflow-wrap: break-word !important;
    }

    // French locale: allow price cells to wrap
    .lang-fr .table-cell {
      white-space: normal !important;
      word-break: break-word !important;
      overflow-wrap: break-word !important;
    }

    // Italian locale: allow price cells to wrap
    .lang-it .table-cell {
      white-space: normal !important;
      word-break: break-word !important;
      overflow-wrap: break-word !important;
    }

    // Italian: allow plan columns to wrap
    .lang-it .yearly-column .table-cell,
    .lang-it .semi-column .table-cell,
    .lang-it .month-column .table-cell {
      white-space: normal !important;
      word-break: break-word !important;
      overflow-wrap: break-word !important;
    }

    // Italian: allow price cells in plan columns to wrap
    .lang-it .yearly-column .table-cell:nth-child(2),
    .lang-it .semi-column .table-cell:nth-child(2),
    .lang-it .month-column .table-cell:nth-child(2) {
      white-space: normal !important;
      word-break: break-word !important;
      overflow-wrap: break-word !important;
    }
  }

  /**
   * 多语言统一兜底：所有语言下表格文本一律允许换行，杜绝任何语言出现文本溢出列宽。
   *
   * 权重说明（别被「放在最后」误导）：本块刻意写在 .store-page 之外，编译后是
   *   .comparison-table .table-column .plan-name-cell      → 3 个类
   * 而各语言特化规则嵌在 .store-page 内，编译后是
   *   .store-page .lang-ru .yearly-column .plan-name-cell  → 4 个类
   * 两边都带 !important，因此特化规则权重更高、始终生效（例如俄语/法语的
   * clamp(11px, 1.15vw, 18px)），本块只负责通用兜底，不覆盖特化字号。
   * 若把本块移进 .store-page，权重会反超，特化字号就会失效。
   */
  .comparison-table {
    .table-column .table-cell,
    .table-column .plan-name-cell,
    .labels-column .label-cell {
      white-space: normal !important;
      word-break: break-word !important;
      overflow-wrap: break-word !important;
      min-width: 0 !important;
      hyphens: auto;
    }

    // 方案名（Yearly / Semestriel / Ежегодно 等）字号自适应，长文案自动换行
    .table-column .plan-name-cell {
      font-size: clamp(12px, 1.25vw, 20px) !important;
      line-height: 1.25 !important;
      padding-left: 2px !important;
      padding-right: 2px !important;
    }

    // 价格单元格（如 $0.77/Hebdomadaire）同样允许换行
    .table-column .table-cell:nth-child(2) {
      white-space: normal !important;
      word-break: break-word !important;
      overflow-wrap: break-word !important;
    }
  }
</style>

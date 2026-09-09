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
          <div class="comparison-table" :class="{ 'lang-fr': locale === 'fr', 'lang-de': locale === 'de', 'lang-es': locale === 'es', 'lang-pt': locale === 'pt-BR', 'lang-ru': locale === 'ru', 'lang-it': locale === 'it' }">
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
              <div class="table-cell yearly-cell">300</div>
              <div class="table-cell yearly-cell gems-per-day-cell" v-html="t('store.power.yearlyGemsInfo')"></div>
              <div class="table-cell yearly-cell">20</div>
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
              <div class="table-cell semi-cell gems-per-day-cell" v-html="t('store.power.semiGemsInfo')"></div>
              <div class="table-cell semi-cell">5</div>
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
              <div class="table-cell month-cell gems-per-day-cell" v-html="t('store.power.monthlyGemsInfo')"></div>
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
            <WelcomeGiftCard
              v-if="welcomeGiftOffer"
              :product-label="t('newUserOffers.welcomeGift')"
              :price-label="welcomeGiftOffer.priceLabel"
              :gems-amount="welcomeGiftOffer.gemsAmount"
              :gems-unit="t('gems.gemsUnit')"
              :original-gems-amount="welcomeGiftOffer.originalGemsAmount"
              :action-label="t('newUserOffers.claimGift')"
              @select="handleWelcomeGiftClick"
            />
            <div v-else class="gem-card" :class="{ selected: !isBelow && selectedGem === 0 }" @click="handleGemClick(0)">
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
            <div class="gem-card" :class="{ selected: !isBelow && selectedGem === 1 }" @click="handleGemClick(1)">
              <div class="gem-content">
                <div class="gem-info-left">
                  <div class="gem-count">x600 <span class="gem-unit">{{ t('gems.gemsUnit') }}</span></div>
                </div>
                <img class="gem-img" src="@/assets/images/subscribe/multi_gems7.png" alt="" />
              </div>
              <div class="gem-price-bar" :class="{ active: isBelow || selectedGem === 1 }">$4.99</div>
            </div>
            <div class="gem-card" :class="{ selected: !isBelow && selectedGem === 2 }" @click="handleGemClick(2)">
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
            <div class="gem-card" :class="{ selected: !isBelow && selectedGem === 3 }" @click="handleGemClick(3)">
              <div class="gem-content">
                <div class="gem-info-left">
                  <div class="gem-count">x4000 <span class="gem-unit">{{ t('gems.gemsUnit') }}</span></div>
                </div>
                <img class="gem-img" src="@/assets/images/subscribe/multi_gems7.png" alt="" />
              </div>
              <div class="gem-price-bar" :class="{ active: isBelow || selectedGem === 3 }">$14.99</div>
            </div>
            <div class="gem-card" :class="{ selected: !isBelow && selectedGem === 4 }" @click="handleGemClick(4)">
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
            <div class="gem-card" :class="{ selected: !isBelow && selectedGem === 5 }" @click="handleGemClick(5)">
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
import { getNewUserEntitlements, getStoreSetting } from '@/utils/api'
import { logEvent } from '@/utils/logger'
import { ga4BeginCheckout, ga4DiscardPendingPurchase, ga4ViewItemList } from '@/utils/ga4.ts'
import { createPayUrl, getCurrentPaymentMethod, openPendingPaymentWindow, navigateToPayment } from '@/utils/paymentRouter.ts'
import {
  NEW_USER_PAYMENT_CALLBACK_KEY,
  clearPendingNewUserPayment,
  createPendingNewUserPayment,
  readNewUserOfferPurchase,
  readNewUserPaymentCallback,
  readPendingNewUserPayment,
  savePendingNewUserPayment,
  setPendingPaymentTarget
} from '@/utils/newUserPaymentContext.mjs'
import { safeBackNavigate } from '@/utils/navigation-back'
import SubscribeSetmealNoticeBoard from '@/views/mine/store/SubscribeSetmealNoticeBoard.vue'
import WelcomeGiftCard from '@/views/NewUserOffers/components/WelcomeGiftCard.vue'
import { resolveWelcomeGiftOffer } from '@/views/mine/store/welcomeGiftOffer.mjs'
import { useMainStore } from '@/store/main'
import { ElLoading, ElMessage } from 'element-plus'
import { useMediaQuery } from '@vueuse/core'
import { computed, onActivated, onMounted, onUnmounted, provide, ref, watch } from 'vue'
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
// mainStore.user 会在登录和支付回跳后被整体替换，必须保留 computed 才能跟随账号变化。
const user = computed(() => mainStore.user)
const welcomeGiftOffer = ref(null)
// 序号用于丢弃慢请求；其余标记负责 KeepAlive 首次激活和支付窗口生命周期。
let storeRequestSequence = 0
let hasHandledInitialActivation = false
let isMounted = false
let isWelcomeGiftPaymentPending = false
let paymentWindowCloseTimer = null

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

  if (!user.value?.user_id) {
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
      user: user.value,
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
  selectedGem.value = index
  const gemSetmeal = config.GEM_SETMEAL.list[index]
  if (!gemSetmeal?.interact_data?.setmealId) return

  if (!user.value?.user_id) {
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
      user: user.value,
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

// Welcome Gift 使用远程配置（本地兜底）的 sum1 SKU 和独立回调上下文，不能复用普通 item1 点击入口。
const handleWelcomeGiftClick = async() => {
  if (isWelcomeGiftPaymentPending) return

  const offer = welcomeGiftOffer.value
  const currentUser = user.value
  if (!offer?.productId) return

  if (!currentUser?.user_id) {
    ElMessage({ showClose: true, message: t('subscribe.pleaseLoginFirst'), type: 'warning' })
    return
  }

  isWelcomeGiftPaymentPending = true
  let pendingPayment = null
  let pendingPaymentWindow = null
  let didNavigateToPayment = false

  const Loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    const paymentMethod = getCurrentPaymentMethod()
    const attemptId = globalThis.crypto?.randomUUID?.()
      ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

    pendingPayment = createPendingNewUserPayment({
      attemptId,
      userId: currentUser.user_id,
      productId: offer.productId,
      offerId: 'sum1',
      source: 'store',
      paymentMethod
    })
    // 必须先写入再打开窗口，新的支付页才能继承本次 sessionStorage 快照。
    savePendingNewUserPayment(sessionStorage, pendingPayment)

    logEvent('click_buy_gems', {
      product: offer.productId,
      offer_id: 'sum1',
      payment_method: paymentMethod
    })
    ga4BeginCheckout({
      itemId: offer.productId,
      itemName: t('newUserOffers.welcomeGift'),
      category: 'gems',
      priceStr: offer.priceLabel,
      paymentMethod
    })

    pendingPaymentWindow = openPendingPaymentWindow(pendingPayment.windowName)
    if (!pendingPaymentWindow) {
      // 弹窗被拦截时改为当前页支付，并给当前窗口写入同一名字供回跳校验。
      pendingPayment = setPendingPaymentTarget(pendingPayment, 'same-window')
      window.name = pendingPayment.windowName
      savePendingNewUserPayment(sessionStorage, pendingPayment)
    }

    const payUrl = await createPayUrl({
      user: currentUser,
      productId: offer.productId,
      scene: 'gems'
    })

    // 这里只代表订单和支付 URL 创建成功；购买成功必须等待 /home 回调校验。
    logEvent('create_payment_success', {
      scene: 'gems',
      product: offer.productId,
      offer_id: 'sum1',
      payment_method: paymentMethod
    })

    navigateToPayment(payUrl, pendingPaymentWindow)
    didNavigateToPayment = true

    if (pendingPaymentWindow) {
      // 支付页被手动关闭时原窗口收不到回调，轮询 closed 用于解除重复点击锁并清理 GA4 pending。
      paymentWindowCloseTimer = window.setInterval(() => {
        if (!pendingPaymentWindow.closed) return

        window.clearInterval(paymentWindowCloseTimer)
        paymentWindowCloseTimer = null
        const activePending = readPendingNewUserPayment(sessionStorage)
        if (activePending?.attemptId === pendingPayment.attemptId) {
          clearPendingNewUserPayment(sessionStorage)
          ga4DiscardPendingPurchase()
          isWelcomeGiftPaymentPending = false
        }
      }, 500)
    }
  } catch (err) {
    // 创建订单或跳转失败时同步清理两套 pending，避免下次普通回调误消费旧数据。
    clearPendingNewUserPayment(sessionStorage)
    ga4DiscardPendingPurchase()
    if (pendingPaymentWindow && !pendingPaymentWindow.closed) {
      pendingPaymentWindow.close()
    }
    console.error('failed to purchase welcome gift', err)
    logEvent('gems_purchase_error', {
      product: offer.productId,
      offer_id: 'sum1',
      payment_method: getCurrentPaymentMethod(),
      error_message: err?.message || 'unknown_error'
    })
    ElMessage({ showClose: true, message: err?.message || t('store.failedPurchase'), type: 'error' })
  } finally {
    if (!didNavigateToPayment) {
      isWelcomeGiftPaymentPending = false
    }
    Loading.close()
  }
}

// 支付回调通常发生在子窗口；通过同源 storage 事件让仍停留在商店的窗口刷新资格。
const handleNewUserPaymentStorage = (event) => {
  if (event.key !== NEW_USER_PAYMENT_CALLBACK_KEY) return

  const callback = readNewUserPaymentCallback(event.newValue)
  const pending = readPendingNewUserPayment(sessionStorage)
  if (!callback?.attemptId || callback.attemptId !== pending?.attemptId) return

  clearPendingNewUserPayment(sessionStorage)
  ga4DiscardPendingPurchase()
  isWelcomeGiftPaymentPending = false
  if (paymentWindowCloseTimer) {
    window.clearInterval(paymentWindowCloseTimer)
    paymentWindowCloseTimer = null
  }
  if (callback.valid && callback.outcome === 'success') {
    welcomeGiftOffer.value = null
  }
  void storeSetting()
}

onMounted(async() => {
  isMounted = true
  makeSetmealHasPowerItems()
  await storeSetting()
  logEvent('view_store_page', {
    payment_method: config.PAYMENT_SWITCH.method,
    place: 'store_page'
  })
  ga4ViewItemList('store', 'Store')
  updateLayout()
  window.addEventListener('resize', updateLayout)
  window.addEventListener('storage', handleNewUserPaymentStorage)
})

onActivated(() => {
  // KeepAlive 组件首次挂载也会触发 activated，首次由 onMounted 统一加载。
  if (!hasHandledInitialActivation) {
    hasHandledInitialActivation = true
    return
  }

  void storeSetting()
})

watch(() => user.value?.user_id, (currentUserId, previousUserId) => {
  // 换号后必须重新请求该账号的配置和资格，旧账号的 Welcome Gift 不能继续显示。
  if (!isMounted || currentUserId === previousUserId) return
  void storeSetting()
})

onUnmounted(() => {
  // 组件真正销毁时使在途请求失效，并释放支付轮询和全局事件监听。
  isMounted = false
  storeRequestSequence += 1
  if (paymentWindowCloseTimer) {
    window.clearInterval(paymentWindowCloseTimer)
    paymentWindowCloseTimer = null
  }
  window.removeEventListener('resize', updateLayout)
  window.removeEventListener('storage', handleNewUserPaymentStorage)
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

const getCurrentStoreUserId = () => {
  // 初始化期间 Pinia 可能尚未注入用户，才回退到 Web 工程约定的 currentUserId。
  const activeUserId = String(user.value?.user_id ?? '').trim()
  if (activeUserId) return activeUserId
  return String(localStorage.getItem('currentUserId') ?? '').trim()
}

const getNewUserPurchaseConfigs = (remoteConfig) => {
  // 兼容后端直接返回数组和沿用通用 remote-config { list } 包装的两种形态。
  const rawConfigs = remoteConfig?.new_user_purchase_config
  if (Array.isArray(rawConfigs)) return rawConfigs
  return Array.isArray(rawConfigs?.list) ? rawConfigs.list : []
}

const applyStoreSetting = (remoteConfig) => {
  if (!remoteConfig || typeof remoteConfig !== 'object') return

  Object.keys(config).forEach((key) => {
    if (remoteConfig[key]) {
      const newVal = remoteConfig[key].list ?? remoteConfig[key]
      const oldVal = config[key].list
      if (!deepEqual(newVal, oldVal)) {
        config[key].list = newVal
      }
    }
  })

  parsePaymentMethod(remoteConfig)
  makeSetmealHasPowerItems()
}

// 配置和资格必须属于同一账号；任一请求失败都保留普通 item1。
const storeSetting = async() => {
  const requestSequence = ++storeRequestSequence
  const requestedUserId = getCurrentStoreUserId()
  welcomeGiftOffer.value = null

  const remoteConfigRequest = getStoreSetting()
  const entitlementsRequest = requestedUserId
    ? getNewUserEntitlements({ userId: requestedUserId })
    : Promise.resolve(null)

  const [remoteConfigResult, entitlementsResult] = await Promise.allSettled([
    remoteConfigRequest,
    entitlementsRequest
  ])

  // 请求期间如果换号或又触发了新刷新，旧结果不得覆盖当前账号。
  if (
    requestSequence !== storeRequestSequence
    || getCurrentStoreUserId() !== requestedUserId
  ) return

  if (remoteConfigResult.status === 'fulfilled') {
    applyStoreSetting(remoteConfigResult.value)
  } else {
    console.error('get store 请求失败:', remoteConfigResult.reason)
  }

  if (entitlementsResult.status === 'rejected') {
    console.warn('[NewUserOffers] 获取购买资格失败:', entitlementsResult.reason)
  }

  const activeUserId = String(user.value?.user_id ?? '').trim()
  if (
    !requestedUserId
    || activeUserId !== requestedUserId
    || entitlementsResult.status !== 'fulfilled'
  ) return

  try {
    // 成功回调后的本地记录仅用于等待后端资格同步期间隐藏卡片，并按账号隔离。
    if (readNewUserOfferPurchase(localStorage, requestedUserId, 'sum1')) return
  } catch {
    // localStorage 不可用时仍以远端资格为准。
  }

  // 首购卡先由后端资格决定；商品数据与存量宝石档一致，远程配置优先、本地写死兜底，
  // 远程请求失败时传 null 让 resolver 直接使用本地兜底。
  welcomeGiftOffer.value = resolveWelcomeGiftOffer(
    getNewUserPurchaseConfigs(
      remoteConfigResult.status === 'fulfilled' ? remoteConfigResult.value : null
    ),
    entitlementsResult.value,
    config.GEM_SETMEAL.list[0]?.data?.gemCount
  )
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
          flex: 1.5;
          justify-content: center;
        }

        .yearly-column {
          flex: 0.45;
          min-height: 420px;
          border: 1px solid #4e4d4c;
          border-radius: 16px;
          padding: 0 8px;
        }

        .semi-column {
          flex: 0.45;
          min-height: 420px;
          border: 1px solid #4e4d4c;
          border-radius: 16px;
          padding: 0 8px;
        }

        .month-column {
          flex: 0.45;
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

        .gems-per-day-cell {
          text-align: center;
          line-height: 1.3;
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
          gap: 28px;
          width: 96%;
          flex: 1;
          align-content: center;
        }

        .gem-card {
          position: relative;
          background: linear-gradient(to right, #fffaee, #fffaee 50%, #48e1f9);
          border-radius: 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
          transition: transform 0.2s;
          border: none;
          padding: 2px;
          min-width: 0;
          min-height: 168px;

          &:hover {
            transform: translateY(-2px);
          }

          &.selected {
            .gem-tag {
              top: -16px;
              left: -6px;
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
            background-color: #1d1d29;
            border-radius: 8px 8px 0 0;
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
            font-size: clamp(16px, 1.5vw, 20px);
            font-weight: 800;
            color: #ffffff;

            .gem-unit {
              font-weight: 300;
            }
          }

          .gem-original-price {
            font-size: 14px;
            color: #999999;
          }

          .gem-img {
            width: clamp(56px, 6vw, 100px);
            height: clamp(56px, 6vw, 100px);
            object-fit: contain;
            flex-shrink: 0;
          }

          .gem-price-bar {
            width: 100%;
            background: linear-gradient(to right, #fffaee, #fffaee 50%, #48e1f9);
            padding: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            font-weight: 700;
            line-height: 1;
            color: #000000;
            transition: background-color 0.2s;
            border-radius: 0 0 8px 8px;
            margin-top: auto;
          }
        }

        .gems-info-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 16px;
          margin-bottom: 16px;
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

          // 增加俄文后三行的间距
          .lang-ru .table-column .table-cell:nth-last-child(-n+3) {
            margin-top: 16px;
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

          // gems-per-day-cell on mobile
          .gems-per-day-cell {
            line-height: 1.3;
            font-size: 7px;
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
            gap: 12px;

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

    .lang-ru .yearly-column .plan-name-cell,
    .lang-ru .semi-column .plan-name-cell,
    .lang-ru .month-column .plan-name-cell {
      font-size: clamp(14px, 1.5vw, 24px) !important;
      white-space: nowrap !important;
    }

    .lang-ru .yearly-column .table-cell,
    .lang-ru .semi-column .table-cell,
    .lang-ru .month-column .table-cell {
      white-space: nowrap !important;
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

    // Italian: keep yearly/semi/monthly columns nowrap
    .lang-it .yearly-column .table-cell,
    .lang-it .semi-column .table-cell,
    .lang-it .month-column .table-cell {
      white-space: nowrap !important;
    }

    // Italian: allow price cells in plan columns to wrap
    .lang-it .yearly-column .table-cell:nth-child(2),
    .lang-it .semi-column .table-cell:nth-child(2),
    .lang-it .month-column .table-cell:nth-child(2) {
      white-space: normal !important;
      word-break: break-word !important;
      overflow-wrap: break-word !important;
    }

    // gems-per-day-cell: v-html with <br> handles line breaks natively

    // French, German & Portuguese: smaller gems-per-day text
    .lang-fr .gems-per-day-cell,
    .lang-de .gems-per-day-cell,
    .lang-pt .gems-per-day-cell,
    .lang-es .gems-per-day-cell {
      font-size: calc(9px + 0.25vw) !important;
    }
  }
</style>

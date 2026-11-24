import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ElLoading, ElMessage } from 'element-plus'
import i18n from '@/i18n'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { getNewUserEntitlements, getStoreSetting } from '@/utils/api'
import { ga4BeginCheckout, ga4DiscardPendingPurchase } from '@/utils/ga4'
import { logEvent } from '@/utils/logger'
import { refreshNewUserOfferBenefits } from '@/views/NewUserOffers/newUserOfferBenefits'
import gemIcon from '@/assets/images/new-user-offers/checkin_popup_gems.png'
import inspirationIcon from '@/assets/images/new-user-offers/inspiration_pro.png'
import messageIcon from '@/assets/images/new-user-offers/message_pro.png'
import {
  createPayUrl,
  getCurrentPaymentMethod,
  navigateToPayment,
  openPendingPaymentWindow
} from '@/utils/paymentRouter'
import {
  NEW_USER_OFFER_CLOSED_KEY,
  NEW_USER_OFFER_PURCHASES_KEY,
  buildNewUserOfferSnapshot,
  findNewUserOfferConfig,
  getHighFrequencyMessageThreshold,
  incrementTodayMessageCount,
  markNewUserOfferClosed,
  persistNewUserOfferPurchase,
  readOfferConfigField,
  resolveNewUserOffer
} from '@/utils/newUserOfferState.mjs'
import {
  OFFER_PAYMENT_CALLBACK_KEY,
  clearPendingOfferPayment,
  createPendingOfferPayment,
  readOfferPaymentCallback,
  readPendingOfferPayment,
  savePendingOfferPayment,
  setPendingOfferPaymentTarget
} from '@/utils/newUserOfferPayment.mjs'

type OfferId = 'sum2' | 'sum3'

interface PresentOfferOptions {
  source: string
}

const activeOfferId = ref<OfferId | null>(null)
const activeOfferConfig = ref<Record<string, unknown> | null>(null)
const activeOfferUserId = ref('')
const activeOfferSource = ref('')
const purchasing = ref(false)

// 阶段 3C：Gem Pass 到账反馈
const gemRewardVisible = ref(false)
const gemRewardData = ref<{ instantGems: number; dailyGems: number; days: number } | null>(null)

let presentationSequence = 0
let highFrequencyCancellationSequence = 0
let paymentWindowCloseTimer: number | null = null
const highFrequencyThresholdByUser = new Map<string, number>()
const activeHighFrequencyUserIds = new Set<string>()

const asText = (value: unknown, fallback = '') => {
  const normalized = String(value ?? '').trim()
  return normalized || fallback
}

const asInteger = (value: unknown, fallback: number) => {
  const normalized = typeof value === 'string' ? value.trim() : value
  const parsed = Number(normalized)
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback
}

const getCurrentUserId = () => {
  const mainStore = useMainStore()
  return asText(mainStore.user?.user_id || localStorage.getItem('currentUserId'))
}

const getPurchaseConfigs = (remoteConfig: unknown) => {
  if (!remoteConfig || typeof remoteConfig !== 'object') return []
  const raw = (remoteConfig as Record<string, unknown>).new_user_purchase_config
  if (Array.isArray(raw)) return raw
  if (raw && typeof raw === 'object') {
    const list = (raw as Record<string, unknown>).list
    return Array.isArray(list) ? list : []
  }
  return []
}

const clearPaymentWindowTimer = () => {
  if (paymentWindowCloseTimer === null) return
  window.clearInterval(paymentWindowCloseTimer)
  paymentWindowCloseTimer = null
}

const dismissOffer = (recordClose: boolean) => {
  const offerId = activeOfferId.value
  const userId = activeOfferUserId.value
  if (recordClose && offerId && userId && getCurrentUserId() === userId) {
    markNewUserOfferClosed(localStorage, { userId, offerId })
  }
  activeOfferId.value = null
  activeOfferConfig.value = null
  activeOfferUserId.value = ''
  activeOfferSource.value = ''
}

// 火辣/锁定内容仍计入当天对话数，但必须撤销更早消息留下的在途或已展示高频推荐。
const cancelHighFrequencyOffer = () => {
  highFrequencyCancellationSequence += 1
  if (activeOfferSource.value === 'high-frequency') dismissOffer(false)
}

// 阶段 3C：Gem Pass 有效支付回调后展示到账反馈；数值以支付时 pending 快照为准（与展示时配置一致）。
// 两条入口：同窗口模式由路由回调直接调用；弹窗模式由原页面 storage 事件调用。
export const presentGemReward = (pending: {
  userId?: unknown
  reward?: { instantGems?: unknown; dailyGems?: unknown; days?: unknown } | null
}) => {
  const userId = asText(pending?.userId)
  if (!userId || getCurrentUserId() !== userId) return
  const reward = pending?.reward
  if (!reward || !Number.isInteger(reward.instantGems)) return
  gemRewardData.value = {
    instantGems: reward.instantGems as number,
    dailyGems: Number.isInteger(reward.dailyGems) ? reward.dailyGems as number : 60,
    days: Number.isInteger(reward.days) ? reward.days as number : 7
  }
  gemRewardVisible.value = true
}

// 到账反馈仅作购买收据，关闭即结束（产品决策 2026-09-09：移除原 iOS「5 秒后推 Weekly Pro」设计，
// 该设计是 sum1 首购包存续期间的产物，不随阶梯迁移）。
const closeGemReward = () => {
  gemRewardVisible.value = false
}

const hasBlockingPopup = () => {
  const settings = settingStore()
  return settings.showLogin
    || settings.showCheckIn
    || settings.showGemsDialog
    || settings.showBenefits
    || settings.showGetGems
    || gemRewardVisible.value
}

// 阶段 3A 只提供统一 presenter；业务触发源在后续子阶段逐个调用。
// 宝石不足直跳 /store 的分支把商店页视为购买入口：跳转前标记，离开商店页时尝试阶梯推荐。
let gemsEntryViaStore = false
export const markGemsInsufficientStoreEntry = () => {
  gemsEntryViaStore = true
}
export const consumeGemsInsufficientStoreEntry = () => {
  const marked = gemsEntryViaStore
  gemsEntryViaStore = false
  return marked
}

// 拉取远程配置 + 资格并聚合快照；请求期间换号或出现新展示时丢弃旧结果。
const fetchOfferContext = async(userId: string) => {
  const sequence = ++presentationSequence

  const [configResult, entitlementResult] = await Promise.allSettled([
    getStoreSetting(),
    getNewUserEntitlements({ userId })
  ])

  if (sequence !== presentationSequence || getCurrentUserId() !== userId) return null
  if (configResult.status !== 'fulfilled' || entitlementResult.status !== 'fulfilled') {
    console.warn('[NewUserOffers] 商品配置或购买资格读取失败，本次不展示')
    return null
  }

  const configs = getPurchaseConfigs(configResult.value)
  const snapshot = buildNewUserOfferSnapshot({
    configs,
    entitlements: entitlementResult.value,
    purchasesRaw: localStorage.getItem(NEW_USER_OFFER_PURCHASES_KEY),
    closedRaw: localStorage.getItem(NEW_USER_OFFER_CLOSED_KEY),
    userId
  })
  return { configs, snapshot }
}

const presentNewUserOffer = async(
  offerId: OfferId,
  options: PresentOfferOptions
) => {
  if (!['sum2', 'sum3'].includes(offerId)) return false
  if (activeOfferId.value || hasBlockingPopup()) return false

  const userId = getCurrentUserId()
  if (!userId) return false

  const context = await fetchOfferContext(userId)
  if (!context) return false
  if (activeOfferId.value || hasBlockingPopup()) return false

  const config = findNewUserOfferConfig(context.configs, offerId)
  if (!context.snapshot.canBuy[offerId] || !config) return false

  activeOfferId.value = offerId
  activeOfferConfig.value = config
  activeOfferUserId.value = userId
  activeOfferSource.value = asText(options.source, 'unknown')
  return true
}

// 各业务触发共用配置、资格、账号与弹窗互斥门控，仅由纯函数决定本次商品。
const presentOfferForTrigger = async(
  trigger: 'gems-insufficient' | 'next-day-checkin' | 'high-frequency',
  options: PresentOfferOptions
) => {
  if (activeOfferId.value || hasBlockingPopup()) return false

  const userId = getCurrentUserId()
  if (!userId) return false
  const highFrequencySequence = highFrequencyCancellationSequence

  const context = await fetchOfferContext(userId)
  if (!context) return false
  if (trigger === 'high-frequency' && highFrequencySequence !== highFrequencyCancellationSequence) return false
  if (activeOfferId.value || hasBlockingPopup()) return false

  const offerId = resolveNewUserOffer(trigger, context.snapshot)
  if (!offerId) return false
  const config = findNewUserOfferConfig(context.configs, offerId)
  if (!config) return false

  activeOfferId.value = offerId
  activeOfferConfig.value = config
  activeOfferUserId.value = userId
  activeOfferSource.value = asText(options.source, 'unknown')
  return true
}

// 阶段 3B：宝石不足弹窗关闭后的阶梯推荐（sum2→sum3）。
const presentGemsInsufficientOffer = (options: PresentOfferOptions) => (
  presentOfferForTrigger('gems-insufficient', options)
)

// 阶段 3D：签到真实领取成功并关闭弹窗后，仅向符合“次日”条件的账号推荐 Weekly Pro。
const presentNextDayCheckInOffer = (options: PresentOfferOptions) => (
  presentOfferForTrigger('next-day-checkin', options)
)

const readHighFrequencyThreshold = async(userId: string) => {
  const cached = highFrequencyThresholdByUser.get(userId)
  if (cached) return cached

  try {
    const remoteConfig = await getStoreSetting()
    if (getCurrentUserId() !== userId) return null
    const threshold = getHighFrequencyMessageThreshold(getPurchaseConfigs(remoteConfig))
    highFrequencyThresholdByUser.set(userId, threshold)
    return threshold
  } catch (error) {
    console.warn('[NewUserOffers] 高频消息阈值读取失败，本次使用默认值', error)
    return getHighFrequencyMessageThreshold([])
  }
}

// 阶段 3E：只由后端正常完成的用户消息调用；计数按账号和本地自然日隔离。
export const notifyUserMessageSent = async(
  messageUserId: string,
  options: { suppressOffer?: boolean } = {}
) => {
  const userId = asText(messageUserId)
  if (!userId || getCurrentUserId() !== userId) return false

  const messageCount = incrementTodayMessageCount(localStorage, userId)
  if (options.suppressOffer) {
    cancelHighFrequencyOffer()
    return false
  }

  const cancellationSequence = highFrequencyCancellationSequence
  const threshold = await readHighFrequencyThreshold(userId)
  if (!threshold || getCurrentUserId() !== userId) return false
  if (cancellationSequence !== highFrequencyCancellationSequence) return false
  if (messageCount < threshold || activeHighFrequencyUserIds.has(userId)) return false

  activeHighFrequencyUserIds.add(userId)
  try {
    return await presentOfferForTrigger('high-frequency', { source: 'high-frequency' })
  } finally {
    activeHighFrequencyUserIds.delete(userId)
  }
}

const closeActiveOffer = () => {
  if (purchasing.value) return
  dismissOffer(true)
}

const purchaseActiveOffer = async() => {
  if (purchasing.value) return
  const offerId = activeOfferId.value
  const config = activeOfferConfig.value
  const userId = activeOfferUserId.value
  if (!offerId || !config || !userId || getCurrentUserId() !== userId) return

  const productId = asText(readOfferConfigField(config, 'productId'))
  const priceLabel = asText(readOfferConfigField(config, 'price'))
  if (!productId || productId.split('.').at(-1) !== offerId) return

  purchasing.value = true
  let pending = createPendingOfferPayment({
    attemptId: globalThis.crypto?.randomUUID?.()
      ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    userId,
    productId,
    offerId,
    source: activeOfferSource.value,
    paymentMethod: getCurrentPaymentMethod(),
    // Gem Pass 的到账数值随 pending 快照携带，供支付回调后展示到账反馈（阶段 3C）。
    reward: offerId === 'sum2'
      ? {
        instantGems: asInteger(
          readOfferConfigField(config, 'gem_immediate') ?? readOfferConfigField(config, 'gem_count'),
          200
        ),
        dailyGems: asInteger(readOfferConfigField(config, 'gem_daily'), 60),
        days: asInteger(readOfferConfigField(config, 'gem_daily_days'), 7)
      }
      : null
  })
  let paymentWindow: Window | null = null
  let didNavigate = false
  const loading = ElLoading.service({
    lock: true,
    text: i18n.global.t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    savePendingOfferPayment(sessionStorage, pending)
    paymentWindow = openPendingPaymentWindow(pending.windowName)
    if (!paymentWindow) {
      pending = setPendingOfferPaymentTarget(pending, 'same-window')
      window.name = pending.windowName
      savePendingOfferPayment(sessionStorage, pending)
    }

    const category = offerId === 'sum2' ? 'gems' : 'subscription'
    logEvent('new_user_offer_click', {
      offer_id: offerId,
      product: productId,
      source: activeOfferSource.value,
      payment_method: pending.paymentMethod
    })
    ga4BeginCheckout({
      itemId: productId,
      itemName: offerId === 'sum2' ? '7-Day Gem Pass' : 'Weekly Pro',
      category,
      priceStr: priceLabel,
      paymentMethod: pending.paymentMethod
    })

    const payUrl = await createPayUrl({
      user: { user_id: userId },
      productId,
      scene: category
    })
    navigateToPayment(payUrl, paymentWindow)
    didNavigate = true

    if (paymentWindow) {
      clearPaymentWindowTimer()
      paymentWindowCloseTimer = window.setInterval(() => {
        if (!paymentWindow?.closed) return
        clearPaymentWindowTimer()
        const activePending = readPendingOfferPayment(sessionStorage)
        if (activePending?.attemptId !== pending.attemptId) return
        clearPendingOfferPayment(sessionStorage)
        ga4DiscardPendingPurchase()
        purchasing.value = false
      }, 500)
    }
  } catch (error) {
    clearPendingOfferPayment(sessionStorage)
    ga4DiscardPendingPurchase()
    if (paymentWindow && !paymentWindow.closed) paymentWindow.close()
    console.error('[NewUserOffers] 创建支付失败:', error)
    ElMessage({
      showClose: true,
      message: error instanceof Error ? error.message : i18n.global.t('store.failedPurchase'),
      type: 'error'
    })
  } finally {
    if (!didNavigate) purchasing.value = false
    loading.close()
  }
}

const handlePaymentStorage = (event: StorageEvent) => {
  if (event.key !== OFFER_PAYMENT_CALLBACK_KEY) return
  const callback = readOfferPaymentCallback(event.newValue)
  const pending = readPendingOfferPayment(sessionStorage)
  if (!callback?.attemptId || callback.attemptId !== pending?.attemptId) return

  clearPaymentWindowTimer()
  clearPendingOfferPayment(sessionStorage)
  ga4DiscardPendingPurchase()
  purchasing.value = false

  if (!callback.valid || callback.outcome !== 'success') return
  if (getCurrentUserId() !== pending.userId) {
    dismissOffer(false)
    return
  }

  persistNewUserOfferPurchase(localStorage, {
    userId: pending.userId,
    offerId: pending.offerId,
    productId: pending.productId
  })
  // 阶段 3C：Gem Pass 成功后在原页面展示到账反馈（弹窗模式）。
  if (pending.offerId === 'sum2') presentGemReward(pending)
  dismissOffer(false)
  const mainStore = useMainStore()
  void Promise.allSettled([
    mainStore.updateUser(),
    // 支付成功，资格可能已变：强制重新拉一次，不复用启动时的缓存
    refreshNewUserOfferBenefits(pending.userId, { force: true })
  ])
}

export const useNewUserOffers = () => {
  const mainStore = useMainStore()

  // Weekly Pro 权益文案由当前 locale 决定；远程配置只提供业务数值和图标。
  // 后端 features.content 目前是英文，直接展示会覆盖 Web 已完成的多语言。
  const featureIconMap: Record<string, string> = {
    'message_pro.png': messageIcon,
    'inspiration_pro.png': inspirationIcon,
    'checkin_popup_gems.png': gemIcon
  }

  const weeklyProBenefits = computed(() => {
    const t = i18n.global.t
    const immediateGems = asInteger(
      readOfferConfigField(activeOfferConfig.value, 'gem_immediate')
        ?? readOfferConfigField(activeOfferConfig.value, 'gem_count'),
      100
    )
    const defaults = [
      { key: 'messages', icon: messageIcon, title: t('newUserOffers.unlimited'), detail: t('newUserOffers.messages') },
      { key: 'replies', icon: inspirationIcon, title: t('newUserOffers.unlimited'), detail: t('newUserOffers.replies') },
      { key: 'gems', icon: gemIcon, title: `${immediateGems} ${t('newUserOffers.gems')}`, detail: t('newUserOffers.instant') }
    ]
    const features = activeOfferConfig.value?.features
    const remoteFeatures = Array.isArray(features) ? features : []
    return defaults.map((fallback, index) => {
      const remoteFeature = remoteFeatures[index]
      if (!remoteFeature || typeof remoteFeature !== 'object') return fallback
      const iconFileName = asText(readOfferConfigField(remoteFeature, 'img')).split('/').pop() || ''
      return {
        ...fallback,
        icon: featureIconMap[iconFileName] || fallback.icon
      }
    })
  })

  const gemPassProps = computed(() => {
    const config = activeOfferConfig.value
    const immediate = readOfferConfigField(config, 'gem_immediate')
      ?? readOfferConfigField(config, 'gem_count')
    const t = i18n.global.t
    return {
      titleLead: t('newUserOffers.gemPassTitleLead'),
      titleMain: t('newUserOffers.gemPassTitleMain'),
      ribbonLabel: t('newUserOffers.exclusiveToNewUsers'),
      priceLabel: asText(readOfferConfigField(config, 'price'), '$1.99'),
      totalLabel: t('newUserOffers.total'),
      gemsUnit: t('newUserOffers.gems'),
      instantGems: asInteger(immediate, 200),
      dailyGems: asInteger(readOfferConfigField(config, 'gem_daily'), 60),
      days: asInteger(readOfferConfigField(config, 'gem_daily_days'), 7),
      claimNowLabel: t('newUserOffers.claimNow'),
      claimDailyLabel: t('newUserOffers.claimDaily'),
      actionLabel: t('newUserOffers.useNow'),
      closeLabel: t('common.close')
    }
  })

  const weeklyProProps = computed(() => {
    const t = i18n.global.t
    return {
      title: t('newUserOffers.weeklyPro'),
      priceLabel: asText(readOfferConfigField(activeOfferConfig.value, 'price'), '$2.99'),
      periodLabel: t('newUserOffers.perWeek'),
      benefits: weeklyProBenefits.value,
      newUserLabel: t('newUserOffers.exclusiveToNewUsers'),
      actionLabel: t('newUserOffers.getNow'),
      closeLabel: t('common.close')
    }
  })

  // 阶段 3C 到账反馈：数值来自支付时 pending 快照；文案走 newUserOffers 插值 key。
  const gemRewardProps = computed(() => {
    const t = i18n.global.t
    const data = gemRewardData.value
    const instantGems = data?.instantGems ?? 200
    const dailyGems = data?.dailyGems ?? 60
    const days = data?.days ?? 7
    return {
      instantGems,
      dailyGems,
      days,
      rewardTitle: t('newUserOffers.rewardTitle', { count: instantGems }),
      rewardDescription: t('newUserOffers.rewardDescription', { dailyGems, days }),
      closeLabel: t('common.close')
    }
  })

  watch(
    () => mainStore.user?.user_id,
    (nextUserId, previousUserId) => {
      if (nextUserId === previousUserId) return
      presentationSequence += 1
      clearPaymentWindowTimer()
      gemRewardVisible.value = false
      const pending = readPendingOfferPayment(sessionStorage)
      if (pending && pending.userId !== asText(nextUserId)) {
        clearPendingOfferPayment(sessionStorage)
        ga4DiscardPendingPurchase()
      }
      purchasing.value = false
      dismissOffer(false)
    }
  )

  onMounted(() => window.addEventListener('storage', handlePaymentStorage))
  onBeforeUnmount(() => {
    presentationSequence += 1
    clearPaymentWindowTimer()
    window.removeEventListener('storage', handlePaymentStorage)
  })

  return {
    activeOfferId,
    purchasing,
    gemPassProps,
    weeklyProProps,
    gemRewardVisible,
    gemRewardProps,
    closeGemReward,
    closeActiveOffer,
    purchaseActiveOffer,
    presentNewUserOffer,
    presentGemsInsufficientOffer,
    presentNextDayCheckInOffer
  }
}

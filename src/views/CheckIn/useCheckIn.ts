// 每日签到状态控制器：状态读取/领取/当天缓存/账号隔离/竞态丢弃，逻辑对齐 iOS CheckInCard.vue。
// 弹窗（阶段 C 全局挂载）与 GiftCenter 卡片共用本控制器，保证两处状态一致。
import { computed, ref, watch } from 'vue'
import { ElLoading, ElMessage } from 'element-plus'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { useMainStore } from '@/store/main'
import { claimDailyReward, getDailyReward } from '@/utils/api'
import {
  getSubscriptionDailyGemReward,
  hasFullSubscriptionBenefits,
  isSubscriptionProduct
} from '@/utils/subscriptionBenefits'
import {
  ensureSubscriptionsConfig,
  isTieredSubscriptionProduct,
  readSetmealRight,
  resolveSubscriptionSetmeal
} from '@/utils/subscriptionPlans'
import { logEvent } from '@/utils/logger'
import {
  ensureNewUserOfferBenefits,
  useHabitCardDailyGemReward
} from '@/views/NewUserOffers/newUserOfferBenefits'

interface CheckInState {
  date?: string
  day: number
  isReceive: boolean
}

// 远程配置 checkin_rewards 后续扩展；v1 与弹窗 props 默认值保持一致。
export const DEFAULT_CHECKIN_REWARDS = [5, 10, 15, 20, 25, 30, 50]

const getToday = () => new Date().toISOString().slice(0, 10)
const getStorageKey = (userId: string) => `checkin_state_${userId}`

export function useCheckIn(options: { trackPlace?: string } = {}) {
  // 弹窗与 GiftCenter 卡片共用控制器；place 区分领取埋点来源。
  const trackPlace = options.trackPlace ?? 'check_in_popup'
  const mainStore = useMainStore()
  const { user } = storeToRefs(mainStore)
  const { t } = useI18n()

  const checkinState = ref<CheckInState>({ day: 0, isReceive: false })
  const claiming = ref(false)
  let fetchSequence = 0
  let claimSequence = 0

  const getActiveUserId = () =>
    String(user.value?.user_id ?? localStorage.getItem('currentUserId') ?? '').trim()
  const isActiveUser = (userId: string) => Boolean(userId) && getActiveUserId() === userId

  const rewards = computed(() => DEFAULT_CHECKIN_REWARDS)

  // 新版订阅（basic/premium/elite + 周期）的权益来自 subscriptions_config，
  // 每日额外宝石读 extra_gems_daily；旧版订阅继续走本地产品映射。
  const subscriptionSetmeal = ref<any>(null)
  const refreshSubscriptionSetmeal = async() => {
    const product = user.value?.product
    if (!isTieredSubscriptionProduct(product)) {
      subscriptionSetmeal.value = null
      return
    }
    await ensureSubscriptionsConfig()
    subscriptionSetmeal.value = resolveSubscriptionSetmeal(product)?.setmeal || null
  }
  watch(() => user.value?.product, refreshSubscriptionSetmeal, { immediate: true })

  const subscribedDailyGems = computed(() => {
    const raw = readSetmealRight(subscriptionSetmeal.value, 'extra_gems_daily')
    const matched = String(raw ?? '').match(/\d+(?:\.\d+)?/)
    const value = matched ? Number(matched[0]) : 0
    return Number.isFinite(value) && value > 0 ? value : 0
  })

  const hasFullBenefits = computed(() => {
    // 只要当前账号处于任一订阅（含新版 basic/premium/elite），就不再展示升级入口。
    if (isSubscriptionProduct(user.value?.product)) return true
    return Boolean(subscriptionSetmeal.value) || hasFullSubscriptionBenefits(user.value?.product)
  })
  const subscriptionReward = computed(() => {
    const product = user.value?.product
    // 新版订阅：以套餐配置的「每日额外宝石」为准。
    if (subscriptionSetmeal.value) {
      return subscribedDailyGems.value
    }
    // 旧版订阅：沿用产品映射；未知的订阅产品不再套用 200 的宣传值。
    if (isSubscriptionProduct(product)) {
      const mapped = getSubscriptionDailyGemReward(product)
      return mapped === 200 && !/\.(monthly|semiannually|yearly)$|^(monthly|semiannually|yearly)$/i.test(String(product || ''))
        ? 0
        : mapped
    }
    // 未订阅：展示最高档宣传值。
    return getSubscriptionDailyGemReward(product)
  })
  const habitCardReward = useHabitCardDailyGemReward()

  // 返回值表示状态是否可信（缓存命中或接口成功）；入口据此决定已领取不弹、未知也不弹。
  const fetchCheckinState = async(userId: string): Promise<boolean> => {
    const requestSequence = ++fetchSequence
    if (!isActiveUser(userId)) return false

    const today = getToday()

    // 即使签到状态命中当天缓存，也要刷新/复用权益缓存，保证 Gem Pass 加成立即可见。
    void ensureNewUserOfferBenefits(userId)

    // 当天缓存命中直接使用，不调用接口。
    const cached = localStorage.getItem(getStorageKey(userId))
    if (cached) {
      try {
        const cachedState = JSON.parse(cached) as CheckInState
        if (cachedState.date === today) {
          if (requestSequence !== fetchSequence || !isActiveUser(userId)) return false
          checkinState.value = cachedState
          return true
        }
      } catch (error) {
        console.error('[useCheckIn] Parse cached checkin state failed', error)
      }
    }

    try {
      // 后端字段以联调为准；这里只做宽松校验，不用 any。
      const res = (await getDailyReward({ userId })) as { day?: unknown; isReceive?: unknown }
      if (requestSequence !== fetchSequence || !isActiveUser(userId)) return false
      if (res && typeof res.day !== 'undefined' && typeof res.isReceive !== 'undefined') {
        const newState: CheckInState = {
          date: today,
          day: Number(res.day || 0),
          isReceive: Boolean(res.isReceive)
        }
        if (JSON.stringify(newState) !== JSON.stringify(checkinState.value)) {
          checkinState.value = newState
          localStorage.setItem(getStorageKey(userId), JSON.stringify(newState))
        }
        return true
      }
    } catch (error) {
      console.error('[useCheckIn] getDailyReward failed', error)
    }
    return false
  }

  const claimCheckIn = async(): Promise<boolean> => {
    if (checkinState.value.isReceive || claiming.value) return false
    const userId = getActiveUserId()
    if (!isActiveUser(userId)) return false
    const sequence = ++claimSequence
    const day = Math.max(1, Number(checkinState.value.day || 1))
    claiming.value = true
    const loading = ElLoading.service({
      lock: false,
      text: t('common.loading'),
      background: 'rgba(0, 0, 0, 0.7)',
      customClass: 'el-custom-loading'
    })

    try {
      await claimDailyReward({ userId, day })
      if (sequence !== claimSequence || !isActiveUser(userId)) return false

      const newState: CheckInState = { date: getToday(), day, isReceive: true }
      checkinState.value = newState
      localStorage.setItem(getStorageKey(userId), JSON.stringify(newState))
      // 余额以 Web store 的用户刷新方式为准（响应内 gems 不直接写入）。
      // main store 为 JS 定义，TS 推断不出 actions 类型；updateUser 见 store/main/index.js。
      void (mainStore as unknown as { updateUser: () => Promise<void> }).updateUser()
      logEvent('daily_sign_click', { place: trackPlace })
      ElMessage.success(t('checkIn.success'))
      return true
    } catch (error) {
      console.error('[useCheckIn] claimDailyReward failed', error)
      if (sequence === claimSequence && isActiveUser(userId)) {
        ElMessage.error(t('checkIn.retryLater'))
      }
      return false
    } finally {
      loading.close()
      if (sequence === claimSequence) claiming.value = false
    }
  }

  watch(
    () => getActiveUserId(),
    (userId) => {
      // 换号必须清空旧画面并丢弃进行中的请求结果。
      fetchSequence += 1
      claimSequence += 1
      checkinState.value = { day: 0, isReceive: false }
      claiming.value = false
      if (userId) void fetchCheckinState(userId)
    },
    { immediate: true }
  )

  return {
    checkinState,
    claiming,
    rewards,
    subscriptionReward,
    habitCardReward,
    hasFullBenefits,
    fetchCheckinState,
    claimCheckIn
  }
}

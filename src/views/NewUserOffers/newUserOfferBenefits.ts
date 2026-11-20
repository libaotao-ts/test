import { computed, ref, type ComputedRef } from 'vue'
import { useMainStore } from '@/store/main'
import {
  clearSubscriptionEntitlement,
  ensureStoreSetting,
  ensureSubscriptionEntitlement
} from '@/utils/subscriptionPlans'
import {
  findNewUserOfferConfig,
  getHabitCardDailyGemReward,
  readOfferConfigField
} from '@/utils/newUserOfferState.mjs'

interface NewUserEntitlements {
  habit_card_expires_date_ms?: unknown
}

const entitlements = ref<NewUserEntitlements | null>(null)
const habitCardConfig = ref<Record<string, unknown> | null>(null)
let loadedUserId = ''
let requestSequence = 0

const getCurrentUserId = () => {
  const mainStore = useMainStore()
  return String(mainStore.user?.user_id ?? localStorage.getItem('currentUserId') ?? '').trim()
}

const getPurchaseConfigs = (remoteConfig: unknown): Record<string, unknown>[] => {
  if (!remoteConfig || typeof remoteConfig !== 'object') return []
  const raw = (remoteConfig as Record<string, unknown>).new_user_purchase_config
  if (Array.isArray(raw)) return raw as Record<string, unknown>[]
  if (raw && typeof raw === 'object') {
    const list = (raw as Record<string, unknown>).list
    if (Array.isArray(list)) return list as Record<string, unknown>[]
  }
  return []
}

export const clearNewUserOfferBenefits = () => {
  requestSequence += 1
  loadedUserId = ''
  entitlements.value = null
  habitCardConfig.value = null
}

export const refreshNewUserOfferBenefits = async(
  userId = getCurrentUserId(),
  { force = false }: { force?: boolean } = {}
): Promise<void> => {
  const normalizedUserId = String(userId || '').trim()
  const sequence = ++requestSequence
  if (!normalizedUserId) {
    clearNewUserOfferBenefits()
    return
  }

  if (loadedUserId !== normalizedUserId) {
    loadedUserId = normalizedUserId
    entitlements.value = null
    habitCardConfig.value = null
  }

  // 启动时 App.vue 已经预加载了远程配置和首购资格，这里复用同一份缓存：
  // 否则首屏会把 /v3/ai/remoteconfig 和 /v3/ai/entitlements 各请求两次
  // （App.vue 预加载一次 + 签到权益刷新一次）。
  // 支付成功等需要新资格的调用传 force：先清掉按 userId 的资格缓存再拉。
  if (force) clearSubscriptionEntitlement(normalizedUserId)

  const [configResult, entitlementResult] = await Promise.allSettled([
    ensureStoreSetting(),
    ensureSubscriptionEntitlement(normalizedUserId)
  ])
  if (sequence !== requestSequence || getCurrentUserId() !== normalizedUserId) return

  if (configResult.status === 'fulfilled') {
    habitCardConfig.value = findNewUserOfferConfig(
      getPurchaseConfigs(configResult.value),
      'sum2'
    ) as Record<string, unknown> | null
  }
  if (entitlementResult.status === 'fulfilled') {
    entitlements.value = entitlementResult.value as NewUserEntitlements
  }
}

export const ensureNewUserOfferBenefits = async(userId = getCurrentUserId()): Promise<void> => {
  const normalizedUserId = String(userId || '').trim()
  if (normalizedUserId && loadedUserId === normalizedUserId && entitlements.value) return
  await refreshNewUserOfferBenefits(normalizedUserId)
}

export const useHabitCardDailyGemReward = (): ComputedRef<number> => computed(() => (
  getHabitCardDailyGemReward({
    expiresAtMs: entitlements.value?.habit_card_expires_date_ms,
    gemDaily: readOfferConfigField(habitCardConfig.value, 'gem_daily')
  })
))

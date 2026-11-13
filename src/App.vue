<script setup>
import { defineAsyncComponent, onBeforeMount, onMounted, computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useCheckIn } from '@/views/CheckIn/useCheckIn.ts'
import { isSubscriptionProduct } from '@/utils/subscriptionBenefits.ts'
import { consumeGemsInsufficientStoreEntry } from '@/views/NewUserOffers/useNewUserOffers.ts'
import { useNewUserOffers } from '@/views/NewUserOffers/useNewUserOffers.ts'
import { router } from '@/router'
import { logEvent } from '@/utils/logger'
import { getStorePath, isStoreRoute } from '@/utils/storeEntry'
import { useMainStore } from '@/store/main'
import { useCharacterInfo } from '@/store/info/index.ts'
import '@/styles/font.css'
import { getSku, setUserNickname } from '@/utils/api'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import PersonaCreateDialog from './components/mine/persona-create-dialog.vue'
import './global.css'
import { settingStore } from './store/notPresist'
import { useI18n } from 'vue-i18n'
import { syncLocalizedDataForLanguage } from '@/utils/localizedData'
import { getPreferredLanguage, resolveSupportedLanguage } from '@/i18n'
import { ensureStoreSetting, ensureSubscriptionEntitlement } from '@/utils/subscriptionPlans'
import { ensureModelConfig } from '@/utils/modelConfigCache'
import StorySceneCache from '@/views/frontend/pages/story/StorySceneCache.vue'
import { clearStoryChatHandoff } from '@/utils/story/storyChatHandoff'

const LoginPage = defineAsyncComponent(() => import('@/views/frontend/pages/email-login.vue'))
const ClaimBox = defineAsyncComponent(() => import('@/views/mine/message/claim-box.vue'))
const Benefits = defineAsyncComponent(() => import('./components/mine/benefits.vue'))
const SubscribePopup = defineAsyncComponent(() => import('@/views/SubscribePopup/SubscribePopup.vue'))
const CheckInPopup = defineAsyncComponent(() => import('@/views/CheckIn/CheckInPopup.vue'))
const GemPassPopup = defineAsyncComponent(() => import('@/views/NewUserOffers/components/GemPassPopup.vue'))
const WeeklyProPopup = defineAsyncComponent(() => import('@/views/NewUserOffers/components/WeeklyProPopup.vue'))
const GemRewardPopup = defineAsyncComponent(() => import('@/views/NewUserOffers/components/GemRewardPopup.vue'))
const GetGemsDialog = defineAsyncComponent(() => import('./components/mine/get-gems-dialog.vue'))

const route = useRoute()
const { locale, t } = useI18n()

const mainStore = useMainStore()
const characterStore = useCharacterInfo()
const { user, cachedViews } = storeToRefs(mainStore)
const setStore = settingStore()
const isShellReady = ref(false)
const personaSubmitting = ref(false)

// 聊天页按故事 session 拆分组件实例：故事 A/B/C 各自保留滚动位置、流式文本和消息状态。
const viewKey = computed(() => {
  if (route.name === 'story-scene' && route.query.sessionId) {
    return `story-scene-${route.query.sessionId}`
  }
  return String(route.name || '')
})

watch(
  () => [route.name, route.query.sessionId],
  ([name, sessionId]) => {
    if (name === 'story-scene' && sessionId) mainStore.touchStorySceneSession(String(sessionId))
  },
  { immediate: true }
)

// 剧场会话是临时挂进 chatArr 的（isStorySession），离开「聊天 ↔ 剧场」这条链路后要清掉，
// 否则会长期占用会话列表 / curConversationId，还会跟着 info store 被持久化。
// 但不能在 chat.vue 的 onDeactivated 里无条件清理：从聊天页去剧场是正常的分支，
// 用户会从剧场返回聊天，提前清掉会让聊天页找不到原来那条会话（返回后显示成别的聊天）。
// 同理，角色主页 / 创作者主页这类带 returnTo 的分支页也只是临时离开：
// 用户会沿返回链回到刚才那条聊天，期间清掉的话返回会落到列表里的另一条普通聊天。
// 只有出现一次不带 returnTo 的跳转（首页、侧栏导航等），才算真正离开这条链路。
let inChatBranchChain = false
watch(
  () => route.name,
  (name, previousName) => {
    if (!name) return
    if (name === 'chat' || name === 'story-scene') {
      inChatBranchChain = false
      return
    }
    const returnTo = typeof route.query.returnTo === 'string' ? route.query.returnTo : ''
    const fromChatChain =
      previousName === 'chat' || previousName === 'story-scene' || inChatBranchChain
    if (fromChatChain && returnTo) {
      inChatBranchChain = true
      return
    }
    inChatBranchChain = false
    characterStore.deactivateStoryChat()
    // 真正离开「聊天 ↔ 剧场」链路后，Story 聊天的恢复标记也必须清掉：
    // 否则之后从首页重新进入普通聊天，刷新时会被误恢复成上次的 Story。
    clearStoryChatHandoff()
  }
)

// 关闭创建人设弹窗：chat 来源 = 取消跳转（什么都不变）；first-open 来源 = 切到填写昵称
const handlePersonaClose = () => {
  if (setStore.personaDialogSource === 'chat' || setStore.personaDialogSource === 'chat-profile') {
    setStore.showPersonaCreate = false
  } else {
    setStore.personaDialogMode = 'nickname'
  }
}

// 去创建人设 → 跳转 OC 创建页
const handlePersonaCreate = () => {
  setStore.pendingChatCharacterId = ''
  setStore.pendingStoryCharacter = null
  setStore.pendingStoryCharacterId = ''
  setStore.pendingStoryEntryOwner = ''
  setStore.showPersonaCreate = false
  router.push({ path: '/create-center', query: { action: 'persona' } })
}

const handleNicknameSelect = () => {
  setStore.personaDialogMode = 'nickname'
}

// 提交昵称 → 调接口 + 存本地
const handleNicknameSubmit = async({ name }) => {
  if (personaSubmitting.value) return
  const userId = user.value?.user_id
  if (!userId || !name?.trim()) return
  personaSubmitting.value = true
  try {
    const res = await setUserNickname({
      userId,
      isGlobal: true,
      info: { name: name.trim() }
    })
    localStorage.setItem('nikeName', res?.name || name.trim())
    localStorage.setItem('currentUserId', String(userId))
    setStore.showPersonaCreate = false
    // 通知被拦下的剧场入口：昵称已设置，可以继续进场了
    setStore.personaNicknameSavedAt = Date.now()
    const pendingCharacterId = setStore.pendingChatCharacterId
    setStore.pendingChatCharacterId = ''
    if (pendingCharacterId) {
      const characterStore = useCharacterInfo()
      const { chatArr } = storeToRefs(characterStore)
      const { enterCharacterChatPage } = await import('@/shared/char.ts')
      await enterCharacterChatPage({
        uuid: pendingCharacterId,
        sku: pendingCharacterId,
        isMini: true
      }, chatArr)
    }
  } catch (error) {
    console.error('设置昵称失败:', error)
    ElMessage.error(t('common.unexpectedErrorTryLater'))
  } finally {
    personaSubmitting.value = false
  }
}

// show claim
// function showClaimFn() {
//     const date = new Date();
//     const today = date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
//     if (today !== mainStore.showClaimData.time) {
//         mainStore.showClaimData.show = true;
//     } else {
//         return
//     }
// }

onBeforeMount(() => {
  // showClaimFn();
  // loginFn()
  detectDevice()
})

onMounted(async() => {
  try {
    await mainStore.$hydrate()
  } finally {
    // 返回链只是本次页面会话的 UI 状态，不应该从上次持久化里恢复旧 sessionId
    // （可能已删除/过期），更不能覆盖启动时按当前路由写入的栈。
    mainStore.resetStorySceneSessions()
    const currentStorySession = route.name === 'story-scene'
      ? String(route.query.sessionId || '')
      : ''
    if (currentStorySession) mainStore.touchStorySceneSession(currentStorySession)
    const returnTo = route.name === 'story-scene' && typeof route.query.returnTo === 'string'
      ? route.query.returnTo
      : ''
    if (returnTo) mainStore.setStorySceneReturnTo(returnTo)
    requestAnimationFrame(() => {
      isShellReady.value = true
    })
  }
  // 订阅页需要的远程套餐/宝石配置在启动时后台预加载，进入商店时直接复用缓存。
  void ensureStoreSetting()
  // 用户资料完成后按 userId 预加载首购资格，订阅页直接复用，避免先显示原价再切换折扣。
  watch(user, (nextUser) => {
    const userId = nextUser?.user_id
    if (userId) void ensureSubscriptionEntitlement(userId)
  }, { immediate: true })
  // 当前会话模型目录后台预加载；进入聊天页后会按会话记忆上限复用缓存。
  await characterStore.$hydrate()
  const conversationId = characterStore.chat?.init?.conversation
  if (conversationId) {
    const memoryLimit = characterStore.getConversationMemoryLimit(conversationId) || 4000
    void ensureModelConfig(conversationId, memoryLimit)
  }
  // 切换语言会整页重载，本地缓存里的角色内容/灵感句子还是上一次语言的：
  // 启动后对比一次语言标记，变了就按新语言重新拉一遍（失败只告警，不影响启动流程）
  void syncLocalizedDataForLanguage(locale.value)
})

// 判断设备
const detectDevice = () => {
  const ua = navigator.userAgent
  const isMobile = /iPhone|iPad|iPod|Android|Mobile|Windows Phone/i.test(ua)
  const isTablet = /iPad|Android|PlayBook/i.test(ua) && !/Mobile/i.test(ua)

  if (isTablet) setStore.appDev = 'app3'
  else if (isMobile) setStore.appDev = 'app2'
  else setStore.appDev = 'app1'
}

watch(
  // 必须按 fullPath 监听，不能只看 meta.keepAlive：
  // 从手机端会话列表（/chat-sidebar，keepAlive=false）进入剧场时，
  // 「keepAlive 值没变化」会让 watcher 不触发，returnTo 没被写入，
  // 剧场返回就会落到 Story 视频流而不是原来的聊天列表。
  () => route.fullPath,
  () => {
    if (route.name === 'story-scene') {
      const returnTo = typeof route.query.returnTo === 'string' ? route.query.returnTo : ''
      if (returnTo) mainStore.setStorySceneReturnTo(returnTo)
      else mainStore.clearStorySceneReturnTo()
      if (route.query.sessionId) mainStore.touchStorySceneSession(String(route.query.sessionId))
      return
    }
    if (route.meta.keepAlive && !cachedViews.value.includes(route.name)) {
      cachedViews.value.push(route.name)
    }
  },
  { immediate: true }
)

// === 每日签到弹窗入口（对齐 iOS 启动流程）===
const checkIn = useCheckIn()
const newUserOffers = useNewUserOffers()
const claimedCheckInUserId = ref('')
// 「领取更多」跳 store 时先把签到弹窗收起来（避免盖在 store 上），
// 这里记下「去商店之前在哪一页」，由下面的路由 watch 在用户真的回到那一页时把弹窗恢复出来。
//
// 记的是 fullPath 而不是布尔值 / 路由名：只有回到原来那一页才算「回来」。
// 用布尔值的话，条件就只剩「离开 store」——在商店页点顶栏去个人中心这种中途跳转
// 也会被当成回来了，签到弹窗会弹到个人中心上（而它的口径是只在首页出现）。
// 用路由名代替路径也不行：/home、/market、/category/x 是三个不同页面但共用 home.vue，
// /store 与 /store1 是两条路径，带不带语言前缀又是同名不同路径。
const checkInStoreOrigin = ref('')

// === 阶段 3B：宝石不足阶梯 ===
// Web 的 showGemsDialog 所有开启点都是宝石不足场景，弹窗由开到关时尝试 sum2→sum3 阶梯推荐；
// 已订阅用户（含 Weekly Pro）已在 Top-Up 入口，不进入新用户商品阶梯。
watch(
  () => setStore.showGemsDialog,
  (isOpen, wasOpen) => {
    if (isOpen || !wasOpen) return
    if (!user.value?.user_id) return
    if (isSubscriptionProduct(user.value?.product)) return
    void newUserOffers.presentGemsInsufficientOffer({ source: 'gems-insufficient' })
  }
)

// 宝石不足直跳 /store 的分支把商店页视为购买入口：离开商店页时尝试阶梯推荐（对齐 iOS「关闭购买入口后推进」）。
watch(
  () => router.currentRoute.value.name,
  (name, prevName) => {
    if (prevName !== 'store' || name === 'store') return
    if (!consumeGemsInsufficientStoreEntry()) return
    if (!user.value?.user_id) return
    if (isSubscriptionProduct(user.value?.product)) return
    void newUserOffers.presentGemsInsufficientOffer({ source: 'gems-insufficient-store' })
  }
)

const checkInProps = computed(() => ({
  rewards: checkIn.rewards.value,
  day: checkIn.checkinState.value.day,
  isReceive: checkIn.checkinState.value.isReceive,
  subscriptionReward: checkIn.subscriptionReward.value,
  habitCardReward: checkIn.habitCardReward.value,
  hasFullBenefits: checkIn.hasFullBenefits.value,
  checkingIn: checkIn.claiming.value
}))

// 阶段 3D：只有当前签到弹窗内的真实领取成功才做标记；先关闭签到层，再尝试次日 Weekly Pro。
const handleCheckInClaim = async() => {
  const userId = String(user.value?.user_id ?? '').trim()
  const claimed = await checkIn.claimCheckIn()
  if (!claimed || !setStore.showCheckIn) return
  if (String(user.value?.user_id ?? '').trim() !== userId) return
  claimedCheckInUserId.value = userId
  handleCheckInClose()
}

const handleCheckInClose = () => {
  const claimedUserId = claimedCheckInUserId.value
  claimedCheckInUserId.value = ''
  setStore.showCheckIn = false
  if (!claimedUserId || String(user.value?.user_id ?? '').trim() !== claimedUserId) return
  if (isSubscriptionProduct(user.value?.product)) return
  void newUserOffers.presentNextDayCheckInOffer({ source: 'next-day-checkin' })
}

// 每日首次进首页自动弹一次：已展示过/今日已领取/状态未知均不弹；不打扰其他进行中的弹窗。
const maybeShowCheckIn = async(userId) => {
  if (setStore.showAgeGate || !localStorage.getItem('ageConfirmed')) return
  const today = new Date().toISOString().slice(0, 10)
  const shownKey = `checkin_popup_shown_${userId}_${today}`
  if (localStorage.getItem(shownKey) === 'true') return
  if (
    setStore.showLogin
    || setStore.showGemsDialog
    || setStore.showBenefits
    || newUserOffers.activeOfferId.value
    || newUserOffers.gemRewardVisible.value
  ) return
  const stateReady = await checkIn.fetchCheckinState(userId)
  if (!stateReady) return
  // 等待接口期间换号时，旧账号流程不能给新账号挂载弹窗。
  if (user.value?.user_id !== userId) return
  if (setStore.showAgeGate || !localStorage.getItem('ageConfirmed')) return
  if (checkIn.checkinState.value.isReceive) return
  claimedCheckInUserId.value = ''
  setStore.showCheckIn = true
  localStorage.setItem(shownKey, 'true')
  logEvent('daily_sign_show', { place: 'home_auto' })
}

watch(
  () => [route.name, user.value?.user_id, setStore.showAgeGate],
  ([name, userId, ageGateVisible]) => {
    if (name === 'home' && userId && !ageGateVisible) void maybeShowCheckIn(userId)
  },
  { immediate: true }
)

const handleCheckInClaimMore = () => {
  // 只收起、不丢弃：回到来源页时（见下面的路由 watch）要把签到弹窗恢复出来，
  // 弹窗内容由 useCheckIn 控制器保留，和离开前一致。
  if (!setStore.showCheckIn) return
  // 记下来源页（带语言前缀的完整路径），回来时按它判断
  checkInStoreOrigin.value = route.fullPath
  setStore.showCheckIn = false
  // 带上语言前缀 + returnTo：不带前缀的话路由守卫会用 next({ ..., replace: true }) 补前缀，
  // 而守卫的 replace 发生在 push 提交之前，会把「来源页」这条历史记录直接覆盖掉，
  // 商店页自己的返回按钮（store1.vue 的 goBack → safeBackNavigate）就找不到 returnTo、
  // 退不回来源页。带上 lang，守卫不再改写，push 正常入栈。
  // 去哪个商店页由 getStorePath() 按 use_old_subscription 决定（见 utils/storeEntry.js）。
  const lang = resolveSupportedLanguage(route.params.lang) || getPreferredLanguage()
  router.push({
    path: `/${lang}${getStorePath()}`,
    query: { returnTo: route.fullPath }
  })
}

// 从 store 回到来源页后恢复签到弹窗。
// 落到别的页面（例如在商店页点顶栏去了个人中心）不算「回来」：不弹，标记继续留着，
// 等用户真的回到来源页再恢复，避免签到弹窗弹到非来源页上。
// 若返回时已有别的弹窗在显示，就不抢它们的层级（与 maybeShowCheckIn 的口径一致）。
watch(
  () => route.fullPath,
  fullPath => {
    const origin = checkInStoreOrigin.value
    // 没记来源（弹窗没开着就点了领取更多）或还在商店页：不处理
    if (!origin || isStoreRoute(route)) return
    // 只认「回到来源页」这一种情况，其余落点一律不动
    if (fullPath !== origin) return
    checkInStoreOrigin.value = ''
    if (
      setStore.showAgeGate
      || !localStorage.getItem('ageConfirmed')
      ||
      setStore.showLogin
      || setStore.showGemsDialog
      || setStore.showBenefits
      || newUserOffers.activeOfferId.value
      || newUserOffers.gemRewardVisible.value
    ) return
    setStore.showCheckIn = true
  }
)

// const loginFn = () => {
//     const url = window.location.href;
//     if (url.includes('?')) {
//         const urlParams = new URLSearchParams(url.split('?')[1]);
//         const code = urlParams.get('code');
//         const scope = urlParams.get('scope');

//         if (scope.includes('google')) {
//             console.log('google');
//         } else if (scope.includes('apple')) {
//             console.log('apple');
//         } else {
//             return
//         }
//     }
// }

// 获取sku列表数据
const getSkus = async() => {
  try {
    const res = await getSku({
      userId: user.value.user_id,
      ts: new Date().getTime()
    })
    if (Array.isArray(res) && res.length > 0) {
      mainStore.skuList = res
    }
  } catch (error) {
    console.error('getSku error :', error)
  }
}

// 远程配置项
// const storeSetting = async () => {
//     try {
//         const res = await getStoreSetting()
//         console.log(res);

//         if (Array.isArray(res.store.subscription) && res.store.subscription.length) {
//             console.log(res.store.subscription);
//         }

//         if (Array.isArray(res.store.consumable.productlist) && res.store.consumable.productlist.length) {
//             // coinsArr.value = res.store.consumable.productlist
//             console.log(res.store.consumable.productlist);
//         }
//     } catch (error) {
//         console.error('get store 请求失败:', error);
//     }
// }
</script>

<template>
  <div id="app">
    <div v-if="!isShellReady" class="app-shell" aria-hidden="true">
      <div class="shell-header">
        <div class="shell-logo skeleton"></div>
        <div class="shell-nav skeleton"></div>
      </div>
      <div class="shell-body">
        <div class="shell-sidebar skeleton"></div>
        <div class="shell-main">
          <div class="shell-card skeleton"></div>
          <div class="shell-card shell-card--lg skeleton"></div>
          <div class="shell-card skeleton"></div>
        </div>
      </div>
    </div>

    <router-view v-slot="{ Component }" v-show="isShellReady">
      <!-- 普通页面的 KeepAlive 必须始终挂在：进入界面 2 时只隐藏里面的组件，
           不能把 KeepAlive 本身 v-if 卸载，否则 story 流的列表和滚动位置会丢失。 -->
      <keep-alive :include="cachedViews" :max="5">
        <Component
          v-if="route.name !== 'story-scene'"
          :is="Component"
          :key="viewKey"
        />
      </keep-alive>
      <!-- 界面 2 独立使用 max=3 的 LRU keep-alive：A → B → C → D 后只保留 B/C/D。 -->
      <StorySceneCache
        v-if="route.name === 'story-scene'"
        :component="Component"
        :session-id="String(route.query.sessionId || '')"
      />
    </router-view>

    <!-- claim -->
    <ClaimBox v-show="mainStore.showClaimData.show"></ClaimBox>

    <!-- Benefits Center -->
    <Benefits v-if="setStore.showBenefits"></Benefits>

    <!-- Daily Check-In Popup -->
    <CheckInPopup
      v-if="setStore.showCheckIn"
      v-bind="checkInProps"
      @close="handleCheckInClose"
      @checkin="handleCheckInClaim"
      @claim-more="handleCheckInClaimMore"
    />

    <!-- New User Offer presenter：业务触发源在阶段 3B～3E 逐项接入。 -->
    <GemPassPopup
      v-if="newUserOffers.activeOfferId.value === 'sum2'"
      v-bind="newUserOffers.gemPassProps.value"
      @close="newUserOffers.closeActiveOffer"
      @action="newUserOffers.purchaseActiveOffer"
    />
    <WeeklyProPopup
      v-if="newUserOffers.activeOfferId.value === 'sum3'"
      v-bind="newUserOffers.weeklyProProps.value"
      @close="newUserOffers.closeActiveOffer"
      @action="newUserOffers.purchaseActiveOffer"
    />

    <!-- Gem Pass 到账反馈（阶段 3C）：仅作购买收据，关闭即结束 -->
    <GemRewardPopup
      v-if="newUserOffers.gemRewardVisible.value"
      v-bind="newUserOffers.gemRewardProps.value"
      @close="newUserOffers.closeGemReward"
    />

    <!-- Login -->
    <LoginPage v-show="setStore.showLogin"></LoginPage>

    <!-- Subscribe Popup -->
    <SubscribePopup v-if="setStore.showGemsDialog"></SubscribePopup>

    <!-- Get Gems Dialog -->
    <GetGemsDialog v-show="setStore.showGetGems"></GetGemsDialog>

    <!-- 创建人设 / 填写昵称弹窗 -->
    <PersonaCreateDialog
      :visible="setStore.showPersonaCreate"
      :mode="setStore.personaDialogMode"
      :initial-name="setStore.personaDialogName"
      :submitting="personaSubmitting"
      @close="handlePersonaClose"
      @create="handlePersonaCreate"
      @nickname="handleNicknameSelect"
      @submit="handleNicknameSubmit"
    />
  </div>
</template>

<style lang="scss">
  .app-shell {
    position: relative;
    min-height: 100vh;
    background: #0d1117;
    color: #f5f7fa;
    padding: 20px 24px 32px;
    box-sizing: border-box;
  }

  .shell-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 20px;
    height: 52px;
  }

  .shell-logo {
    width: 140px;
    height: 28px;
    border-radius: 8px;
  }

  .shell-nav {
    width: 220px;
    height: 30px;
    border-radius: 10px;
  }

  .shell-body {
    display: flex;
    gap: 20px;
    min-height: calc(100vh - 120px);
  }

  .shell-sidebar {
    width: 240px;
    border-radius: 16px;
    min-height: 100%;
  }

  .shell-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .shell-card {
    width: 100%;
    min-height: 150px;
    border-radius: 18px;
  }

  .shell-card--lg {
    min-height: 250px;
  }

  .skeleton {
    position: relative;
    overflow: hidden;
    background: linear-gradient(90deg, rgba(255, 255, 255, 0.06) 25%, rgba(255, 255, 255, 0.16) 50%, rgba(255, 255, 255, 0.06) 75%);
    background-size: 200% 100%;
    animation: shell-shimmer 1.4s linear infinite;
  }

  @keyframes shell-shimmer {
    0% {
      background-position: 200% 0;
    }
    100% {
      background-position: -200% 0;
    }
  }

  .text-ellipsis {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .set-input {
    border: none;
    background: transparent;
    outline: none;
    resize: none;

    &::placeholder {
      border: none;
    }
  }

  .scrollbar {
    &::-webkit-scrollbar {
      width: 6px;
      -webkit-transition: background-color 0.2s linear, width 0.2s ease-in-out;
      background: transparent;
    }

    &:hover::-webkit-scrollbar-thumb {
      background-color: #aaa;
      border-radius: 6px;
      transition: background-color 0.2s linear, width 0.2s ease-in-out;
      -webkit-transition: background-color 0.2s linear, width 0.2s ease-in-out;
      width: 6px;
      opacity: 0.6;
    }

    &:hover::-webkit-scrollbar-thumb:hover {
      background-color: darkgrey;
      /* 激活状态下滑块颜色 */
    }

    &:hover::-webkit-scrollbar-thumb:hover {
      background-color: #999;
      width: 11px;
      scrollbar-color: auto;
    }
  }
</style>

<template>
  <main class="offer-preview-page">
    <section class="preview-panel" aria-labelledby="preview-title">
      <p class="preview-eyebrow">New User Offers · Stage 1D Web Surfaces</p>
      <h1 id="preview-title">New User Offer UI Preview</h1>
      <p class="preview-description">
        This development-only page verifies the migrated visual components. Their actions only
        emit preview events and never create a payment request.
      </p>

      <div class="preview-actions">
        <button type="button" @click="openPreview('welcome')">Welcome Gift</button>
        <button type="button" @click="openPreview('gem-pass')">7-Day Gem Pass</button>
        <button type="button" @click="openPreview('gem-reward')">Gem reward</button>
        <button type="button" @click="openPreview('weekly-pro')">Weekly Pro</button>
        <button type="button" @click="openPreview('welcome-banner')">
          Web home banner
        </button>
        <button type="button" @click="openPreview('welcome-card')">
          Web store card
        </button>
        <button type="button" @click="openPreview('check-in')">Check-In</button>
        <button type="button" @click="openPreview('check-in-claimed')">Check-In claimed</button>
        <button type="button" @click="openPreview('check-in-subscriber')">Check-In subscriber</button>
        <button type="button" @click="openPreview('check-in-card')">Check-In card</button>
        <button type="button" @click="openPreview('check-in-card-claimed')">Card claimed</button>
        <button type="button" @click="openPreview('check-in-card-subscriber')">Card subscriber</button>
        <RouterLink :to="homeRoute">Return home</RouterLink>
      </div>

      <p class="preview-status" aria-live="polite">{{ lastEvent }}</p>
    </section>

    <section
      v-if="isPreviewVisible && isInlinePreview"
      class="inline-preview"
      :aria-label="`${previewNames[activePreview]} preview`"
    >
      <div class="inline-preview__header">
        <div>
          <p>Web context preview</p>
          <h2>{{ previewNames[activePreview] }}</h2>
        </div>
        <span>Localized store contract</span>
      </div>
      <div
        :class="[
          'inline-preview__canvas',
          { 'inline-preview__canvas--store': activePreview === 'welcome-card' }
        ]"
      >
        <WelcomeGiftBanner
          v-if="activePreview === 'welcome-banner'"
          v-bind="welcomeBannerProps"
          @select="handleInlineSelect"
        />
        <div v-else class="inline-preview__store-card">
          <WelcomeGiftCard
            v-bind="welcomeCardProps"
            @select="handleInlineSelect"
          />
        </div>
      </div>
    </section>

    <WelcomeGiftPopup
      v-if="isPreviewVisible && activePreview === 'welcome'"
      v-bind="welcomeProps"
      @close="handleClose"
      @action="handleAction"
    />

    <GemPassPopup
      v-if="isPreviewVisible && activePreview === 'gem-pass'"
      v-bind="gemPassProps"
      @close="handleClose"
      @action="handleAction"
    />

    <GemRewardPopup
      v-if="isPreviewVisible && activePreview === 'gem-reward'"
      v-bind="gemRewardProps"
      @close="handleClose"
    />

    <WeeklyProPopup
      v-if="isPreviewVisible && activePreview === 'weekly-pro'"
      v-bind="weeklyProProps"
      @close="handleClose"
      @action="handleAction"
    />

    <CheckInPopup
      v-if="isPreviewVisible && isCheckInPreview"
      v-bind="checkInProps"
      @close="handleClose"
      @checkin="handleCheckInEvent"
      @claim-more="handleClaimMoreEvent"
    />

    <!-- 签到卡片预览：深色容器模拟 GiftCenter 面板环境 -->
    <div v-if="isPreviewVisible && isCheckInCardPreview" class="card-preview-host">
      <CheckInCard
        v-bind="checkInCardProps"
        @claim="handleCardClaimEvent"
        @get-more="handleCardGetMoreEvent"
      />
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { router } from '@/router'
import CheckInPopup from '@/views/CheckIn/CheckInPopup.vue'
import CheckInCard from '@/views/CheckIn/CheckInCard.vue'
import { useCheckIn } from '../CheckIn/useCheckIn'
import GemPassPopup from './components/GemPassPopup.vue'
import GemRewardPopup from './components/GemRewardPopup.vue'
import WelcomeGiftBanner from './components/WelcomeGiftBanner.vue'
import WelcomeGiftCard from './components/WelcomeGiftCard.vue'
import WelcomeGiftPopup from './components/WelcomeGiftPopup.vue'
import WeeklyProPopup from './components/WeeklyProPopup.vue'

type PreviewKind =
  | 'welcome'
  | 'gem-pass'
  | 'gem-reward'
  | 'weekly-pro'
  | 'welcome-banner'
  | 'welcome-card'
  | 'check-in'
  | 'check-in-claimed'
  | 'check-in-subscriber'
  | 'check-in-card'
  | 'check-in-card-claimed'
  | 'check-in-card-subscriber'

const route = useRoute()
const { t } = useI18n()
const isPreviewVisible = ref(true)
const activePreview = ref<PreviewKind>('welcome-banner')
const lastEvent = ref('The localized Web home banner preview opened automatically.')

// 该页面只验证 props、响应式样式和 emits，不读取资格，也绝不能接真实支付函数。
const previewNames: Record<PreviewKind, string> = {
  welcome: 'Welcome Gift',
  'gem-pass': '7-Day Gem Pass',
  'gem-reward': 'Gem reward',
  'weekly-pro': 'Weekly Pro',
  'welcome-banner': 'Web home banner',
  'welcome-card': 'Web store card',
  'check-in': 'Daily Check-In',
  'check-in-claimed': 'Daily Check-In (claimed)',
  'check-in-subscriber': 'Daily Check-In (subscriber)',
  'check-in-card': 'Check-In card',
  'check-in-card-claimed': 'Check-In card (claimed)',
  'check-in-card-subscriber': 'Check-In card (subscriber)'
}

const isInlinePreview = computed(() => (
  activePreview.value === 'welcome-banner'
  || activePreview.value === 'welcome-card'
))

const isCheckInCardPreview = computed(() => activePreview.value.startsWith('check-in-card'))
const isCheckInPreview = computed(() => (
  activePreview.value.startsWith('check-in') && !isCheckInCardPreview.value
))

const homeRoute = computed(() => ({
  name: 'home',
  params: route.params.lang ? { lang: route.params.lang } : {}
}))

const welcomeProps = computed(() => ({
  title: 'Welcome Gift',
  priceLabel: 'Only $0.99',
  gemsAmount: '300',
  gemsUnit: 'Gems',
  message: 'Top up your gems and keep chatting!',
  actionLabel: 'Claim Gift',
  closeLabel: 'Close Welcome Gift preview'
}))

const gemPassProps = computed(() => ({
  titleLead: '7-DAY',
  titleMain: 'GEM PASS',
  ribbonLabel: 'Exclusive to New Users',
  priceLabel: '$1.99',
  totalLabel: 'Total',
  gemsUnit: 'Gems',
  instantGems: 200,
  dailyGems: 60,
  days: 7,
  claimNowLabel: 'Claim Now',
  claimDailyLabel: 'Claim Daily',
  actionLabel: 'Use Now',
  closeLabel: 'Close 7-Day Gem Pass preview'
}))

const gemRewardProps = computed(() => ({
  instantGems: 200,
  dailyGems: 60,
  days: 7,
  rewardTitle: '',
  rewardDescription: '',
  closeLabel: 'Close Gem reward preview'
}))

const weeklyProProps = computed(() => ({
  title: 'Weekly Pro',
  priceLabel: '$2.99',
  periodLabel: '/ Week',
  benefits: [
    { key: 'messages', title: 'Unlimited', detail: 'Messages' },
    { key: 'replies', title: 'Unlimited', detail: 'Replies' },
    { key: 'gems', title: '100 Gems', detail: '(Instant)' }
  ],
  newUserLabel: 'Exclusive to New Users',
  actionLabel: 'Get Now',
  closeLabel: 'Close Weekly Pro preview'
}))

const welcomeBannerProps = computed(() => ({
  eyebrow: t('newUserOffers.exclusiveToNewUsers'),
  title: t('newUserOffers.welcomeGift'),
  priceLabel: `${t('newUserOffers.onlyPrice')} $0.99`,
  gemsAmount: '300',
  gemsUnit: t('newUserOffers.gems'),
  actionLabel: t('newUserOffers.claimGift')
}))

const welcomeCardProps = computed(() => ({
  productLabel: t('newUserOffers.welcomeGift'),
  priceLabel: '$0.99',
  gemsAmount: '300',
  gemsUnit: t('gems.gemsUnit'),
  originalGemsAmount: '100',
  actionLabel: t('newUserOffers.claimGift')
}))

// 签到预览：claimed/subscriber 用静态状态看视觉；check-in 接真实接口用于联调（本页仅非生产注册）。
const liveCheckIn = useCheckIn()

const checkInProps = computed(() => {
  if (activePreview.value === 'check-in-claimed') {
    return { day: 3, isReceive: true, subscriptionReward: 200, hasFullBenefits: false }
  }
  if (activePreview.value === 'check-in-subscriber') {
    return { day: 5, isReceive: false, subscriptionReward: 200, hasFullBenefits: true }
  }
  return {
    rewards: liveCheckIn.rewards.value,
    day: liveCheckIn.checkinState.value.day,
    isReceive: liveCheckIn.checkinState.value.isReceive,
    subscriptionReward: liveCheckIn.subscriptionReward.value,
    hasFullBenefits: liveCheckIn.hasFullBenefits.value,
    checkingIn: liveCheckIn.claiming.value
  }
})

// 卡片预览为纯视觉静态状态；真实接口由弹窗 live 入口与后续 GiftCenter 挂载承担。
const checkInCardProps = computed(() => {
  if (activePreview.value === 'check-in-card-claimed') {
    return { day: 3, isReceive: true, subscriptionReward: 200, hasFullBenefits: false }
  }
  if (activePreview.value === 'check-in-card-subscriber') {
    return { day: 5, isReceive: false, subscriptionReward: 200, hasFullBenefits: true }
  }
  return { day: 3, isReceive: false, subscriptionReward: 200, hasFullBenefits: false }
})

const handleCardClaimEvent = () => {
  lastEvent.value = `${previewNames[activePreview.value]} emitted claim. No check-in request was made.`
}

const handleCardGetMoreEvent = () => {
  lastEvent.value = `${previewNames[activePreview.value]} emitted getMore. No subscription flow was opened.`
}

// 预览操作只记录组件事件，状态文案用于人工确认“没有发起订单”。
const openPreview = (kind: PreviewKind) => {
  activePreview.value = kind
  isPreviewVisible.value = true
  const previewName = previewNames[kind]
  lastEvent.value = `The localized ${previewName} preview opened.`
}

const handleClose = () => {
  isPreviewVisible.value = false
  lastEvent.value = `${previewNames[activePreview.value]} emitted close. No business state changed.`
}

const handleAction = () => {
  isPreviewVisible.value = false
  lastEvent.value = `${previewNames[activePreview.value]} emitted its CTA event. No payment request was made.`
}

const handleInlineSelect = () => {
  lastEvent.value = `${previewNames[activePreview.value]} emitted select. No payment request was made.`
}

const handleCheckInEvent = () => {
  if (activePreview.value === 'check-in') {
    void liveCheckIn.claimCheckIn()
    lastEvent.value = `${previewNames[activePreview.value]} emitted checkin. Real claim request sent (dev preview).`
    return
  }
  lastEvent.value = `${previewNames[activePreview.value]} emitted checkin. No check-in request was made.`
}

const handleClaimMoreEvent = () => {
  // live 入口与生产行为一致（App.vue）：关闭并跳转 /store；静态预览仍只记录事件。
  if (activePreview.value === 'check-in') {
    router.push('/store')
    lastEvent.value = `${previewNames[activePreview.value]} emitted claimMore. Navigated to /store (dev preview).`
    return
  }
  lastEvent.value = `${previewNames[activePreview.value]} emitted claimMore. No subscription flow was opened.`
}
</script>

<style scoped>
.card-preview-host {
  max-width: 420px;
  margin: 24px auto 0;
  padding: 20px;
  box-sizing: border-box;
  border-radius: 20px;
  background: linear-gradient(to bottom, #332940, #0e031d);
}

.offer-preview-page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 80px 24px;
  background:
    radial-gradient(circle at top, rgba(117, 64, 170, 0.36), transparent 42%),
    #20182e;
  color: #fff;
  font-family: Arial, sans-serif;
}

.preview-panel {
  width: min(720px, 100%);
  box-sizing: border-box;
  margin: 0 auto;
  padding: 32px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 24px;
  background: rgba(24, 10, 42, 0.76);
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.32);
}

.preview-eyebrow {
  margin: 0 0 10px;
  color: #f4c680;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.preview-panel h1 {
  margin: 0;
  font-size: clamp(28px, 5vw, 46px);
}

.preview-description {
  max-width: 620px;
  margin: 16px 0 0;
  color: rgba(255, 255, 255, 0.72);
  font-size: 16px;
  line-height: 1.6;
}

.preview-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}

.preview-actions button,
.preview-actions a {
  display: inline-flex;
  min-height: 44px;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  padding: 10px 16px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  cursor: pointer;
  font: inherit;
  text-decoration: none;
}

.preview-actions button:hover,
.preview-actions a:hover {
  background: rgba(255, 255, 255, 0.14);
}

.preview-actions button:focus-visible,
.preview-actions a:focus-visible {
  outline: 2px solid #f4c680;
  outline-offset: 3px;
}

.preview-status {
  min-height: 24px;
  margin: 24px 0 0;
  color: #d9c8ef;
}

.inline-preview {
  width: min(1080px, 100%);
  box-sizing: border-box;
  margin: 30px auto 0;
}

.inline-preview__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 14px;
}

.inline-preview__header p,
.inline-preview__header h2 {
  margin: 0;
}

.inline-preview__header p {
  color: #c7b0dc;
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.inline-preview__header h2 {
  margin-top: 4px;
  font-size: 22px;
}

.inline-preview__header > span {
  color: rgba(255, 255, 255, 0.58);
  font-size: 13px;
}

.inline-preview__canvas {
  box-sizing: border-box;
  padding: 22px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
  background: #1d1d29;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.24);
}

.inline-preview__canvas--store {
  display: flex;
  justify-content: center;
  background:
    radial-gradient(circle at top, rgba(117, 64, 170, 0.16), transparent 54%),
    #1d1d29;
}

.inline-preview__store-card {
  width: min(240px, 100%);
}

@media (max-width: 539px) {
  .offer-preview-page {
    padding: 48px 16px;
  }

  .preview-panel {
    padding: 24px 18px;
    border-radius: 18px;
  }

  .preview-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .inline-preview {
    margin-top: 22px;
  }

  .inline-preview__header {
    align-items: flex-start;
    flex-direction: column;
    gap: 6px;
  }

  .inline-preview__canvas {
    padding: 12px;
    border-radius: 18px;
  }

  .inline-preview__store-card {
    width: min(170px, 100%);
  }
}
</style>

<template>
  <div class="checkin-overlay" role="dialog" aria-modal="true" :aria-label="t('checkIn.title')">
    <div class="checkin-content">
      <!-- Hero 区域：背景图 + 标题 -->
      <div class="hero">
        <img :src="backgroundArt" class="hero-bg" alt="" />
        <div class="title-wrap">
          <div class="title" :class="{ 'title--compact': isCompactTitle }">{{ titleText }}</div>
          <div class="subtitle" :class="{ 'subtitle--compact': isCompactSubtitle }">{{ subtitleText }}</div>
        </div>
      </div>

      <!-- 白色面板 -->
      <div class="panel">
        <div class="grid">
          <!-- 第 1-6 天：每格 1 列 -->
          <div
            v-for="i in 6"
            :key="i"
            class="cell"
            :class="{ passed: isPassed(i), today: isToday(i) }"
          >
            <div class="cell-header">
              <span class="cell-day-label">
                <span class="count">{{ i }}</span>
                <span class="day">{{ t('checkIn.day') }}</span>
              </span>
              <span class="base-reward">+{{ rewards[i - 1] }}</span>
            </div>
            <div class="cell-body">
              <template v-if="isPassed(i)">
                <img :src="getGemIcon(i, true)" class="gem-icon" alt="" />
                <img :src="rightIcon" class="check-icon" alt="" />
              </template>
              <template v-else>
                <img :src="getGemIcon(i, false)" class="gem-icon" alt="" />
              </template>
            </div>
            <div
              v-if="!isPassed(i)"
              class="subscription-reward"
              :class="{ 'subscription-reward--pro': hasActiveCheckinBonus }"
            >
              <img v-if="!hasActiveCheckinBonus" :src="crownIcon" class="crown-icon" alt="" />
              <span>+{{ displayedBonusReward }}</span>
            </div>
          </div>

          <!-- 第 7 天：占 2 列 -->
          <div
            class="cell cell-day7"
            :class="{ passed: isPassed(7), today: isToday(7) }"
          >
            <div class="cell-header">
              <span class="cell-day-label">
                <span class="count">7</span>
                <span class="day">{{ t('checkIn.day') }}</span>
              </span>
              <span class="base-reward">+{{ rewards[6] }}</span>
            </div>
            <div class="cell-body">
              <template v-if="isPassed(7)">
                <img :src="gemsGrayArt" class="gem-icon gem-icon-large" alt="" />
                <img :src="rightIcon" class="check-icon" alt="" />
              </template>
              <template v-else>
                <img :src="gemsColorArt" class="gem-icon gem-icon-large" alt="" />
              </template>
            </div>
            <div
              v-if="!isPassed(7)"
              class="subscription-reward"
              :class="{ 'subscription-reward--pro': hasActiveCheckinBonus }"
            >
              <img v-if="!hasActiveCheckinBonus" :src="crownIcon" class="crown-icon" alt="" />
              <span>+{{ displayedBonusReward }}</span>
            </div>
          </div>
        </div>

        <div class="action-area">
          <div
            v-if="!isReceive"
            class="checkin-actions"
            :class="{ 'checkin-actions--single': hasFullBenefits }"
          >
            <button type="button" class="primary-btn" :disabled="checkingIn" @click="emit('checkin')">
              <span class="primary-btn__text">{{ t('checkIn.action') }}</span>
              <span class="primary-btn__amount">+{{ checkInReward }}</span>
            </button>
            <button
              v-if="!hasFullBenefits"
              type="button"
              class="claim-more-btn"
              :disabled="checkingIn"
              @click="emit('claimMore')"
            >
              <span class="primary-btn__text">{{ t('checkIn.claimMore') }}</span>
              <span class="primary-btn__amount">+{{ claimMoreReward }}</span>
            </button>
          </div>
          <!-- 已签到：Web v1 不做推送激励，直接呈现已领取态 -->
          <button v-else type="button" class="primary-btn primary-btn--post-checkin" disabled>
            <span class="primary-btn__text">{{ t('checkIn.claimed') }}</span>
          </button>
        </div>
        <p class="tip">{{ t('checkIn.rewardsOnlyToday') }}</p>
      </div>

      <!-- 关闭按钮 -->
      <button type="button" class="bottom-delete" :aria-label="t('common.close')" @click="emit('close')">
        <img :src="deleteIcon" class="delete-icon" alt="" />
      </button>
    </div>
  </div>
</template>

<script lang="ts">
// defineProps 默认值会提升到模块作用域，常量必须放在独立普通 script 块中。
const DEFAULT_REWARDS = [5, 10, 15, 20, 25, 30, 50]
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
// 宝石图统一为商城 store 同款素材；灰色态是对应的去背 _s 变体，避免与商城画风不一致。
import gemColorArt from '@/assets/images/subscribe/multi_gems7.png'
import gemsColorArt from '@/assets/images/subscribe/multi_gems8.png'
import gemGrayArt from '@/assets/images/subscribe/multi_gems7_s.webp'
import gemsGrayArt from '@/assets/images/subscribe/multi_gems8_s.webp'
import backgroundArt from '@/assets/images/checkin/checkin_background.png'
import deleteIcon from '@/assets/images/checkin/checkin_delete.png'
import crownIcon from '@/assets/images/checkin/checkin_crown.png'
import rightIcon from '@/assets/images/checkin/checkin_right.png'

const props = withDefaults(defineProps<{
  rewards?: number[]
  day?: number
  isReceive?: boolean
  subscriptionReward?: number
  habitCardReward?: number
  hasFullBenefits?: boolean
  checkingIn?: boolean
}>(), {
  rewards: () => [...DEFAULT_REWARDS],
  day: 0,
  isReceive: false,
  subscriptionReward: 200,
  habitCardReward: 0,
  hasFullBenefits: false,
  checkingIn: false
})

const emit = defineEmits<{
  close: []
  checkin: []
  claimMore: []
}>()

const { t } = useI18n()
const titleText = computed(() => t('checkIn.title'))
const subtitleText = computed(() => t('checkIn.subtitle'))
// Hero 的可用文字区固定；长语言缩小一级，极端文案再由省略号兜底。
const isCompactTitle = computed(() => Array.from(titleText.value).length > 16)
const isCompactSubtitle = computed(() => Array.from(subtitleText.value).length > 24)

const rewards = computed(() => (
  // 远程配置可能下发残缺数组，不足 7 天时用默认值补齐对应天。
  DEFAULT_REWARDS.map((fallback, index) => {
    const value = Number(props.rewards?.[index])
    return Number.isFinite(value) && value > 0 ? value : fallback
  })
))

// 天数 1-6 用小宝石，第 7 天用大礼盒；已领取用灰色态。
const getGemIcon = (day: number, passed: boolean): string => (
  passed ? gemGrayArt : gemColorArt
)

const isPassed = (i: number) => {
  const day = Number(props.day || 0)
  if (day <= 0) return false
  return props.isReceive ? i <= day : i < day
}

const isToday = (i: number) => {
  const day = Number(props.day || 0)
  if (day <= 0) return i === 1
  return !props.isReceive && i === day
}

// 订阅加成仅为前端展示，实际到账以后端签到响应为准。
const activeCheckinBonus = computed(() => (
  (props.hasFullBenefits ? props.subscriptionReward : 0) + props.habitCardReward
))
const hasActiveCheckinBonus = computed(() => activeCheckinBonus.value > 0)
const displayedBonusReward = computed(() => (
  hasActiveCheckinBonus.value ? activeCheckinBonus.value : props.subscriptionReward
))

const currentBaseReward = computed(() => {
  const day = Math.min(7, Math.max(1, Number(props.day || 1)))
  return rewards.value[day - 1]
})

const checkInReward = computed(() => (
  currentBaseReward.value + activeCheckinBonus.value
))

const claimMoreReward = computed(() => (
  currentBaseReward.value + props.subscriptionReward + props.habitCardReward
))
</script>

<style scoped>
.checkin-overlay {
  --checkin-unit: 1px;
  position: fixed;
  inset: 0;
  z-index: 100100;
  display: grid;
  place-items: center;
  padding: 16px;
  box-sizing: border-box;
  background: rgba(0, 0, 0, 0.8);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.checkin-content {
  width: min(calc(var(--checkin-unit) * 290), 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  margin: auto;
}

.hero {
  position: relative;
  width: 100%;
  left: calc(var(--checkin-unit) * 13);
}

.hero-bg {
  display: block;
  width: 100%;
  height: auto;
  object-fit: contain;
  position: relative;
  z-index: 1;
}

.title-wrap {
  position: absolute;
  top: calc(var(--checkin-unit) * 32);
  left: calc(var(--checkin-unit) * 18);
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 0;
  /* 背景右上角有镂空，RTL 文案也固定左对齐，避免落到深色遮罩上。 */
  text-align: left;
  width: calc(100% - var(--checkin-unit) * 82);
  max-width: calc(100% - var(--checkin-unit) * 82);
  min-width: 0;
  overflow: hidden;
}

.title,
.subtitle {
  display: block;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.title {
  font-family: Arial, sans-serif;
  font-weight: 900;
  font-size: calc(var(--checkin-unit) * 17);
  line-height: 1.2;
  color: #000000;
}

.title--compact {
  font-size: calc(var(--checkin-unit) * 15);
}

.subtitle {
  font-family: Arial, "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Helvetica, sans-serif;
  font-weight: 400;
  font-size: calc(var(--checkin-unit) * 11);
  line-height: 1.2;
  color: #595959;
}

.subtitle--compact {
  font-size: calc(var(--checkin-unit) * 10);
}

/* === 白色面板 === */
.panel {
  margin-top: calc(var(--checkin-unit) * -106);
  width: calc(var(--checkin-unit) * 290);
  background: #FEFFFF;
  border-radius: calc(var(--checkin-unit) * 24);
  padding: calc(var(--checkin-unit) * 21) calc(var(--checkin-unit) * 15) calc(var(--checkin-unit) * 16);
  box-sizing: border-box;
  position: relative;
  z-index: 2;
  box-shadow: 0 calc(var(--checkin-unit) * 4) calc(var(--checkin-unit) * 20) rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* === 7天网格 === */
.grid {
  width: calc(var(--checkin-unit) * 260);
  display: grid;
  grid-template-columns: repeat(4, calc(var(--checkin-unit) * 62));
  grid-auto-rows: calc(var(--checkin-unit) * 83);
  gap: calc(var(--checkin-unit) * 4);
}

/* === 单格 === */
/* 色系对齐商城 store1：奶油底衬托蓝钻，避免原紫色系与商城画风冲突。 */
.cell {
  width: calc(var(--checkin-unit) * 62);
  height: calc(var(--checkin-unit) * 83);
  background: #FFFAEE;
  border: 0;
  border-radius: calc(var(--checkin-unit) * 7);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: calc(var(--checkin-unit) * 1);
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
}

/* 第 7 天：占满最后 2 列 */
.cell-day7 {
  grid-column: 3 / span 2;
  width: calc(var(--checkin-unit) * 128);
  height: calc(var(--checkin-unit) * 83);
  background: linear-gradient(180deg, #798DF7 0%, #B1C3FF 100%);
  overflow: visible;
  isolation: isolate;
}

/* 放射光使用设计资源独立叠放；素材已包含透明度，不再二次压暗。 */
.cell-day7::before {
  content: "";
  position: absolute;
  inset: calc(var(--checkin-unit) * 1);
  border-radius: calc(var(--checkin-unit) * 6);
  background: url("../../assets/images/checkin/checkin_popup_rays.png") center calc(var(--checkin-unit) * -14) / calc(var(--checkin-unit) * 119) calc(var(--checkin-unit) * 119) no-repeat;
  pointer-events: none;
  z-index: 0;
}

.cell-day7 .cell-body {
  z-index: 1;
}

.cell-day7 .count {
  font-size: calc(var(--checkin-unit) * 18);
  color: #FFFFFF;
}

.cell-day7:not(.today):not(.passed) .base-reward {
  color: #FFFFFF;
}

/* 已领取状态：灰色背景 */
.cell.passed {
  background: #F0F0F0;
}

/* 当天未领取：商城强调色青色高亮边框 */
.cell.today {
  background: #FFFFFF;
  border: calc(var(--checkin-unit) * 1) solid #48E1F9;
  padding: 0;
}

.cell-day7.today .count {
  color: #B0B0C0;
}

/* === 单格头部：天数与基础奖励 === */
.cell-header {
  width: 100%;
  height: calc(var(--checkin-unit) * 20);
  padding: calc(var(--checkin-unit) * 4) calc(var(--checkin-unit) * 5) 0;
  box-sizing: border-box;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  line-height: 1;
  position: relative;
  z-index: 2;
}

.cell-day-label {
  display: inline-flex;
  align-items: flex-start;
  gap: calc(var(--checkin-unit) * 1);
}

.count {
  font-family: "Hansief", Arial, "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Helvetica, sans-serif;
  font-weight: 400;
  font-size: calc(var(--checkin-unit) * 17);
  color: #B0B0C0;
}

.day {
  font-family: "Hansief", Arial, "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Helvetica, sans-serif;
  font-weight: 400;
  font-size: calc(var(--checkin-unit) * 8);
  line-height: 1;
  letter-spacing: 0;
  color: #B1C3FF;
  margin-top: calc(var(--checkin-unit) * 2);
}

.base-reward {
  height: calc(var(--checkin-unit) * 15);
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  font-family: "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Arial, sans-serif;
  font-weight: 590;
  font-style: italic;
  font-size: calc(var(--checkin-unit) * 10);
  line-height: 1;
  letter-spacing: 0;
  color: #798DF7;
  white-space: nowrap;
}

/* === 单格中部：奖励图片 === */
.cell-body {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding-bottom: calc(var(--checkin-unit) * 25);
  box-sizing: border-box;
}

.gem-icon {
  width: calc(var(--checkin-unit) * 48);
  height: calc(var(--checkin-unit) * 38);
  object-fit: contain;
}

.gem-icon-large {
  position: absolute;
  width: calc(var(--checkin-unit) * 60);
  height: calc(var(--checkin-unit) * 66);
  bottom: calc(var(--checkin-unit) * 21);
  object-fit: contain;
}

/* 已领取勾选图标：商城素材主体占满画布，下移到预留的底部区域，避免压住宝石（对齐 iOS 观感）。 */
.check-icon {
  position: absolute;
  bottom: calc(var(--checkin-unit) * 12);
  width: calc(var(--checkin-unit) * 14);
  height: calc(var(--checkin-unit) * 12);
  object-fit: contain;
  z-index: 2;
}

/* === 单格底部：订阅奖励 === */
.subscription-reward {
  position: absolute;
  left: calc(var(--checkin-unit) * 1);
  right: calc(var(--checkin-unit) * 1);
  bottom: calc(var(--checkin-unit) * 1);
  width: auto;
  height: calc(var(--checkin-unit) * 25);
  /* 商城 enjoy-btn 同款浅粉渐变，但粉色色标移入元素范围（0% 起），
     与奶油格子底 #FFFAEE 保持可区分；暖底保住暗红皇冠素材不打架。 */
  background: linear-gradient(125deg, #F5BDF1 0%, #FBE4F5 100%);
  border-radius: calc(var(--checkin-unit) * 6);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: calc(var(--checkin-unit) * 4);
  box-sizing: border-box;
  z-index: 3;
}

/* 当天的 calc(var(--checkin-unit) * 1) 间距由真实黄边占据，奖励条直接贴合边框内沿。 */
.cell.today .subscription-reward {
  left: 0;
  right: 0;
  bottom: 0;
}

/* 会员已拥有额外奖励，使用普通文本；皇冠渐变卡只承担非会员权益提示。 */
.subscription-reward--pro {
  height: calc(var(--checkin-unit) * 18);
  background: transparent;
  border-radius: 0;
}

.crown-icon {
  width: calc(var(--checkin-unit) * 13);
  height: calc(var(--checkin-unit) * 11);
  object-fit: contain;
}

.subscription-reward span {
  min-width: calc(var(--checkin-unit) * 28);
  height: calc(var(--checkin-unit) * 15);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Arial, sans-serif;
  font-weight: 870;
  font-stretch: condensed;
  font-size: calc(var(--checkin-unit) * 12);
  line-height: 1;
  letter-spacing: 0;
  color: #94383A;
}

.subscription-reward--pro span {
  font-size: calc(var(--checkin-unit) * 12);
  line-height: 1;
}

/* === 签到按钮 === */
.primary-btn,
.claim-more-btn {
  height: calc(var(--checkin-unit) * 40);
  border: none;
  cursor: pointer;
  font-family: "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Arial, sans-serif;
  font-size: calc(var(--checkin-unit) * 13);
  line-height: 1;
  letter-spacing: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: calc(var(--checkin-unit) * 4);
  box-sizing: border-box;
  white-space: nowrap;
  min-width: 0;
  overflow: hidden;
}

.primary-btn {
  width: calc(var(--checkin-unit) * 128);
  border-radius: calc(var(--checkin-unit) * 20.5);
  /* 商城价格条同款奶油→青渐变，左上→右下对角线方向。 */
  background: linear-gradient(135deg, #FFFAEE, #FFFAEE 50%, #48E1F9);
  color: #1D1D29;
}

.claim-more-btn {
  width: calc(var(--checkin-unit) * 128);
  border-radius: calc(var(--checkin-unit) * 28);
  background: linear-gradient(135deg, #814FFF 0%, #48E1F9 100%);
  color: #FFFFFF;
}

.primary-btn__text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 400;
  line-height: 1;
}

.primary-btn__amount {
  flex-shrink: 0;
  font-weight: 870;
  font-stretch: condensed;
  line-height: 1;
}

.checkin-actions {
  width: calc(var(--checkin-unit) * 260);
  display: flex;
  align-items: center;
  gap: calc(var(--checkin-unit) * 4);
}

.checkin-actions--single {
  width: calc(var(--checkin-unit) * 260);
}

.checkin-actions--single .primary-btn,
.primary-btn--post-checkin {
  width: calc(var(--checkin-unit) * 260);
}

.primary-btn--post-checkin .primary-btn__text {
  font-weight: 600;
}

.action-area {
  width: calc(var(--checkin-unit) * 260);
  margin-top: calc(var(--checkin-unit) * 19);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  position: relative;
  z-index: 1;
}

.primary-btn:disabled {
  background: #DADADA;
  color: #A3A3A3;
  cursor: default;
}

.claim-more-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.tip {
  width: calc(var(--checkin-unit) * 260);
  margin: calc(var(--checkin-unit) * 10) 0 0;
  text-align: center;
  font-family: Arial, "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Helvetica, sans-serif;
  font-weight: 400;
  font-size: calc(var(--checkin-unit) * 8);
  line-height: 1;
  letter-spacing: 0.02em;
  color: #818181;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* === 关闭按钮 === */
.bottom-delete {
  margin-top: calc(var(--checkin-unit) * 20);
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  padding: calc(var(--checkin-unit) * 3);
  cursor: pointer;
}

.delete-icon {
  width: calc(var(--checkin-unit) * 38);
  height: calc(var(--checkin-unit) * 38);
  object-fit: contain;
  opacity: 0.8;
}

/* 窄屏保证 calc(var(--checkin-unit) * 290) 面板完整显示 */
@media (max-width: 340px) {
  .checkin-overlay {
    padding: calc(var(--checkin-unit) * 8);
  }
}
/* 独立于全站 rem：桌面适度放大；低高度窗口保留手机尺寸与滚动空间。 */
@media (min-width: 540px) and (min-height: 640px) {
  .checkin-overlay {
    --checkin-unit: 1.2px;
  }
}

@media (min-width: 1024px) and (min-height: 760px) {
  .checkin-overlay {
    --checkin-unit: 1.4px;
  }
}
</style>

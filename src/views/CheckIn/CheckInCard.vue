<template>
  <div class="checkin-card">
    <!-- 标题 -->
    <div class="card-title">{{ t('checkIn.title') }}</div>

    <!-- 7 天奖励格 -->
    <div class="days-row">
      <div
        v-for="i in 7"
        :key="i"
        class="day-cell"
        :class="{ passed: isPassed(i), today: isToday(i), seventh: i === 7 }"
      >
        <div class="base-reward">x{{ rewards[i - 1] }}</div>

        <div class="icon-wrap">
          <img :src="getDayIcon(i, isPassed(i))" class="day-icon" alt="" />
        </div>

        <div class="subscription-reward">
          <img v-if="isPassed(i)" :src="rightIcon" class="check-icon" alt="" />
          <template v-else>
            <img v-if="!hasActiveCheckinBonus" :src="crownIcon" class="crown-icon" alt="" />
            <span>+{{ displayedBonusReward }}</span>
          </template>
        </div>
      </div>
    </div>

    <!-- Day 标签行 -->
    <div class="day-labels-row">
      <div v-for="i in 7" :key="i" class="day-label">{{ t('checkIn.dayLabel', { count: i }) }}</div>
    </div>

    <!-- 底部按钮行 -->
    <div class="btn-row">
      <button
        type="button"
        class="btn-claim"
        :class="{ claimed: isReceive, full: hasFullBenefits }"
        :disabled="isReceive || claiming"
        @click="emit('claim')"
      >
        <span class="text">{{ isReceive ? t('checkIn.claimed') : t('checkIn.claim') }}</span>
      </button>

      <!-- Get More PRO 按钮：拥有完整会员权益时隐藏 -->
      <button v-if="!hasFullBenefits" type="button" class="btn-pro" :disabled="claiming" @click="emit('getMore')">
        <span class="btn-pro-text">{{ t('checkIn.getMore') }}</span>
        <span class="btn-pro-badge">{{ t('checkIn.pro') }}</span>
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
// 宝石图与签到弹窗统一为商城 store 同款素材；灰色态为去背 _s 变体。
import gemColorArt from '@/assets/images/subscribe/multi_gems7.png'
import gemsColorArt from '@/assets/images/subscribe/multi_gems8.png'
import gemGrayArt from '@/assets/images/subscribe/multi_gems7_s.webp'
import gemsGrayArt from '@/assets/images/subscribe/multi_gems8_s.webp'
import crownIcon from '@/assets/images/checkin/checkin_crown.png'
import rightIcon from '@/assets/images/checkin/checkin_right.png'

const props = withDefaults(defineProps<{
  rewards?: number[]
  day?: number
  isReceive?: boolean
  subscriptionReward?: number
  habitCardReward?: number
  hasFullBenefits?: boolean
  claiming?: boolean
}>(), {
  rewards: () => [...DEFAULT_REWARDS],
  day: 0,
  isReceive: false,
  subscriptionReward: 200,
  habitCardReward: 0,
  hasFullBenefits: false,
  claiming: false
})

const emit = defineEmits<{
  claim: []
  getMore: []
}>()

const { t } = useI18n()

const rewards = computed(() => (
  // 远程配置可能下发残缺数组，不足 7 天时用默认值补齐对应天。
  DEFAULT_REWARDS.map((fallback, index) => {
    const value = Number(props.rewards?.[index])
    return Number.isFinite(value) && value > 0 ? value : fallback
  })
))

// 天数 1-6 用钻石堆，第 7 天用宝箱；已领取用灰色态。
const getDayIcon = (day: number, passed: boolean): string => {
  if (day <= 6) return passed ? gemGrayArt : gemColorArt
  return passed ? gemsGrayArt : gemsColorArt
}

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
</script>

<style scoped>
/* === 卡片容器：深色面板内嵌，描边呼应福利中心面板紫 === */
.checkin-card {
  width: 100%;
  direction: ltr;
  text-align: start;
  background: #161616;
  border: 1px solid rgba(148, 131, 255, 0.35);
  border-radius: 10px;
  padding: 14px 12px 12px;
  box-sizing: border-box;
}

/* === 标题 === */
.card-title {
  font-family: Arial, "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Helvetica, sans-serif;
  font-weight: 600;
  font-size: 15px;
  color: #ffffff;
  margin-bottom: 12px;
}

/* === 7天格子行 === */
.days-row {
  display: flex;
  gap: 5px;
  width: 100%;
  justify-content: space-between;
  margin-bottom: 9px;
}

/* === 单个格子：色系与签到弹窗一致（商城 store 奶油/青/蓝） === */
.day-cell {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 64px;
  background: #FFFAEE;
  border-radius: 9px;
  border: 1px solid transparent;
  padding: 3px 0 0;
  box-sizing: border-box;
  min-width: 0;
  overflow: hidden;
}

/* 已领取：灰色 */
.day-cell.passed {
  background: #F0F0F0;
  border-color: transparent;
}

.day-cell.seventh {
  background: linear-gradient(180deg, #798DF7 0%, #B1C3FF 100%);
  /* 从透明边框外沿绘制，避免渐变末端在顶部回卷成亮缝。 */
  background-origin: border-box;
  background-repeat: no-repeat;
  border-color: transparent;
}

.day-cell.seventh.passed {
  background: #F0F0F0;
}

/* 当天：商城强调色青色高亮边框 */
.day-cell.today,
.day-cell.seventh.today {
  background: #FFFFFF;
  border-color: #48E1F9;
}

/* === 基础奖励 === */
.base-reward {
  width: 100%;
  height: 13px;
  padding-right: 4px;
  box-sizing: border-box;
  text-align: right;
  color: #798DF7;
  font-size: 10px;
  font-weight: 590;
  font-style: italic;
  line-height: 1;
}

.day-cell.seventh .base-reward {
  color: #FFFFFF;
}

.day-cell.passed .base-reward {
  color: #9A9A9A;
}

.day-cell.seventh.today .base-reward {
  color: #B0B0C0;
}

/* === 图标区域 === */
.icon-wrap {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 29px;
}

.day-icon {
  width: 32px;
  height: 25px;
  object-fit: contain;
}

.day-cell.seventh .day-icon {
  width: 29px;
  height: 32px;
  transform: translateY(-2px);
}

.check-icon {
  width: 13px;
  height: 11px;
  object-fit: contain;
}

/* === 订阅奖励 / 已领取勾选：浅粉渐变与弹窗一致（粉色色标移入元素范围），
   与奶油格子底保持区分，保住暗红皇冠素材 === */
.subscription-reward {
  position: relative;
  width: 100%;
  height: 19px;
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  background: linear-gradient(125deg, #F5BDF1 0%, #FBE4F5 100%);
  color: #94383A;
}

.subscription-reward span {
  font-family: Arial, "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Helvetica, sans-serif;
  font-weight: 870;
  font-size: 12px;
  color: #94383A;
  line-height: 1;
}

.day-cell.passed .subscription-reward {
  background: transparent;
}

/* 皇冠压在奖励条左上缘，不参与 +200 文案的居中布局。 */
.crown-icon {
  position: absolute;
  top: -2px;
  left: 3px;
  width: 7.22px;
  height: 6.11px;
  object-fit: contain;
  transform: rotate(-16.75deg);
}

/* === Day 标签行 === */
.day-labels-row {
  display: flex;
  gap: 5px;
  width: 100%;
  justify-content: space-between;
  margin-bottom: 12px;
}

.day-label {
  flex: 1;
  text-align: center;
  font-family: Arial, "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Helvetica, sans-serif;
  font-weight: 400;
  font-size: 12px;
  color: #9A9A9A;
  min-width: 0;
}

/* === 底部按钮行 === */
.btn-row {
  display: flex;
  gap: 4px;
  width: 100%;
}

/* Claim 按钮：深色卡片上用商城强调色青色描边 */
.btn-claim {
  flex: 1;
  height: 34px;
  border: 1px solid #48E1F9;
  border-radius: 17px;
  font-family: Arial, "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Helvetica, sans-serif;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: opacity 0.2s;
  background: transparent;
}

.btn-claim .text {
  color: #48E1F9;
}

.btn-claim.full {
  flex: unset;
  width: 100%;
}

.btn-claim.claimed .text,
.btn-claim:disabled .text {
  color: #4C4C4C;
}

.btn-claim.claimed,
.btn-claim:disabled {
  border-color: #2F2F2F;
}

/* Get More PRO 按钮：渐变描边改用商城蓝紫→青 */
.btn-pro {
  flex: 1;
  height: 34px;
  border: 0.5px solid transparent;
  border-radius: 17px;
  background:
    linear-gradient(#161616, #161616) padding-box,
    linear-gradient(104.79deg, #814FFF 9.59%, #48E1F9 100.83%) border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 0 10px;
  cursor: pointer;
}

.btn-pro:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-pro-text {
  font-family: Arial, "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Helvetica, sans-serif;
  font-weight: 600;
  font-size: 14px;
  line-height: 1;
  letter-spacing: 0;
  background: linear-gradient(104.79deg, #814FFF 9.59%, #48E1F9 100.83%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.btn-pro-badge {
  min-height: 17px;
  padding: 2px 8px;
  box-sizing: border-box;
  border-radius: 999px;
  background: linear-gradient(133deg, #F5BDF1 -46%, #FEFBF2 30%);
  color: #94383A;
  font-family: Arial, "SF Pro Text", "SF Pro Icons", "Helvetica Neue", Helvetica, sans-serif;
  font-weight: 600;
  font-size: 12px;
  line-height: 1;
  text-transform: uppercase;
}
</style>

<!--
  RTL 覆盖必须放在非 scoped 样式里：scoped 块中的 :global([dir="rtl"]) .xxx
  会被 Vue 编译成 `[dir="rtl"] { ... }`，后半段选择器直接丢失，
  规则会作用到 <html> 上（此前给 html 加了 4px padding，整个页面都会偏移）。
-->
<style lang="scss">
html[dir="rtl"] .checkin-card {
  direction: rtl;
  text-align: right;
}

html[dir="rtl"] .checkin-card .days-row,
html[dir="rtl"] .checkin-card .day-labels-row {
  direction: rtl;
}

html[dir="rtl"] .checkin-card .base-reward {
  padding-right: 0;
  padding-left: 4px;
  text-align: left;
}

html[dir="rtl"] .checkin-card .btn-row {
  direction: rtl;
}

html[dir="rtl"] .checkin-card .btn-claim,
html[dir="rtl"] .checkin-card .btn-pro {
  font-family: inherit;
}

html[dir="rtl"] .checkin-card .btn-pro-badge {
  text-transform: none;
}
</style>



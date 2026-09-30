<template>
  <div class="reward-overlay">
    <section
      :class="['reward-card', { 'reward-card--compact-copy': usesCompactCopy }]"
      role="dialog"
      aria-modal="true"
      :aria-label="resolvedRewardTitle"
    >
      <img class="reward-card__glow" :src="glowImage" alt="" />

      <p class="reward-card__amount" :aria-label="`+${resolvedInstantGems}`">
        <span class="reward-card__amount-content" aria-hidden="true">
          <span>+</span><span>{{ resolvedInstantGems }}</span>
        </span>
      </p>

      <img class="reward-card__chest" :src="gemEnvelope" alt="" />
      <h1>{{ resolvedRewardTitle }}</h1>
      <p class="reward-card__description">{{ resolvedRewardDescription }}</p>

      <button
        class="offer-close"
        type="button"
        :aria-label="resolvedCloseLabel"
        @click="emit('close')"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M5 5 19 19M19 5 5 19" />
        </svg>
      </button>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import glowImage from '@/assets/images/new-user-offers/gem-reward-glow.webp'
import gemEnvelope from '@/assets/images/new-user-offers/gem-reward-envelope.webp'

const props = withDefaults(defineProps<{
  instantGems?: number
  dailyGems?: number
  days?: number
  rewardTitle?: string
  rewardDescription?: string
  closeLabel?: string
}>(), {
  instantGems: 200,
  dailyGems: 60,
  days: 7,
  rewardTitle: '',
  rewardDescription: '',
  closeLabel: 'Close'
})

const normalizeCopy = (value: string, fallback: string) => value.trim() || fallback
const normalizeAmount = (value: number, fallback: number) => (
  Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : fallback
)
const copyLength = (value: string) => Array.from(value.trim()).length

const resolvedInstantGems = computed(() => normalizeAmount(props.instantGems, 200))
const resolvedDailyGems = computed(() => normalizeAmount(props.dailyGems, 60))
const resolvedDays = computed(() => normalizeAmount(props.days, 7))
const resolvedRewardTitle = computed(() => normalizeCopy(
  props.rewardTitle,
  `Receive ${resolvedInstantGems.value} gems!`
))
const resolvedRewardDescription = computed(() => normalizeCopy(
  props.rewardDescription,
  `You can also claim ${resolvedDailyGems.value} gems every day for these ${resolvedDays.value} days!`
))
const resolvedCloseLabel = computed(() => normalizeCopy(props.closeLabel, 'Close'))
// 到账图占用了固定构图空间，长标题或说明需提前切换紧凑版，避免压住信封素材。
const usesCompactCopy = computed(() => (
  copyLength(resolvedRewardTitle.value) > 22
  || copyLength(resolvedRewardDescription.value) > 72
))

const emit = defineEmits<{
  close: []
}>()
</script>

<style scoped>
.reward-overlay {
  position: fixed;
  inset: 0;
  z-index: 100100;
  display: flex;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 16px;
  background: rgba(3, 3, 3, 0.82);
  color: #fff;
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
}

.reward-card {
  position: relative;
  width: min(339px, calc(100vw - 32px));
  aspect-ratio: 1;
  flex-shrink: 0;
  transform: translateY(-29.5px);
  text-align: center;
}

.reward-card__glow {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.reward-card__amount {
  position: absolute;
  top: 23%;
  left: 54.9%;
  z-index: 1;
  display: flex;
  width: 20%;
  height: 11%;
  align-items: flex-start;
  justify-content: flex-end;
  margin: 0;
  color: #fff;
  font-family: 'Arial Rounded MT Bold', 'SF Pro Rounded', Arial, sans-serif;
  font-size: clamp(26px, 8vw, 30px);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.01em;
}

.reward-card__amount-content {
  display: flex;
  align-items: baseline;
  transform: scaleX(0.9147);
  transform-origin: right top;
}

.reward-card__amount-content span + span {
  font-size: clamp(22px, 7vw, 26px);
}

.reward-card__chest {
  position: absolute;
  top: 29.5%;
  left: 29.5%;
  z-index: 1;
  width: 41.3%;
  aspect-ratio: 1;
  object-fit: contain;
  filter: drop-shadow(0 22px 24px rgba(26, 2, 34, 0.6));
}

.reward-card h1 {
  position: absolute;
  top: 69.3%;
  left: 50%;
  z-index: 1;
  width: 80%;
  margin: 0;
  transform: translateX(-50%) scaleX(0.86);
  color: #fff;
  font-size: clamp(20px, 6.4vw, 24px);
  font-weight: 760;
  line-height: 1;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.reward-card__description {
  position: absolute;
  top: 78.2%;
  left: 50%;
  z-index: 1;
  width: 65.2%;
  margin: 0;
  transform: translateX(-50%);
  color: #fff;
  font-size: clamp(10.5px, 3.2vw, 12px);
  font-style: italic;
  line-height: 1.33;
}

.offer-close {
  position: absolute;
  top: 91.7%;
  left: 50%;
  z-index: 2;
  display: grid;
  width: 24px;
  height: 24px;
  padding: 0;
  transform: translateX(-50%);
  place-items: center;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.offer-close svg {
  width: 24px;
  height: 24px;
  overflow: visible;
  fill: none;
  stroke: #fff;
  stroke-width: 1.5px;
  opacity: 0.6;
}

.offer-close:focus-visible {
  border-radius: 50%;
  outline: 2px solid #fff;
  outline-offset: 3px;
}

.reward-card--compact-copy h1 {
  top: 66%;
  width: 82%;
  transform: translateX(-50%);
  font-size: clamp(17px, 5.4vw, 20px);
  line-height: 1.08;
  text-wrap: balance;
  white-space: normal;
}

.reward-card--compact-copy .reward-card__description {
  top: 80%;
  width: 76%;
  font-size: clamp(9.5px, 2.95vw, 11px);
  line-height: 1.25;
}

.reward-card--compact-copy .offer-close {
  top: 94%;
}

@media (max-height: 620px) {
  .reward-card {
    width: min(310px, calc(100vw - 32px), calc(100dvh - 48px));
    transform: none;
  }
}
</style>

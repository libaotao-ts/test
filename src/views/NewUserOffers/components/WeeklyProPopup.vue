<template>
  <div class="weekly-overlay">
    <section
      :class="[
        'weekly-card',
        {
          'weekly-card--compact-copy': usesCompactChrome,
          'weekly-card--extra-compact-copy': usesExtraCompactChrome
        }
      ]"
      role="dialog"
      aria-modal="true"
      :aria-label="resolvedTitle"
    >
      <img class="weekly-card__glow" :src="glowImage" alt="" />
      <div class="weekly-card__surface" aria-hidden="true"></div>
      <img class="weekly-card__ticket-backdrop" :src="ticketBackdropImage" alt="" />
      <img class="weekly-card__ticket" :src="ticketImage" :alt="resolvedTitle" />

      <button
        class="offer-close"
        type="button"
        :aria-label="resolvedCloseLabel"
        @click="emit('close')"
      >
        <img :src="closeIcon" alt="" />
      </button>

      <div class="weekly-card__content">
        <div class="weekly-card__price-row">
          <p class="weekly-card__price">{{ resolvedPriceLabel }}</p>
          <span>{{ resolvedPeriodLabel }}</span>
        </div>

        <div class="weekly-benefits">
          <article
            v-for="benefit in resolvedBenefits"
            :key="benefit.key"
            :class="{
              'weekly-benefit--compact': benefit.copyMode === 'compact',
              'weekly-benefit--extra-compact': benefit.copyMode === 'extra-compact'
            }"
          >
            <span class="weekly-benefit__icon" aria-hidden="true">
              <img :src="benefit.icon" alt="" />
            </span>
            <span class="weekly-benefit__copy">
              <strong>{{ benefit.title }}</strong>
              <span v-if="benefit.detail" class="weekly-benefit__detail">
                {{ benefit.detail }}
              </span>
            </span>
          </article>
        </div>

        <button class="weekly-card__action" type="button" @click="emit('action')">
          <span class="weekly-card__action-text">{{ resolvedActionLabel }}</span>
        </button>
        <span class="new-user-label">
          <span class="new-user-label__text">{{ resolvedNewUserLabel }}</span>
        </span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import gemIcon from '@/assets/images/new-user-offers/checkin_popup_gems.png'
import glowImage from '@/assets/images/new-user-offers/offer-glow-wide.webp'
import inspirationIcon from '@/assets/images/new-user-offers/inspiration_pro.png'
import messageIcon from '@/assets/images/new-user-offers/message_pro.png'
import closeIcon from '@/assets/images/new-user-offers/weekly-pro-close.webp'
import ticketBackdropImage from '@/assets/images/new-user-offers/weekly-pro-ticket-backdrop.webp'
import ticketImage from '@/assets/images/new-user-offers/weekly-pro-ticket.webp'

interface WeeklyProBenefitInput {
  key?: string
  icon?: string
  title?: string
  detail?: string
}

interface WeeklyProBenefit {
  key: string
  icon: string
  title: string
  detail: string
  copyMode: 'regular' | 'compact' | 'extra-compact'
}

const props = withDefaults(defineProps<{
  title?: string
  priceLabel?: string
  periodLabel?: string
  benefits?: WeeklyProBenefitInput[]
  newUserLabel?: string
  actionLabel?: string
  closeLabel?: string
}>(), {
  title: 'Weekly Pro',
  priceLabel: '$2.99',
  periodLabel: '/ Week',
  benefits: () => [],
  newUserLabel: 'Exclusive to New Users',
  actionLabel: 'Get Now',
  closeLabel: 'Close'
})

const emit = defineEmits<{
  close: []
  action: []
}>()

const normalizeCopy = (value: string | undefined, fallback: string) => (
  value?.trim() || fallback
)
const normalizeDetail = (value: string | undefined, fallback: string) => (
  typeof value === 'string' ? value.trim() : fallback
)

const resolvedTitle = computed(() => normalizeCopy(props.title, 'Weekly Pro'))
const resolvedPriceLabel = computed(() => normalizeCopy(props.priceLabel, '$2.99'))
const resolvedPeriodLabel = computed(() => normalizeCopy(props.periodLabel, '/ Week'))
const resolvedNewUserLabel = computed(() => normalizeCopy(
  props.newUserLabel,
  'Exclusive to New Users'
))
const resolvedActionLabel = computed(() => normalizeCopy(props.actionLabel, 'Get Now'))
const resolvedCloseLabel = computed(() => normalizeCopy(props.closeLabel, 'Close'))

// 视觉长度比 String.length 更接近实际栏宽，CJK 全角字符按双宽估算。
const getVisualTextLength = (text: string) => Array.from(text).reduce(
  (length, character) => length + (
    /[\u1100-\u11ff\u2e80-\ua4cf\uac00-\ud7af\uf900-\ufaff\ufe10-\ufe6f\uff00-\uffef]/.test(character)
      ? 2
      : 1
  ),
  0
)

const withCopyMode = (
  benefit: Omit<WeeklyProBenefit, 'copyMode'>
): WeeklyProBenefit => {
  const titleLength = getVisualTextLength(benefit.title)
  const detailLength = getVisualTextLength(benefit.detail)
  const longestLine = Math.max(titleLength, detailLength)
  const totalLength = titleLength + detailLength

  if (longestLine > 24 || totalLength > 40) {
    return { ...benefit, copyMode: 'extra-compact' }
  }
  if (longestLine > 14 || totalLength > 24) {
    return { ...benefit, copyMode: 'compact' }
  }
  return { ...benefit, copyMode: 'regular' }
}

const defaultBenefits: Omit<WeeklyProBenefit, 'copyMode'>[] = [
  { key: 'messages', icon: messageIcon, title: 'Unlimited', detail: 'Messages' },
  { key: 'replies', icon: inspirationIcon, title: 'Unlimited', detail: 'Replies' },
  { key: 'gems', icon: gemIcon, title: '100 Gems', detail: '(Instant)' }
]

// 固定三栏按最终展示文案收紧字号，后续接多语言时不依赖语言代码。
const resolvedBenefits = computed<WeeklyProBenefit[]>(() => defaultBenefits.map(
  (fallback, index) => {
    const benefit = props.benefits[index]
    return withCopyMode({
      key: normalizeCopy(benefit?.key, fallback.key),
      icon: normalizeCopy(benefit?.icon, fallback.icon),
      title: normalizeCopy(benefit?.title, fallback.title),
      detail: normalizeDetail(benefit?.detail, fallback.detail)
    })
  }
))

const usesCompactChrome = computed(() => (
  getVisualTextLength(resolvedPeriodLabel.value) > 9
  || getVisualTextLength(resolvedActionLabel.value) > 13
  || getVisualTextLength(resolvedNewUserLabel.value) > 24
))
// 外层价格、标签和 CTA 与三栏权益分开降级，避免一处长文案缩小整张卡片。
const usesExtraCompactChrome = computed(() => (
  getVisualTextLength(resolvedPeriodLabel.value) > 16
  || getVisualTextLength(resolvedActionLabel.value) > 24
  || getVisualTextLength(resolvedNewUserLabel.value) > 38
))
</script>

<style scoped>
.weekly-overlay {
  position: fixed;
  inset: 0;
  z-index: 100100;
  display: flex;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: calc(env(safe-area-inset-top, 0px) + 24px) 20px calc(env(safe-area-inset-bottom, 0px) + 24px);
  background: rgba(3, 3, 3, 0.92);
  color: #fff;
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
}

.weekly-card {
  position: relative;
  width: min(77.6vw, 321px);
  aspect-ratio: 291 / 319;
  flex-shrink: 0;
  overflow: visible;
  transform: translateY(clamp(22px, 3.26vh, 29px));
}

.weekly-card__glow {
  position: absolute;
  top: -57.73%;
  left: 50%;
  z-index: 2;
  display: block;
  width: 141.35%;
  max-width: none;
  height: auto;
  transform: translateX(-50%);
  pointer-events: none;
}

.weekly-card__surface {
  position: absolute;
  inset: 0;
  z-index: 1;
  border: 1px solid transparent;
  border-radius: clamp(17px, 4.53vw, 18.8px);
  background:
    linear-gradient(180deg, rgba(130, 72, 136, 0.19) 0%, rgba(152, 74, 156, 0) 100%) padding-box,
    linear-gradient(#181318, #181318) padding-box,
    linear-gradient(135deg, #7b3580 0%, #c08460 100%) border-box;
  box-shadow: 0 28px 70px rgba(0, 0, 0, 0.58), inset 0 1px rgba(255, 255, 255, 0.04);
}

.weekly-card__ticket {
  position: absolute;
  top: -23.83%;
  left: 12.87%;
  z-index: 3;
  width: 64.49%;
  max-width: none;
  height: auto;
  pointer-events: none;
}

.weekly-card__ticket-backdrop {
  position: absolute;
  top: -16.6%;
  left: 21.95%;
  z-index: 2;
  display: block;
  width: 54.41%;
  max-width: none;
  height: auto;
  pointer-events: none;
}

.offer-close {
  position: absolute;
  top: -14.42%;
  left: 89.69%;
  z-index: 4;
  display: flex;
  width: 44px;
  height: 44px;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  transform: translate(-7px, -7px);
}

.offer-close img {
  display: block;
  width: 30px;
  height: 30px;
  object-fit: contain;
  opacity: 0.58;
}

.offer-close:focus-visible,
.weekly-card__action:focus-visible {
  outline: 2px solid #fff4e3;
  outline-offset: 3px;
}

.weekly-card__content {
  position: absolute;
  inset: 0;
  z-index: 2;
  text-align: center;
}

.weekly-card__price-row {
  position: absolute;
  top: 21.41%;
  left: 27.49%;
  display: flex;
  width: auto;
  align-items: flex-start;
  justify-content: flex-start;
  gap: 2px;
}

.weekly-card__price-row > span {
  min-width: clamp(32px, 8.53vw, 35px);
  margin-top: clamp(19.75px, 5.27vw, 21.8px);
  color: #fff4e3;
  font-size: clamp(10px, 2.67vw, 11px);
  font-weight: 400;
  line-height: 1.795;
  opacity: 0.9;
  text-align: left;
  white-space: nowrap;
}

.weekly-card__price {
  width: clamp(111px, 29.6vw, 123px);
  margin: 0;
  background: linear-gradient(135deg, #b86aff 0%, #ffd9e7 50%, #ffde9f 100%);
  background-clip: text;
  color: transparent;
  font-family: 'Montserrat Alternates', Arial, sans-serif;
  font-size: clamp(40px, 10.67vw, 44px);
  font-weight: 700;
  line-height: 0.94275;
  text-align: right;
  text-shadow: 0 8px 22px rgba(119, 25, 135, 0.28);
  white-space: nowrap;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.weekly-benefits {
  position: absolute;
  top: 39.5%;
  left: 4.81%;
  display: grid;
  width: 90.72%;
  height: 31.66%;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 3.41%;
}

.weekly-benefits article {
  position: relative;
  display: flex;
  box-sizing: border-box;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 0;
  border: 1px solid rgba(254, 217, 227, 0.16);
  border-radius: clamp(5px, 1.33vw, 5.5px);
  background: rgba(36, 26, 36, 0.26);
}

.weekly-benefit__icon {
  position: absolute;
  top: clamp(11px, 2.93vw, 12.15px);
  left: 0;
  display: flex;
  width: 100%;
  height: clamp(24px, 6.4vw, 26.5px);
  justify-content: center;
}

.weekly-benefit__icon img {
  display: block;
  width: clamp(24px, 6.4vw, 26.5px);
  height: clamp(24px, 6.4vw, 26.5px);
  object-fit: contain;
}

.weekly-benefits article:nth-child(2) .weekly-benefit__icon img {
  transform: translateX(clamp(-1.1px, -0.27vw, -1px));
}

.weekly-benefits article:nth-child(3) .weekly-benefit__icon {
  top: clamp(7px, 1.87vw, 7.75px);
  height: clamp(35px, 9.33vw, 38.6px);
}

.weekly-benefits article:nth-child(3) .weekly-benefit__icon img {
  width: clamp(31px, 8.27vw, 34.25px);
  height: clamp(35px, 9.33vw, 38.6px);
  transform: translateX(clamp(-2.75px, -0.67vw, -2.5px));
}

.weekly-benefit__copy {
  position: absolute;
  top: 49.5%;
  right: 4px;
  bottom: 3%;
  left: 4px;
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: center;
}

.weekly-benefits strong,
.weekly-benefit__detail {
  display: -webkit-box;
  width: 100%;
  overflow: hidden;
  color: #fed9e3;
  font-size: clamp(10px, 2.67vw, 11px);
  font-weight: 590;
  line-height: 1.25;
  text-align: center;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.weekly-benefits .weekly-benefit--compact strong,
.weekly-benefits .weekly-benefit--compact .weekly-benefit__detail {
  font-size: clamp(8px, 2.13vw, 8.8px);
  line-height: 1.2;
}

.weekly-benefits .weekly-benefit--extra-compact strong,
.weekly-benefits .weekly-benefit--extra-compact .weekly-benefit__detail {
  font-size: clamp(7px, 1.87vw, 7.75px);
  line-height: 1.15;
}

.weekly-card__action {
  position: absolute;
  right: 4.81%;
  bottom: 6.27%;
  left: 4.81%;
  height: 14.11%;
  min-height: 0;
  box-sizing: border-box;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.55);
  border-radius: clamp(8px, 2.13vw, 8.8px);
  background: linear-gradient(135deg, #b86aff 0%, #ffd9e7 50%, #ffde9f 100%);
  box-shadow: 0 10px 24px rgba(206, 64, 196, 0.28), inset 0 1px rgba(255, 255, 255, 0.75);
  color: #3c250e;
  cursor: pointer;
}

.weekly-card__action-text {
  position: absolute;
  top: 28%;
  left: 0;
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-height: clamp(18px, 4.8vw, 19.9px);
  color: #3c250e;
  font-size: clamp(16px, 4.27vw, 17.7px);
  font-weight: 590;
  line-height: clamp(17.95px, 4.79vw, 19.82px);
  text-align: center;
  white-space: nowrap;
}

.new-user-label {
  position: absolute;
  top: 76.5%;
  right: 3.09%;
  z-index: 1;
  width: auto;
  min-width: 43.99%;
  max-width: 74%;
  height: 5.96%;
  box-sizing: border-box;
  padding: 0 clamp(5px, 1.33vw, 5.5px);
  border-radius: clamp(2px, 0.53vw, 2.2px) 0 0 clamp(2px, 0.53vw, 2.2px);
  background: linear-gradient(90deg, #7300ff 0%, #ff7f9f 100%);
}

.new-user-label__text {
  display: flex;
  width: auto;
  height: 100%;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: clamp(8.5px, 2.4vw, 10px);
  font-weight: 700;
  line-height: 1;
  text-align: center;
  white-space: nowrap;
}

.weekly-card--compact-copy .weekly-card__price-row {
  left: 22%;
}

.weekly-card--compact-copy .weekly-card__price-row > span {
  width: clamp(54px, 15vw, 66px);
  font-size: clamp(8px, 2.13vw, 8.8px);
  line-height: 1.2;
  white-space: normal;
}

.weekly-card--compact-copy .weekly-card__action-text {
  top: 20%;
  padding: 0 8px;
  font-size: clamp(12px, 3.2vw, 13.3px);
  line-height: 1.15;
  white-space: normal;
}

.weekly-card--compact-copy .new-user-label__text {
  font-size: clamp(7px, 1.87vw, 7.75px);
}

.weekly-card--extra-compact-copy .weekly-card__price-row {
  left: 16%;
}

.weekly-card--extra-compact-copy .weekly-card__price-row > span {
  width: clamp(72px, 20vw, 88px);
  font-size: clamp(7px, 1.87vw, 7.75px);
}

.weekly-card--extra-compact-copy .weekly-card__action-text {
  top: 15%;
  font-size: clamp(10px, 2.67vw, 11px);
  line-height: 1.1;
}

.weekly-card--extra-compact-copy .new-user-label {
  min-width: 74%;
  max-width: 94%;
}

.weekly-card--extra-compact-copy .new-user-label__text {
  font-size: clamp(6.5px, 1.73vw, 7.2px);
}

@media (min-width: 540px) {
  .weekly-overlay {
    background:
      radial-gradient(circle at 50% 46%, rgba(131, 54, 157, 0.24) 0%, rgba(73, 29, 91, 0.1) 34%, transparent 60%),
      rgba(3, 3, 3, 0.86);
    backdrop-filter: blur(5px);
    -webkit-backdrop-filter: blur(5px);
  }

  .weekly-card {
    width: min(72vw, 340px);
  }

  .weekly-card__price {
    width: 130px;
    font-size: 46px;
  }

  .weekly-card__price-row > span {
    min-width: 37px;
    margin-top: 23px;
    font-size: 11.5px;
  }

  .weekly-benefit__icon,
  .weekly-benefit__icon img {
    width: 28px;
    height: 28px;
  }

  .weekly-benefits article:nth-child(3) .weekly-benefit__icon {
    height: 41px;
  }

  .weekly-benefits article:nth-child(3) .weekly-benefit__icon img {
    width: 36px;
    height: 41px;
  }

  .weekly-benefits strong,
  .weekly-benefit__detail {
    font-size: 11.5px;
  }

  .weekly-benefits .weekly-benefit--compact strong,
  .weekly-benefits .weekly-benefit--compact .weekly-benefit__detail {
    font-size: 9.25px;
  }

  .weekly-benefits .weekly-benefit--extra-compact strong,
  .weekly-benefits .weekly-benefit--extra-compact .weekly-benefit__detail {
    font-size: 8.25px;
  }

  .weekly-card__action-text {
    font-size: 18px;
    line-height: 20px;
  }

  .new-user-label__text {
    font-size: 10.25px;
  }

  .weekly-card--compact-copy .weekly-card__price-row > span {
    width: 70px;
    font-size: 9px;
  }

  .weekly-card--compact-copy .weekly-card__action-text {
    font-size: 13.75px;
  }

  .weekly-card--compact-copy .new-user-label__text {
    font-size: 8px;
  }

  .weekly-card--extra-compact-copy .weekly-card__price-row > span {
    width: 92px;
    font-size: 8.25px;
  }

  .weekly-card--extra-compact-copy .weekly-card__action-text {
    font-size: 11.75px;
  }

  .weekly-card--extra-compact-copy .new-user-label__text {
    font-size: 7.6px;
  }
}

@media (min-width: 1024px) {
  .weekly-overlay {
    background:
      radial-gradient(circle at 50% 45%, rgba(145, 62, 172, 0.3) 0%, rgba(75, 31, 94, 0.12) 36%, transparent 62%),
      rgba(3, 3, 3, 0.82);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
  }

  .weekly-card {
    width: min(38vw, 380px);
  }

  .weekly-card__surface {
    border-radius: 22px;
  }

  .weekly-card__price {
    width: 142px;
    font-size: 50px;
  }

  .weekly-card__price-row > span {
    min-width: 40px;
    margin-top: 25px;
    font-size: 12px;
  }

  .weekly-benefit__icon {
    top: 14px;
  }

  .weekly-benefit__icon,
  .weekly-benefit__icon img {
    width: 31px;
    height: 31px;
  }

  .weekly-benefits article:nth-child(3) .weekly-benefit__icon {
    top: 9px;
    height: 46px;
  }

  .weekly-benefits article:nth-child(3) .weekly-benefit__icon img {
    width: 41px;
    height: 46px;
  }

  .weekly-benefits strong,
  .weekly-benefit__detail {
    font-size: 12.25px;
  }

  .weekly-benefits .weekly-benefit--compact strong,
  .weekly-benefits .weekly-benefit--compact .weekly-benefit__detail {
    font-size: 10px;
  }

  .weekly-benefits .weekly-benefit--extra-compact strong,
  .weekly-benefits .weekly-benefit--extra-compact .weekly-benefit__detail {
    font-size: 9px;
  }

  .weekly-card__action-text {
    font-size: 19px;
    line-height: 22px;
  }

  .new-user-label__text {
    font-size: 11px;
  }

  .weekly-card--compact-copy .weekly-card__price-row > span {
    width: 78px;
    font-size: 9.75px;
  }

  .weekly-card--compact-copy .weekly-card__action-text {
    font-size: 14.5px;
  }

  .weekly-card--compact-copy .new-user-label__text {
    font-size: 9px;
  }

  .weekly-card--extra-compact-copy .weekly-card__price-row > span {
    width: 98px;
    font-size: 9px;
  }

  .weekly-card--extra-compact-copy .weekly-card__action-text {
    font-size: 13px;
  }

  .weekly-card--extra-compact-copy .new-user-label__text {
    font-size: 8.5px;
  }
}
</style>

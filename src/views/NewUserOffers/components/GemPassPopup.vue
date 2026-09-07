<template>
  <div class="gem-pass-overlay">
    <section
      :class="[
        'gem-pass-card',
        {
          'gem-pass-card--compact-copy': usesCompactCopy,
          'gem-pass-card--extra-compact-copy': usesExtraCompactCopy
        }
      ]"
      role="dialog"
      aria-modal="true"
      :aria-label="dialogLabel"
    >
      <img class="gem-pass-card__artwork" :src="cardArtwork" alt="" />

      <button
        class="offer-close"
        type="button"
        :aria-label="resolvedCloseLabel"
        @click="emit('close')"
      >
        <img :src="closeIcon" alt="" />
      </button>

      <span class="new-user-ribbon">
        <span class="new-user-ribbon__text">{{ resolvedRibbonLabel }}</span>
      </span>

      <div class="gem-pass-card__content">
        <h1>{{ resolvedTitleLead }}<br />{{ resolvedTitleMain }}</h1>

        <div class="gem-pass-card__price-row">
          <p class="gem-pass-card__price">{{ resolvedPriceLabel }}</p>
          <p class="gem-pass-card__total">
            <span>{{ resolvedTotalLabel }}</span>
            <strong>{{ totalGems }} {{ resolvedGemsUnit }}</strong>
          </p>
        </div>

        <div class="gem-pass-benefits">
          <article>
            <img :src="instantGemsIcon" alt="" />
            <div class="gem-pass-benefit__copy">
              <p class="gem-pass-benefit__value">
                <strong>{{ resolvedInstantGems }}</strong>
                <span>{{ resolvedGemsUnit }}</span>
              </p>
              <span class="gem-pass-benefit__detail">{{ resolvedClaimNowLabel }}</span>
            </div>
          </article>

          <article>
            <img :src="dailyGemsIcon" alt="" />
            <div class="gem-pass-benefit__copy">
              <p class="gem-pass-benefit__value">
                <strong>{{ resolvedDailyGems }}</strong>
                <span>{{ resolvedGemsUnit }}</span>
              </p>
              <span class="gem-pass-benefit__detail">{{ resolvedClaimDailyLabel }}</span>
            </div>
          </article>
        </div>

        <button class="gradient-action" type="button" @click="emit('action')">
          {{ resolvedActionLabel }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import cardArtwork from '@/assets/images/new-user-offers/gem-pass-character.webp'
import closeIcon from '@/assets/images/new-user-offers/weekly-pro-close.webp'
import instantGemsIcon from '@/assets/images/new-user-offers/checkin_popup_gems.png'
import dailyGemsIcon from '@/assets/images/new-user-offers/checkin_popup_gem.png'

const props = withDefaults(defineProps<{
  titleLead?: string
  titleMain?: string
  ribbonLabel?: string
  priceLabel?: string
  totalLabel?: string
  gemsUnit?: string
  instantGems?: number
  dailyGems?: number
  days?: number
  claimNowLabel?: string
  claimDailyLabel?: string
  actionLabel?: string
  closeLabel?: string
}>(), {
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
  closeLabel: 'Close'
})

const normalizeCopy = (value: string, fallback: string) => value.trim() || fallback
const normalizeAmount = (value: number, fallback: number) => (
  Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : fallback
)
const copyLength = (value: string) => Array.from(value.trim()).length

const resolvedTitleLead = computed(() => normalizeCopy(props.titleLead, '7-DAY'))
const resolvedTitleMain = computed(() => normalizeCopy(props.titleMain, 'GEM PASS'))
const resolvedRibbonLabel = computed(() => normalizeCopy(
  props.ribbonLabel,
  'Exclusive to New Users'
))
const resolvedPriceLabel = computed(() => normalizeCopy(props.priceLabel, '$1.99'))
const resolvedTotalLabel = computed(() => normalizeCopy(props.totalLabel, 'Total'))
const resolvedGemsUnit = computed(() => normalizeCopy(props.gemsUnit, 'Gems'))
const resolvedInstantGems = computed(() => normalizeAmount(props.instantGems, 200))
const resolvedDailyGems = computed(() => normalizeAmount(props.dailyGems, 60))
const resolvedDays = computed(() => normalizeAmount(props.days, 7))
const resolvedClaimNowLabel = computed(() => normalizeCopy(props.claimNowLabel, 'Claim Now'))
const resolvedClaimDailyLabel = computed(() => normalizeCopy(
  props.claimDailyLabel,
  'Claim Daily'
))
const resolvedActionLabel = computed(() => normalizeCopy(props.actionLabel, 'Use Now'))
const resolvedCloseLabel = computed(() => normalizeCopy(props.closeLabel, 'Close'))
const dialogLabel = computed(() => `${resolvedTitleLead.value} ${resolvedTitleMain.value}`)
const totalGems = computed(() => (
  resolvedInstantGems.value + resolvedDailyGems.value * resolvedDays.value
))

// 根据最终展示文案长度收紧固定比例卡片，后续接多语言时不依赖语言代码。
const usesCompactCopy = computed(() => (
  copyLength(resolvedTitleMain.value) > 10
  || copyLength(resolvedRibbonLabel.value) > 23
  || copyLength(resolvedGemsUnit.value) > 7
  || copyLength(resolvedClaimDailyLabel.value) > 13
  || copyLength(resolvedActionLabel.value) > 14
))
const usesExtraCompactCopy = computed(() => (
  copyLength(resolvedTitleMain.value) > 15
  || copyLength(resolvedRibbonLabel.value) > 32
  || copyLength(resolvedClaimDailyLabel.value) > 20
))

const emit = defineEmits<{
  close: []
  action: []
}>()
</script>

<style scoped>
.gem-pass-overlay {
  position: fixed;
  inset: 0;
  z-index: 100100;
  display: flex;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: calc(env(safe-area-inset-top, 0px) + 24px) 20px calc(env(safe-area-inset-bottom, 0px) + 24px);
  background:
    radial-gradient(circle at 50% 42%, rgba(101, 28, 117, 0.42), transparent 45%),
    rgba(3, 3, 3, 0.9);
  color: #fff;
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
}

.offer-close {
  position: absolute;
  top: -33px;
  right: -24px;
  z-index: 5;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.offer-close img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.gem-pass-card {
  position: relative;
  width: min(78vw, 293px);
  aspect-ratio: 293 / 420;
  margin-top: 24px;
}

.gem-pass-card__artwork {
  position: absolute;
  top: -19.05%;
  right: 0;
  z-index: 0;
  width: 113.65%;
  max-width: none;
  height: auto;
  pointer-events: none;
}

.new-user-ribbon {
  position: absolute;
  top: -8px;
  right: -33px;
  z-index: 3;
  display: flex;
  width: 136px;
  height: 37.5px;
  align-items: center;
  justify-content: center;
  transform: rotate(12.14deg);
  transform-origin: left top;
  border-radius: 19px;
  background: linear-gradient(90deg, #fff 0%, #ffd1e7 100%);
  box-shadow: 0 5px 14px rgba(45, 2, 48, 0.42);
}

.new-user-ribbon__text {
  display: flex;
  width: 117px;
  height: 18px;
  align-items: center;
  justify-content: center;
  color: #39210d;
  font-size: 10px;
  font-weight: 700;
  line-height: 17.95px;
  text-align: center;
  white-space: nowrap;
}

.new-user-ribbon::after {
  position: absolute;
  right: 27px;
  bottom: -7px;
  width: 17px;
  height: 11px;
  background: #ffd1e7;
  clip-path: polygon(0 0, 100% 0, 28% 100%);
  content: '';
}

.gem-pass-card__content {
  position: relative;
  z-index: 2;
  display: flex;
  box-sizing: border-box;
  height: 100%;
  flex-direction: column;
  align-items: center;
  padding: 128px 15px 18px;
  text-align: center;
}

.gem-pass-card h1 {
  align-self: flex-end;
  margin: 0 9px 0 0;
  color: #fff;
  font-family: 'SF Pro', 'SF Pro Display', 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
  font-size: 34px;
  font-stretch: condensed;
  font-weight: 1000;
  line-height: 40px;
  letter-spacing: -0.04em;
  text-align: right;
  text-shadow: 0 4px 18px rgba(80, 17, 95, 0.84);
}

.gem-pass-card__price-row {
  display: flex;
  box-sizing: border-box;
  width: 100%;
  align-items: baseline;
  justify-content: flex-start;
  gap: 12px;
  margin-top: 22px;
  padding-left: 13px;
}

.gem-pass-card__price {
  margin: 0;
  background: linear-gradient(90deg, #fff 0%, #f4c680 100%);
  background-clip: text;
  color: transparent;
  font-family: 'Montserrat Alternates', Arial, sans-serif;
  font-size: 40px;
  font-weight: 700;
  line-height: 37.71px;
  white-space: nowrap;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.gem-pass-card__total {
  display: flex;
  min-width: 0;
  align-items: baseline;
  gap: 4px;
  margin: 0;
  background: linear-gradient(90deg, #fff 0%, #f4c680 100%);
  background-clip: text;
  color: transparent;
  font-weight: 590;
  line-height: 17.95px;
  white-space: nowrap;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.gem-pass-card__total span {
  font-size: 14px;
}

.gem-pass-card__total strong {
  font-size: 16px;
  font-weight: 590;
}

.gem-pass-benefits {
  display: grid;
  box-sizing: border-box;
  width: 100%;
  height: 44px;
  grid-template-columns: 1fr 1fr;
  margin-top: 31px;
  border: 0.5px solid #9f8a93;
  border-radius: 5px;
}

.gem-pass-benefits article {
  position: relative;
  display: flex;
  min-width: 0;
  height: 100%;
  align-items: center;
  gap: 6px;
  padding: 0 8px;
  text-align: left;
}

.gem-pass-benefits article + article::before {
  position: absolute;
  top: 50%;
  left: 0;
  width: 1px;
  height: 32px;
  transform: translateY(-50%);
  background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.25), transparent);
  content: '';
}

.gem-pass-benefits img {
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  object-fit: contain;
}

.gem-pass-benefit__copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  color: #fff;
}

.gem-pass-benefit__value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin: 0;
  background: linear-gradient(to top right, #ff2937 0%, #ffd9e7 34%, #ff6fe2 100%);
  background-clip: text;
  color: transparent;
  line-height: 17.95px;
  white-space: nowrap;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.gem-pass-benefit__value strong,
.gem-pass-benefit__value span {
  font-size: 12px;
  line-height: 17.95px;
}

.gem-pass-benefit__value strong {
  font-weight: 860;
}

.gem-pass-benefit__detail {
  color: #fff;
  font-size: 10px;
  line-height: 17.95px;
  white-space: nowrap;
  -webkit-text-fill-color: #fff;
}

.gradient-action {
  width: 100%;
  min-height: 42px;
  margin-top: auto;
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 9px;
  background: linear-gradient(135deg, #ff5562 0%, #ffd8e7 52%, #f474e0 100%);
  box-shadow: 0 10px 24px rgba(214, 72, 206, 0.32), inset 0 1px rgba(255, 255, 255, 0.72);
  color: #481628;
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
}

.offer-close:focus-visible,
.gradient-action:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}

.gem-pass-card--compact-copy .new-user-ribbon__text {
  width: 112px;
  height: auto;
  padding: 0 3px;
  font-size: 8px;
  line-height: 10px;
  text-wrap: balance;
  white-space: normal;
}

.gem-pass-card--compact-copy h1 {
  font-size: 27px;
  line-height: 33px;
  white-space: nowrap;
}

.gem-pass-card--compact-copy .gem-pass-card__price-row {
  gap: 7px;
  padding-left: 8px;
}

.gem-pass-card--compact-copy .gem-pass-card__total {
  gap: 3px;
}

.gem-pass-card--compact-copy .gem-pass-card__total span {
  font-size: 12px;
}

.gem-pass-card--compact-copy .gem-pass-card__total strong {
  font-size: 14px;
}

.gem-pass-card--compact-copy .gem-pass-benefits {
  height: 52px;
  margin-top: 25px;
}

.gem-pass-card--compact-copy .gem-pass-benefits article {
  gap: 4px;
  padding: 0 6px;
}

.gem-pass-card--compact-copy .gem-pass-benefits img {
  width: 30px;
  height: 30px;
  flex-basis: 30px;
}

.gem-pass-card--compact-copy .gem-pass-benefit__copy {
  flex: 1;
}

.gem-pass-card--compact-copy .gem-pass-benefit__value {
  gap: 3px;
}

.gem-pass-card--compact-copy .gem-pass-benefit__value strong {
  font-size: 11px;
}

.gem-pass-card--compact-copy .gem-pass-benefit__value span {
  font-size: 9.5px;
}

.gem-pass-card--compact-copy .gem-pass-benefit__detail {
  width: 100%;
  font-size: 8.5px;
  line-height: 11px;
  overflow-wrap: anywhere;
  text-wrap: balance;
  white-space: normal;
}

.gem-pass-card--extra-compact-copy h1 {
  margin-right: 4px;
  font-size: 23px;
  line-height: 29px;
}

.gem-pass-card--extra-compact-copy .gem-pass-card__price {
  font-size: 34px;
}

.gem-pass-card--extra-compact-copy .gem-pass-card__total span {
  font-size: 10px;
}

.gem-pass-card--extra-compact-copy .gem-pass-card__total strong {
  font-size: 12px;
}

.gem-pass-card--extra-compact-copy .gradient-action {
  font-size: 12px;
  line-height: 14px;
}

@media (max-height: 700px) {
  .gem-pass-card {
    width: min(75vw, 272px);
    aspect-ratio: 272 / 390;
    margin-top: 22px;
  }

  .gem-pass-card__content {
    padding-top: 116px;
  }

  .new-user-ribbon {
    top: -7px;
    right: -30px;
  }

  .gem-pass-card__price-row {
    margin-top: 17px;
  }
}
</style>

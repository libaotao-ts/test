<template>
  <button
    :class="[
      'web-welcome-banner',
      { 'web-welcome-banner--compact-copy': usesCompactCopy }
    ]"
    type="button"
    :aria-label="resolvedAriaLabel"
    @click="emit('select')"
  >
    <span class="web-welcome-banner__glow" aria-hidden="true"></span>
    <span class="web-welcome-banner__copy">
      <span class="web-welcome-banner__eyebrow">{{ resolvedEyebrow }}</span>
      <strong>{{ resolvedTitle }}</strong>
      <span class="web-welcome-banner__offer">
        <span class="web-welcome-banner__price">{{ resolvedPriceLabel }}</span>
        <span class="web-welcome-banner__gems">
          <b>{{ resolvedGemsAmount }}</b>
          <span>{{ resolvedGemsUnit }}</span>
        </span>
      </span>
      <span class="web-welcome-banner__action">
        <span>{{ resolvedActionLabel }}</span>
        <span aria-hidden="true">→</span>
      </span>
    </span>
    <span class="web-welcome-banner__artwork" aria-hidden="true">
      <img :src="bannerArtwork" alt="" />
    </span>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import bannerArtwork from '@/assets/images/new-user-offers/welcome-gift-bg.webp'

const props = withDefaults(defineProps<{
  eyebrow?: string
  title?: string
  priceLabel?: string
  gemsAmount?: string
  gemsUnit?: string
  actionLabel?: string
  ariaLabel?: string
}>(), {
  eyebrow: 'Exclusive to New Users',
  title: 'Welcome Gift',
  priceLabel: 'Only $0.99',
  gemsAmount: '300',
  gemsUnit: 'Gems',
  actionLabel: 'Claim Gift',
  ariaLabel: ''
})

const emit = defineEmits<{
  select: []
}>()

const normalizeCopy = (value: string | undefined, fallback: string) => (
  value?.trim() || fallback
)

// 东亚宽字符按两个拉丁字符估算，compact 阈值才能在 11 种语言下接近真实占宽。
const getVisualTextLength = (text: string) => Array.from(text).reduce(
  (length, character) => length + (
    /[\u1100-\u11ff\u2e80-\ua4cf\uac00-\ud7af\uf900-\ufaff\ufe10-\ufe6f\uff00-\uffef]/.test(character)
      ? 2
      : 1
  ),
  0
)

const resolvedEyebrow = computed(() => normalizeCopy(
  props.eyebrow,
  'Exclusive to New Users'
))
const resolvedTitle = computed(() => normalizeCopy(props.title, 'Welcome Gift'))
const resolvedPriceLabel = computed(() => normalizeCopy(props.priceLabel, 'Only $0.99'))
const resolvedGemsAmount = computed(() => normalizeCopy(props.gemsAmount, '300'))
const resolvedGemsUnit = computed(() => normalizeCopy(props.gemsUnit, 'Gems'))
const resolvedActionLabel = computed(() => normalizeCopy(props.actionLabel, 'Claim Gift'))
const resolvedAriaLabel = computed(() => normalizeCopy(
  props.ariaLabel,
  [
    resolvedTitle.value,
    resolvedPriceLabel.value,
    resolvedGemsAmount.value,
    resolvedGemsUnit.value,
    resolvedActionLabel.value
  ].join(', ')
))

// compact 只由最终显示文案决定，不绑定 locale，远程文案变化也能自动兜底。
const usesCompactCopy = computed(() => (
  getVisualTextLength(resolvedEyebrow.value) > 28
  || getVisualTextLength(resolvedTitle.value) > 24
  || getVisualTextLength(resolvedActionLabel.value) > 20
  || getVisualTextLength(resolvedGemsUnit.value) > 15
))
</script>

<style scoped>
.web-welcome-banner {
  position: relative;
  isolation: isolate;
  display: block;
  width: 100%;
  min-height: 164px;
  overflow: hidden;
  box-sizing: border-box;
  padding: 24px clamp(220px, 36%, 380px) 24px 28px;
  border: 1px solid rgba(181, 137, 255, 0.36);
  border-radius: 24px;
  background:
    linear-gradient(105deg, #171021 0%, #28123d 54%, #1d1d29 100%);
  box-shadow:
    0 18px 50px rgba(8, 4, 15, 0.36),
    inset 0 1px rgba(255, 255, 255, 0.05);
  color: #fff;
  cursor: pointer;
  font-family: Arial, 'Helvetica Neue', sans-serif;
  text-align: start;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.web-welcome-banner__glow {
  position: absolute;
  inset: -60% 16% -80% 24%;
  z-index: -1;
  background: radial-gradient(circle, rgba(172, 81, 245, 0.3), transparent 62%);
  pointer-events: none;
}

.web-welcome-banner__copy {
  position: relative;
  z-index: 2;
  display: flex;
  max-width: 620px;
  flex-direction: column;
  align-items: flex-start;
}

.web-welcome-banner__eyebrow {
  display: inline-flex;
  min-height: 24px;
  box-sizing: border-box;
  align-items: center;
  padding: 4px 10px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: #efc5ff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.2;
}

.web-welcome-banner strong {
  margin-top: 9px;
  color: #fff;
  font-size: clamp(26px, 3vw, 34px);
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.05;
}

.web-welcome-banner__offer {
  display: flex;
  min-width: 0;
  align-items: baseline;
  gap: 12px;
  margin-top: 7px;
}

.web-welcome-banner__price {
  color: #f5d9ff;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.3;
}

.web-welcome-banner__gems {
  display: inline-flex;
  min-width: 0;
  align-items: baseline;
  gap: 4px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 14px;
  line-height: 1.3;
}

.web-welcome-banner__gems b {
  color: #fff;
  font-size: 18px;
}

.web-welcome-banner__action {
  display: inline-flex;
  min-width: 128px;
  min-height: 44px;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 16px;
  padding: 10px 16px;
  border-radius: 12px;
  background: linear-gradient(90deg, #fffbf2 0%, #fef5e0 52%, #f5bcf1 100%);
  box-shadow: 0 8px 24px rgba(198, 104, 217, 0.2);
  color: #25162d;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.2;
}

.web-welcome-banner__action span:last-child {
  font-size: 18px;
  line-height: 1;
}

.web-welcome-banner__artwork {
  position: absolute;
  inset-block: 0;
  inset-inline-end: 0;
  z-index: 1;
  display: block;
  width: clamp(220px, 36%, 380px);
  overflow: hidden;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 34%);
  mask-image: linear-gradient(to right, transparent 0%, #000 34%);
}

.web-welcome-banner__artwork img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 57%;
}

.web-welcome-banner:dir(rtl) {
  padding-right: 28px;
  padding-left: clamp(220px, 36%, 380px);
}

.web-welcome-banner:dir(rtl) .web-welcome-banner__copy {
  align-items: flex-start;
}

.web-welcome-banner:dir(rtl) .web-welcome-banner__artwork {
  -webkit-mask-image: linear-gradient(to left, transparent 0%, #000 34%);
  mask-image: linear-gradient(to left, transparent 0%, #000 34%);
}

.web-welcome-banner:dir(rtl) .web-welcome-banner__action span:last-child {
  transform: rotate(180deg);
}

.web-welcome-banner--compact-copy strong {
  font-size: clamp(22px, 2.5vw, 29px);
}

.web-welcome-banner--compact-copy .web-welcome-banner__eyebrow {
  max-width: 100%;
  font-size: 10px;
}

.web-welcome-banner--compact-copy .web-welcome-banner__offer {
  align-items: flex-start;
  flex-direction: column;
  gap: 2px;
}

.web-welcome-banner--compact-copy .web-welcome-banner__action {
  max-width: 100%;
  font-size: 12px;
  text-align: center;
}

.web-welcome-banner:focus-visible {
  outline: 3px solid #f4c680;
  outline-offset: 4px;
}

@media (hover: hover) {
  .web-welcome-banner:hover {
    border-color: rgba(213, 178, 255, 0.72);
    box-shadow:
      0 22px 58px rgba(8, 4, 15, 0.46),
      0 0 36px rgba(153, 77, 229, 0.12);
    transform: translateY(-2px);
  }
}

@media (max-width: 767px) {
  .web-welcome-banner {
    min-height: 156px;
    padding: 18px 38% 18px 18px;
    border-radius: 18px;
  }

  .web-welcome-banner:dir(rtl) {
    padding-right: 18px;
    padding-left: 38%;
  }

  .web-welcome-banner__copy {
    max-width: 100%;
  }

  .web-welcome-banner__eyebrow {
    min-height: 22px;
    padding: 3px 8px;
    font-size: 9px;
  }

  .web-welcome-banner strong {
    margin-top: 8px;
    font-size: clamp(20px, 6.4vw, 26px);
  }

  .web-welcome-banner__offer {
    align-items: flex-start;
    flex-direction: column;
    gap: 1px;
    margin-top: 5px;
  }

  .web-welcome-banner__price,
  .web-welcome-banner__gems b {
    font-size: 15px;
  }

  .web-welcome-banner__gems {
    font-size: 11px;
  }

  .web-welcome-banner__action {
    min-width: 112px;
    min-height: 44px;
    margin-top: 10px;
    padding: 9px 12px;
    font-size: 12px;
  }

  .web-welcome-banner__artwork {
    width: 43%;
  }

  .web-welcome-banner--compact-copy {
    padding-inline-end: 34%;
  }

  .web-welcome-banner--compact-copy:dir(rtl) {
    padding-right: 18px;
    padding-left: 34%;
  }

  .web-welcome-banner--compact-copy strong {
    font-size: 18px;
  }

  .web-welcome-banner--compact-copy .web-welcome-banner__eyebrow {
    max-width: 92%;
    padding-right: 6px;
    padding-left: 6px;
    font-size: 8px;
    letter-spacing: 0;
  }

  .web-welcome-banner--compact-copy .web-welcome-banner__action {
    min-width: 0;
    min-height: 40px;
    margin-top: 7px;
    padding: 7px 9px;
    font-size: 10px;
  }
}
</style>

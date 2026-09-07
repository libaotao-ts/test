<template>
  <div class="welcome-offer-overlay">
    <section
      :class="[
        'welcome-offer',
        {
          'welcome-offer--compact-header': usesCompactHeader,
          'welcome-offer--extra-compact-header': usesExtraCompactHeader,
          'welcome-offer--compact-price': usesCompactPrice,
          'welcome-offer--compact-gems': usesCompactGems,
          'welcome-offer--compact-message': usesCompactMessage,
          'welcome-offer--extra-compact-message': usesExtraCompactMessage,
          'welcome-offer--compact-action': usesCompactAction
        }
      ]"
      role="dialog"
      aria-modal="true"
      :aria-label="resolvedTitle"
    >
      <img class="welcome-offer__background" :src="welcomeGiftBackground" alt="" />
      <div class="welcome-offer__veil"></div>

      <button
        class="offer-close"
        type="button"
        :aria-label="resolvedCloseLabel"
        @click="emit('close')"
      ></button>

      <header class="welcome-offer__header">
        <h1>{{ resolvedTitle }}</h1>
        <p class="welcome-offer__price">{{ resolvedPriceLabel }}</p>
        <p class="welcome-offer__gems">
          <strong>{{ resolvedGemsAmount }}</strong><span>{{ resolvedGemsUnit }}</span>
        </p>
      </header>

      <footer class="welcome-offer__footer">
        <p>{{ resolvedMessage }}</p>
        <button class="offer-action offer-action--dark" type="button" @click="emit('action')">
          <span>{{ resolvedActionLabel }}</span>
        </button>
      </footer>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import welcomeGiftBackground from '@/assets/images/new-user-offers/welcome-gift-bg.webp'

const props = withDefaults(defineProps<{
  title?: string
  priceLabel?: string
  gemsAmount?: string
  gemsUnit?: string
  message?: string
  actionLabel?: string
  closeLabel?: string
}>(), {
  title: 'Welcome Gift',
  priceLabel: 'Only $0.99',
  gemsAmount: '300',
  gemsUnit: 'Gems',
  message: 'Top up your gems and keep chatting!',
  actionLabel: 'Claim Gift',
  closeLabel: 'Close'
})

const normalizeCopy = (value: string, fallback: string) => value.trim() || fallback

const resolvedTitle = computed(() => normalizeCopy(props.title, 'Welcome Gift'))
const resolvedPriceLabel = computed(() => normalizeCopy(props.priceLabel, 'Only $0.99'))
const resolvedGemsAmount = computed(() => normalizeCopy(props.gemsAmount, '300'))
const resolvedGemsUnit = computed(() => normalizeCopy(props.gemsUnit, 'Gems'))
const resolvedMessage = computed(() => normalizeCopy(
  props.message,
  'Top up your gems and keep chatting!'
))
const resolvedActionLabel = computed(() => normalizeCopy(props.actionLabel, 'Claim Gift'))
const resolvedCloseLabel = computed(() => normalizeCopy(props.closeLabel, 'Close'))

// 根据最终展示文案长度收紧排版，后续接入多语言或远程配置时无需绑定语言代码。
const copyLength = (value: string) => Array.from(value.trim()).length
const usesCompactHeader = computed(() => copyLength(resolvedTitle.value) > 14)
const usesExtraCompactHeader = computed(() => copyLength(resolvedTitle.value) > 21)
const usesCompactPrice = computed(() => copyLength(resolvedPriceLabel.value) > 13)
const usesCompactGems = computed(() => copyLength(resolvedGemsUnit.value) > 8)
const usesCompactMessage = computed(() => copyLength(resolvedMessage.value) > 40)
const usesExtraCompactMessage = computed(() => copyLength(resolvedMessage.value) > 70)
const usesCompactAction = computed(() => copyLength(resolvedActionLabel.value) > 16)

const emit = defineEmits<{
  close: []
  action: []
}>()
</script>

<style scoped>
.welcome-offer-overlay {
  position: fixed;
  inset: 0;
  z-index: 100100;
  display: grid;
  box-sizing: border-box;
  place-items: center;
  padding: 24px;
  overflow: hidden;
  background: rgba(8, 5, 10, 0.9);
  overscroll-behavior: contain;
}

.welcome-offer {
  position: relative;
  width: min(375px, calc(100vw - 48px));
  height: min(812px, calc(100dvh - 48px));
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 24px;
  background: #08050a;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.55);
  color: #fff;
  font-family: 'SF Pro Display', 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
}

.welcome-offer__background,
.welcome-offer__veil {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.welcome-offer__background {
  object-fit: cover;
  object-position: center;
}

.welcome-offer__veil {
  background:
    linear-gradient(180deg, rgba(5, 2, 7, 0.3) 0%, transparent 20%, transparent 68%, rgba(5, 2, 7, 0.72) 100%),
    radial-gradient(circle at 50% 23%, rgba(130, 37, 149, 0.18), transparent 36%);
}

.offer-close {
  position: absolute;
  top: calc(env(safe-area-inset-top, 0px) + 33px);
  right: 18px;
  z-index: 2;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(8, 5, 10, 0.14);
  cursor: pointer;
}

.offer-close::before,
.offer-close::after {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 18px;
  height: 2px;
  border-radius: 999px;
  background: #fff;
  content: '';
}

.offer-close::before {
  transform: translate(-50%, -50%) rotate(45deg);
}

.offer-close::after {
  transform: translate(-50%, -50%) rotate(-45deg);
}

.welcome-offer__header {
  position: absolute;
  top: calc(env(safe-area-inset-top, 0px) + clamp(58px, 9.6dvh, 78px));
  left: 50%;
  z-index: 1;
  width: min(88%, 360px);
  transform: translateX(-50%);
  text-align: center;
}

.welcome-offer__header h1 {
  display: inline-block;
  margin: 0;
  background: linear-gradient(105deg, #fff 0%, #f4c680 100%);
  background-clip: text;
  color: #fff;
  font-size: clamp(34px, 5.2dvh, 42px);
  font-weight: 1000;
  line-height: 1;
  transform: scaleX(0.8);
  transform-origin: center;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.welcome-offer__price {
  display: block;
  margin: 5px 0 0;
  color: #fff;
  font-size: clamp(30px, 4.4dvh, 36px);
  font-style: italic;
  font-weight: 700;
  line-height: 1.05;
  text-shadow: 0 0 5.28px #f477c9;
  -webkit-text-stroke: 0.57px rgba(255, 212, 217, 0.25);
}

.welcome-offer__gems {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  margin: 5px 0 0;
  background: linear-gradient(105deg, #fef9fd 0%, #f477c9 100%);
  background-clip: text;
  color: #fef9fd;
  line-height: 23px;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.welcome-offer__gems strong {
  font-size: 21.47px;
  font-weight: 1000;
}

.welcome-offer__gems span {
  font-size: 15.33px;
  font-weight: 700;
}

.welcome-offer__footer {
  position: absolute;
  right: 0;
  bottom: calc(env(safe-area-inset-bottom, 0px) + clamp(28px, 6.2dvh, 50px));
  left: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 24px;
  text-align: center;
}

.welcome-offer__footer p {
  max-width: 302px;
  margin: 0 0 clamp(18px, 3.3dvh, 27px);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  line-height: 17.95px;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.9);
}

.offer-action {
  box-sizing: border-box;
  width: 219px;
  height: 43px;
  padding: 10px 20px;
  border-radius: 10px;
  cursor: pointer;
  font: inherit;
  font-size: 16px;
  font-weight: 700;
  line-height: 17.95px;
}

.offer-action--dark {
  position: relative;
  border: 0;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(40px);
  -webkit-backdrop-filter: blur(40px);
}

.offer-action--dark::before {
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: inherit;
  background: linear-gradient(135deg, transparent 0%, rgba(255, 255, 255, 0.28) 50%, transparent 100%);
  content: '';
  pointer-events: none;
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
}

.offer-action--dark span {
  position: relative;
  background: linear-gradient(105deg, #fff 0%, #f4c680 100%);
  background-clip: text;
  color: #fff;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.offer-close:focus-visible,
.offer-action:focus-visible {
  outline: 2px solid #f4c680;
  outline-offset: 3px;
}

.welcome-offer--compact-header .welcome-offer__header h1 {
  max-width: 100%;
  font-size: 34px;
  letter-spacing: -0.4px;
  line-height: 0.96;
  overflow-wrap: anywhere;
}

.welcome-offer--extra-compact-header .welcome-offer__header h1 {
  font-size: 30px;
}

.welcome-offer--compact-price .welcome-offer__price {
  font-size: 31px;
  line-height: 34px;
}

.welcome-offer--compact-gems .welcome-offer__gems span {
  font-size: 13px;
}

.welcome-offer--compact-message .welcome-offer__footer p {
  max-width: 342px;
  margin-bottom: 22px;
  font-size: 13px;
  line-height: 17px;
}

.welcome-offer--extra-compact-message .welcome-offer__footer p {
  max-width: 350px;
  font-size: 12px;
  line-height: 16px;
}

.welcome-offer--compact-action .offer-action {
  width: auto;
  min-width: 219px;
  max-width: 100%;
  padding-right: 16px;
  padding-left: 16px;
  font-size: 15px;
}

@media (max-width: 539px) {
  .welcome-offer-overlay {
    display: block;
    padding: 0;
  }

  .welcome-offer {
    width: 100%;
    height: 100dvh;
    border: 0;
    border-radius: 0;
    box-shadow: none;
  }
}
</style>

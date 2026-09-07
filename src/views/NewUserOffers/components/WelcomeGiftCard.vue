<template>
  <div class="web-welcome-store-card">
    <SimpleGradientBorderWrapper
      class="web-welcome-store-card__frame"
      :border-color="storeBorderColor"
      :active-border-color="storeBorderColor"
      :is-active="false"
    >
      <button
        class="web-welcome-store-card__button"
        type="button"
        :aria-label="resolvedAriaLabel"
        @click="emit('select')"
      >
        <span
          class="web-welcome-store-card__tag"
          :class="{ 'web-welcome-store-card__tag--compact': usesCompactProductLabel }"
          :title="resolvedProductLabel"
        >
          <span class="web-welcome-store-card__tag-label">{{ resolvedProductLabel }}</span>
        </span>
        <span class="web-welcome-store-card__content">
          <span class="web-welcome-store-card__info">
            <strong>
              ×{{ resolvedGemsAmount }}
              <span>{{ resolvedGemsUnit }}</span>
            </strong>
            <s>{{ resolvedOriginalGemsAmount }} {{ resolvedGemsUnit }}</s>
          </span>
          <img class="web-welcome-store-card__gems" :src="storeGemsArtwork" alt="" />
        </span>
        <span class="web-welcome-store-card__price">{{ resolvedPriceLabel }}</span>
      </button>
    </SimpleGradientBorderWrapper>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import SimpleGradientBorderWrapper from '@/components/SimpleGradientBorderWrapper.vue'
import storeGemsArtwork from '@/assets/images/subscribe/multi_gems7.png'

const storeBorderColor = 'linear-gradient(to right, #fffaee, #fffaee 50%, #48e1f9)'

const props = withDefaults(defineProps<{
  productLabel?: string
  priceLabel?: string
  gemsAmount?: string
  gemsUnit?: string
  originalGemsAmount?: string
  actionLabel?: string
  ariaLabel?: string
}>(), {
  productLabel: 'Welcome Gift',
  priceLabel: '$0.99',
  gemsAmount: '300',
  gemsUnit: 'Gems',
  originalGemsAmount: '100',
  actionLabel: 'Claim Gift',
  ariaLabel: ''
})

const emit = defineEmits<{
  select: []
}>()

const normalizeCopy = (value: string | undefined, fallback: string) => (
  value?.trim() || fallback
)

const resolvedProductLabel = computed(() => normalizeCopy(props.productLabel, 'Welcome Gift'))
// 商品角标沿用 /store 的固定高度，长语言只收紧字号并保留完整 title/aria-label。
const usesCompactProductLabel = computed(() => resolvedProductLabel.value.length > 14)
const resolvedPriceLabel = computed(() => normalizeCopy(props.priceLabel, '$0.99'))
const resolvedGemsAmount = computed(() => normalizeCopy(props.gemsAmount, '300'))
const resolvedGemsUnit = computed(() => normalizeCopy(props.gemsUnit, 'Gems'))
const resolvedOriginalGemsAmount = computed(() => normalizeCopy(
  props.originalGemsAmount,
  '100'
))
const resolvedActionLabel = computed(() => normalizeCopy(props.actionLabel, 'Claim Gift'))
const resolvedAriaLabel = computed(() => normalizeCopy(
  props.ariaLabel,
  [
    resolvedProductLabel.value,
    resolvedGemsAmount.value,
    resolvedGemsUnit.value,
    resolvedPriceLabel.value,
    resolvedActionLabel.value
  ].join(', ')
))
</script>

<style scoped>
.web-welcome-store-card {
  width: 100%;
  height: 100%;
  min-width: 0;
}

.web-welcome-store-card__frame {
  width: 100%;
  height: 100%;
  min-height: 168px;
  border-radius: 10px;
  --simple-gradient-border-wrapper-border-radius: 10px;
  --simple-gradient-border-wrapper-padding: 2px;
}

.web-welcome-store-card__button {
  position: relative;
  display: flex;
  width: 100%;
  height: 100%;
  min-height: 164px;
  overflow: visible;
  box-sizing: border-box;
  flex-direction: column;
  align-items: center;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #fff;
  cursor: pointer;
  font-family: Arial, 'Helvetica Neue', sans-serif;
  text-align: start;
  transition: transform 0.2s ease;
}

.web-welcome-store-card__tag {
  position: absolute;
  inset-block-start: -20px;
  inset-inline-start: -10px;
  z-index: 1;
  display: flex;
  max-width: calc(100% + 8px);
  min-width: 0;
  box-sizing: border-box;
  align-items: center;
  padding: 20px 28px 20px 22px;
  background: url('@/assets/images/subscribe/gem-bonus-tag.png') no-repeat center / 100% 100%;
  color: #333;
  font-size: 16px;
  font-weight: 700;
  line-height: 1;
  overflow: hidden;
  white-space: nowrap;
}

.web-welcome-store-card__tag--compact {
  font-size: 11px;
  letter-spacing: -0.2px;
}

.web-welcome-store-card__tag-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.web-welcome-store-card__content {
  display: flex;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 34px;
  padding: 12px 8px;
  border-radius: 8px 8px 0 0;
  background: #1d1d29;
}

.web-welcome-store-card__info {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding-top: 8px;
}

.web-welcome-store-card__info strong {
  color: #fff;
  font-size: clamp(16px, 1.5vw, 20px);
  font-weight: 800;
  line-height: 1.1;
  white-space: nowrap;
}

.web-welcome-store-card__info strong span {
  font-weight: 300;
}

.web-welcome-store-card__info s {
  color: #999;
  font-size: 14px;
  line-height: 1.2;
  white-space: nowrap;
}

.web-welcome-store-card__gems {
  display: block;
  width: clamp(56px, 6vw, 100px);
  height: clamp(56px, 6vw, 100px);
  flex-shrink: 0;
  object-fit: contain;
}

.web-welcome-store-card__price {
  display: flex;
  width: 100%;
  min-height: 44px;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  padding: 10px;
  border-radius: 0 0 8px 8px;
  background: linear-gradient(to right, #fffaee, #fffaee 50%, #48e1f9);
  color: #000;
  font-family: 'Radio Canada Big', Arial, sans-serif;
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
}

.web-welcome-store-card__button:focus-visible {
  outline: 3px solid #f4c680;
  outline-offset: 4px;
}

@media (hover: hover) {
  .web-welcome-store-card__button:hover {
    transform: translateY(-2px);
  }
}

@media (max-width: 767px) {
  .web-welcome-store-card__frame {
    min-height: 100px;
  }

  .web-welcome-store-card__button {
    min-height: 96px;
  }

  .web-welcome-store-card__tag {
    inset-block-start: -12px;
    inset-inline-start: -8px;
    max-width: calc(100% + 6px);
    padding: 10px 14px 10px 12px;
    font-size: 12px;
  }

  .web-welcome-store-card__tag--compact {
    font-size: 10px;
  }

  .web-welcome-store-card__content {
    gap: 2px;
    padding: 8px 8px 8px 16px;
  }

  .web-welcome-store-card__info {
    padding-top: 14px;
  }

  .web-welcome-store-card__info strong {
    font-size: 12px;
  }

  .web-welcome-store-card__info s {
    font-size: 10px;
  }

  .web-welcome-store-card__gems {
    width: 52px;
    height: 52px;
  }

  .web-welcome-store-card__price {
    min-height: 34px;
    padding: 8px;
    font-size: 14px;
  }

}

@media (min-width: 1024px) {
  .web-welcome-store-card__tag {
    inset-block-start: -22px;
  }
}
</style>

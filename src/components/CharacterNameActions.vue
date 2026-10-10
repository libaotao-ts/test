<template>
  <div class="character-name-actions" :class="[`is-${variant}`, `is-${size}`]">
    <button
      type="button"
      class="name-action-btn is-like"
      :class="{ active: isLiked, 'is-with-count': showLikeCount }"
      :disabled="likeDisabled"
      :aria-pressed="isLiked ? 'true' : 'false'"
      :aria-label="buildLabel(likeText, likeCountText, showLikeCount)"
      :title="buildLabel(likeText, likeCountText, showLikeCount)"
      @click.stop="toggleLike"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        />
      </svg>
      <span v-if="showLikeCount" class="name-action-count" aria-hidden="true">{{ likeCountText }}</span>
    </button>

    <button
      type="button"
      class="name-action-btn is-favorite"
      :class="{ active: isFavorited, 'is-with-count': showFavoriteCount }"
      :disabled="favoriteDisabled"
      :aria-pressed="isFavorited ? 'true' : 'false'"
      :aria-label="buildLabel(favoriteText, favoriteCountText, showFavoriteCount)"
      :title="buildLabel(favoriteText, favoriteCountText, showFavoriteCount)"
      @click.stop="toggleFavorite"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
        />
      </svg>
      <span v-if="showFavoriteCount" class="name-action-count" aria-hidden="true">{{ favoriteCountText }}</span>
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { getCharacterCollection } from '@/utils/api'

const props = defineProps({
  liked: { type: Boolean, default: false },
  favorited: { type: Boolean, default: false },
  likeCount: { type: [Number, String], default: null },
  favoriteCount: { type: [Number, String], default: null },
  hideZeroCount: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  // 点赞 / 收藏各自独立禁用：其中一个请求在飞时，不应该把另一个按钮也锁住
  disabledLike: { type: Boolean, default: false },
  disabledFavorite: { type: Boolean, default: false },
  variant: { type: String, default: 'overlay' },
  size: { type: String, default: 'md' },
  likeLabel: { type: String, default: '' },
  favoriteLabel: { type: String, default: '' }
})

const emit = defineEmits([
  'toggle-like',
  'toggle-favorite',
  'update:liked',
  'update:favorited',
  'update:likeCount',
  'update:favoriteCount',
  'change'
])
const { t } = useI18n()

const likeText = computed(() => props.likeLabel || t('common.like'))
const favoriteText = computed(() => props.favoriteLabel || t('common.favorite'))

const normalizeCount = value => {
  if (value === null || value === undefined || value === '') return null
  const count = Number(value)
  if (!Number.isFinite(count) || count < 0) return null
  return Math.floor(count)
}

const formatCount = count => {
  if (count < 1000) return String(count)
  if (count < 1000000) {
    const thousands = Math.round((count / 1000) * 10) / 10
    return thousands >= 1000 ? '1m' : `${thousands}k`
  }
  return `${Math.round((count / 1000000) * 10) / 10}m`
}

const isLiked = computed(() => Boolean(props.liked))
const isFavorited = computed(() => Boolean(props.favorited))
const likeDisabled = computed(() => props.disabled || props.disabledLike)
const favoriteDisabled = computed(() => props.disabled || props.disabledFavorite)
const likeCountValue = computed(() => normalizeCount(props.likeCount))
const favoriteCountValue = computed(() => normalizeCount(props.favoriteCount))

const nextCount = (count, active) =>
  count === null ? null : Math.max(0, count + (active ? 1 : -1))

const toggleLike = () => {
  if (likeDisabled.value) return
  const active = !isLiked.value
  const count = nextCount(likeCountValue.value, active)
  emit('update:liked', active)
  emit('update:likeCount', count)
  emit('toggle-like', active)
  emit('change', { type: 'like', active, count })
}

const toggleFavorite = () => {
  if (favoriteDisabled.value) return
  const active = !isFavorited.value
  const count = nextCount(favoriteCountValue.value, active)
  emit('update:favorited', active)
  emit('update:favoriteCount', count)
  emit('toggle-favorite', active)
  emit('change', { type: 'favorite', active, count })
}

const showLikeCount = computed(() => likeCountValue.value !== null &&
  !(props.hideZeroCount && likeCountValue.value === 0))
const showFavoriteCount = computed(() => favoriteCountValue.value !== null &&
  !(props.hideZeroCount && favoriteCountValue.value === 0))

const likeCountText = computed(() => (likeCountValue.value === null ? '' : formatCount(likeCountValue.value)))
const favoriteCountText = computed(() => (favoriteCountValue.value === null ? '' : formatCount(favoriteCountValue.value)))

const buildLabel = (label, countText, visible) =>
  visible && countText ? `${label}, ${countText}` : label

</script>

<style scoped lang="scss">
.character-name-actions {
  display: inline-flex;
  align-items: center;
  flex: none;
  gap: 8px;
  line-height: 0;
  // 手机端连续点按点赞 / 收藏会被浏览器当成双击，触发页面缩放。
  // manipulation 只关掉双击缩放，保留滚动和双指缩放，不影响这两个按钮以外的行为。
  touch-action: manipulation;

  .name-action-btn {
    width: 28px;
    height: 28px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.35);
    color: #ffffff;
    cursor: pointer;
    touch-action: manipulation;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;

    svg {
      width: 16px;
      height: 16px;
      flex: none;
      display: block;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    &.is-with-count {
      flex-direction: column;
      justify-content: center;
      width: auto;
      height: auto;
      min-width: 38px;
      padding: 5px 9px;
      gap: 2px;
      border-radius: 13px;
      line-height: 1;
    }

    &:not(:disabled):hover {
      background: rgba(0, 0, 0, 0.55);
      transform: translateY(-1px);
    }

    &:not(:disabled):active {
      transform: scale(0.92);
    }

    &.active svg {
      animation: character-name-action-pop 0.32s ease;
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 0.6;
    }

    &:focus-visible {
      outline: 2px solid #826efe;
      outline-offset: 2px;
    }

    &.is-like.active {
      background: rgba(255, 77, 109, 0.18);
      color: #ff4d6d;

      svg {
        fill: #ff4d6d;
      }
    }

    &.is-favorite.active {
      background: rgba(244, 198, 128, 0.18);
      color: #f4c680;

      svg {
        fill: #f4c680;
      }
    }
  }

  .name-action-count {
    font-size: 12px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0;
    opacity: 0.92;
  }

  &.is-plain {
    gap: 10px;

    .name-action-btn {
      width: 34px;
      height: 34px;
      background: rgba(255, 255, 255, 0.12);
      color: rgba(255, 255, 255, 0.85);

      svg {
        width: 18px;
        height: 18px;
      }

      &.is-with-count {
        min-width: 44px;
        padding: 6px 10px;
        gap: 3px;
        border-radius: 14px;
      }

      &:hover {
        background: rgba(255, 255, 255, 0.22);
        color: #ffffff;
      }

      &.is-like.active {
        background: rgba(255, 77, 109, 0.2);
      }

      &.is-favorite.active {
        background: rgba(244, 198, 128, 0.2);
      }
    }

    .name-action-count {
      font-size: 12px;
    }
  }

  &.is-sm {
    gap: 6px;

    .name-action-btn {
      width: 24px;
      height: 24px;

      svg {
        width: 14px;
        height: 14px;
      }

      &.is-with-count {
        min-width: 34px;
        padding: 4px 6px;
        gap: 2px;
        border-radius: 12px;
      }
    }

    .name-action-count {
      font-size: 10px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .name-action-btn {
      transition: none;

      &:hover,
      &:active {
        transform: none;
      }

      &.active svg {
        animation: none;
      }
    }
  }

  @media (max-width: 767px) {
    &.is-sm {
      .name-action-btn.is-with-count {
        min-width: 32px;
        padding: 3px 5px;
        gap: 1px;
      }

      .name-action-count {
        font-size: 10px;
      }
    }
  }
}

@keyframes character-name-action-pop {
  0% {
    transform: scale(1);
  }

  40% {
    transform: scale(1.25);
  }

  100% {
    transform: scale(1);
  }
}
</style>

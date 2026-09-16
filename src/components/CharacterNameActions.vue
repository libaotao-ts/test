<template>
  <!--
    角色名字旁的「点赞 / 收藏」按钮组。
    - 高亮态：liked / favorited 作为初始值，点击后组件内自己切换
    - 数量：likeCount / favoriteCount（传 null 则退化为纯图标圆形按钮，不显示数字）
    - 点击：本地即时更新「高亮 + 数字」，并把结果抛给父级（change / update:xxx）
    - 接口：组件内不发请求，父级监听事件调用接口即可；失败时用 props 回滚
  -->
  <div class="character-name-actions" :class="[`is-${variant}`, `is-${size}`]">
    <button
      type="button"
      class="name-action-btn is-like"
      :class="{ active: isLiked, 'is-with-count': showLikeCount }"
      :disabled="disabled"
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
      :disabled="disabled"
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
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  // 已点赞 / 已收藏：作为初始状态，父级也可用它回填接口数据
  liked: { type: Boolean, default: false },
  favorited: { type: Boolean, default: false },
  // 数量：数字或数字字符串；传 null / undefined / '' 时不显示数字（只显示圆形图标按钮）
  likeCount: { type: [Number, String], default: null },
  favoriteCount: { type: [Number, String], default: null },
  // 数量为 0 时是否隐藏数字（后端数据未接入时可以打开，避免整页都是 0）
  hideZeroCount: { type: Boolean, default: false },
  // 接接口期间可以置灰按钮，避免重复请求
  disabled: { type: Boolean, default: false },
  // overlay：压在图片/卡片上使用（深色毛玻璃底）；plain：页面纯色背景上使用
  variant: { type: String, default: 'overlay' },
  // 按钮尺寸：sm 用于列表卡片，md 用于详情页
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

// 未传文案时回落到通用 i18n 文案，保证无障碍朗读和 hover 提示不为空
const likeText = computed(() => props.likeLabel || t('common.like'))
const favoriteText = computed(() => props.favoriteLabel || t('common.favorite'))

// 数量归一化：空值视为「不展示数字」，其余统一成非负整数
const normalizeCount = value => {
  if (value === null || value === undefined || value === '') return null
  const count = Number(value)
  if (!Number.isFinite(count) || count < 0) return null
  return Math.floor(count)
}

// 大数缩写：999 → 999，1250 → 1.3k，12000 → 12k，1200000 → 1.2m
const formatCount = count => {
  if (count < 1000) return String(count)
  if (count < 1000000) {
    const thousands = Math.round((count / 1000) * 10) / 10
    return thousands >= 1000 ? '1m' : `${thousands}k`
  }
  return `${Math.round((count / 1000000) * 10) / 10}m`
}

// ---------- 交互状态 ----------
// 以 props 作为初始值，点击后由组件自己维护（本地即时响应），同时把新状态抛给父级。
// 父级要做「接口持久化」时，监听 change / update:xxx 即可；不接接口时点按也有完整的视觉反馈。
const isLiked = ref(Boolean(props.liked))
const isFavorited = ref(Boolean(props.favorited))
const likeCountValue = ref(normalizeCount(props.likeCount))
const favoriteCountValue = ref(normalizeCount(props.favoriteCount))

// 接口数据晚于组件挂载返回时，用父级最新值覆盖本地状态
watch(() => props.liked, value => { isLiked.value = Boolean(value) })
watch(() => props.favorited, value => { isFavorited.value = Boolean(value) })
watch(() => props.likeCount, value => { likeCountValue.value = normalizeCount(value) })
watch(() => props.favoriteCount, value => { favoriteCountValue.value = normalizeCount(value) })

// 数字按 +1 / -1 变化，最低到 0；本身不展示数字（null）时保持不展示
const changeCount = (countRef, delta) => {
  if (countRef.value === null) return
  countRef.value = Math.max(0, countRef.value + delta)
}

const toggleLike = () => {
  if (props.disabled) return
  isLiked.value = !isLiked.value
  changeCount(likeCountValue, isLiked.value ? 1 : -1)
  emit('update:liked', isLiked.value)
  emit('update:likeCount', likeCountValue.value)
  emit('toggle-like', isLiked.value)
  emit('change', { type: 'like', active: isLiked.value, count: likeCountValue.value })
}

const toggleFavorite = () => {
  if (props.disabled) return
  isFavorited.value = !isFavorited.value
  changeCount(favoriteCountValue, isFavorited.value ? 1 : -1)
  emit('update:favorited', isFavorited.value)
  emit('update:favoriteCount', favoriteCountValue.value)
  emit('toggle-favorite', isFavorited.value)
  emit('change', { type: 'favorite', active: isFavorited.value, count: favoriteCountValue.value })
}

// ---------- 展示 ----------
const showLikeCount = computed(() => likeCountValue.value !== null &&
  !(props.hideZeroCount && likeCountValue.value === 0))
const showFavoriteCount = computed(() => favoriteCountValue.value !== null &&
  !(props.hideZeroCount && favoriteCountValue.value === 0))

const likeCountText = computed(() => (likeCountValue.value === null ? '' : formatCount(likeCountValue.value)))
const favoriteCountText = computed(() => (favoriteCountValue.value === null ? '' : formatCount(favoriteCountValue.value)))

// 无障碍：有数字时把数字一起读出来，例如「Like, 1.2k」
const buildLabel = (label, countText, visible) =>
  visible && countText ? `${label}, ${countText}` : label
</script>

<style scoped lang="scss">
.character-name-actions {
  display: inline-flex;
  align-items: center;
  flex: none;
  gap: 8px;
  line-height: 0; // 避免撑高父级文字行高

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
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;

    svg {
      width: 16px;
      height: 16px;
      flex: none;
      display: block;
      // 默认空心态，选中后再填充
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    // 带数量时改为竖向排列：图标在上、数字在下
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

    // 点击激活时图标轻微弹一下，配合数字变化给出反馈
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

    // 点赞高亮：粉色实心
    &.is-like.active {
      background: rgba(255, 77, 109, 0.18);
      color: #ff4d6d;

      svg {
        fill: #ff4d6d;
      }
    }

    // 收藏高亮：主题金色实心
    &.is-favorite.active {
      background: rgba(244, 198, 128, 0.18);
      color: #f4c680;

      svg {
        fill: #f4c680;
      }
    }
  }

  // 数量文字：等宽数字避免数字变化时按钮宽度跳动
  .name-action-count {
    font-size: 12px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0;
    opacity: 0.92;
  }

  // 页面纯色背景上的轻量样式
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

  // 列表卡片上的紧凑尺寸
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

  // 窄屏下首页/搜索是多列小卡片，数字和内边距再压缩一档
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

// 激活时的弹一下动画（名字带前缀避免与其他组件的 keyframes 冲突）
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

<template>
    <div ref="cardRef" class="item" data-scroll-card="1">
        <!-- 首屏（首行）卡片直接加载，不走懒加载：
             懒加载会先渲染占位图、再等一个 rAF 才换真图，
             对已经在视口内的卡片是纯损耗 -->
        <img
            v-if="eager"
            ref="imgRef"
            class="pic"
            :class="{ 'is-unavailable': isImageUnavailable }"
            :src="displayCover"
            @load="handleImageLoad"
            @error="handleImageError"
            loading="eager"
            decoding="async"
            fetchpriority="high"
            alt=""
        />
        <img
            v-else
            ref="imgRef"
            class="pic"
            :class="{ 'is-unavailable': isImageUnavailable }"
            v-lazyload.manual-error.noreload="displayCover"
            @load="handleImageLoad"
            @error="handleImageError"
            loading="lazy"
            decoding="async"
            fetchpriority="low"
            alt=""
        />
        <div class="mask"></div>
        <button
          v-if="isStarting"
          type="button"
          class="chat-starting-overlay"
          disabled
          aria-live="polite"
        >
          <span class="chat-starting-spinner" aria-hidden="true"></span>
          <span>{{ startingText }}</span>
        </button>
        <div class="lock-box" v-if="notPaid(item)">
            <img src="@/assets/pic/lock-icon.png" alt="" />
        </div>
        <!-- 右上角点赞 / 收藏：复用角色主页那套按钮 -->
        <CharacterCardActions :item="item" />
        <div class="item-info">
            <div class="title-row">
                <div class="title" :title="item.name">{{ item.name }}</div>
            </div>
            <div class="tags">
            <template v-for="(i, index) in displayTags" :key="index">
                <div v-if="index < 2">
                <span>{{ i }}</span>
                </div>
            </template>
            </div>
            <div class="desc text-ellipsis" v-if="item.bio">{{ item.bio }}</div>
        </div>
    </div>
</template>

<script setup lang="ts">
import defaultCover from '@/assets/pic/img_default.png'
import CharacterCardActions from '@/components/CharacterCardActions.vue'
import { useMainStore } from '@/store/main'
import { queryCharacter } from '@/utils/api'
import { getFailedImageUrl, isExpiringMediaUrl } from '@/utils/mediaUrl'
import { computed, onMounted, onUnmounted, ref } from 'vue'

interface CharacterImageFields {
  cover?: string
  webp_cover?: string
  thumbnail_cover?: string
  avatar?: string
}

const props = defineProps({
  item: {
    type: Object as () => {
            uuid?: string;
            thumbnail_cover?: string;
            webp_cover?: string;
            cover?: string;
            avatar?: string;
            name: string;
            personality: string[];
            bio?: string;
            like_count?: number;
            favorite_count?: number;
            is_like?: boolean;
            is_favorite?: boolean;
            stats?: { likes?: number; favorites?: number };
        },
    required: true
  },
  skuList: {
    type: Array as () =>any,
    required: true
  },
  // 首屏卡片：跳过懒加载，直接以高优先级加载真图
  eager: {
    type: Boolean,
    default: false
  },
  isStarting: {
    type: Boolean,
    default: false
  },
  startingText: {
    type: String,
    default: 'Loading...'
  }
})

const emit = defineEmits<{
  (event: 'images-refreshed', payload: CharacterImageFields & { uuid: string }): void
}>()

const preferWebp = ref(false)
const fallbackCover = ref('')
const refreshedProfile = ref<CharacterImageFields | null>(null)
const isImageUnavailable = ref(false)
const cardRef = ref<HTMLElement | null>(null)
const imgRef = ref<HTMLImageElement | null>(null)
const mainStore = useMainStore()
const failedCoverSources = new Set<string>()
let profileRefreshAttempted = false
let upgradeTimer: number | undefined
let removeLoadListener: (() => void) | undefined

const normalizeImageUrl = (url?: string) => {
  const value = String(url || '').trim()
  if (!value) return ''

  try {
    return new URL(value, window.location.href).href
  } catch {
    return value
  }
}
const localDefaultCover = normalizeImageUrl(defaultCover)

const getBaseCover = () => {
  return normalizeImageUrl(
    refreshedProfile.value?.thumbnail_cover ||
    refreshedProfile.value?.cover ||
    props.item.thumbnail_cover ||
    props.item.cover
  )
}

const getWebpCover = () => {
  return normalizeImageUrl(
    refreshedProfile.value?.webp_cover ||
    props.item.webp_cover
  )
}

const getOrderDelay = () => {
  const el = cardRef.value
  const parent = el?.parentElement
  if (!el || !parent) return 0

  const cards = Array.from(parent.querySelectorAll('[data-scroll-card="1"]'))
  const orderIndex = cards.indexOf(el)
  if (orderIndex < 0) return 0

  // Stagger webp upgrades to better match list display order.
  return orderIndex * 120
}

onMounted(() => {
  const baseSrc = getBaseCover()
  const webpSrc = getWebpCover()
  if (!webpSrc || !baseSrc || webpSrc === baseSrc) return

  const connection = (navigator as Navigator & {
        connection?: {
            saveData?: boolean;
            downlink?: number;
            rtt?: number;
        }
    }).connection

  const downlink = typeof connection?.downlink === 'number' ? connection.downlink : undefined
  const rtt = typeof connection?.rtt === 'number' ? connection.rtt : undefined
  const saveDataEnabled = Boolean(connection?.saveData)

  if (saveDataEnabled) return

  let delay = 900
  if ((downlink !== undefined && downlink < 1.5) || (rtt !== undefined && rtt > 320)) {
    delay = 1600
  } else if ((downlink !== undefined && downlink < 5) || (rtt !== undefined && rtt > 180)) {
    delay = 1000
  } else {
    delay = 450
  }

  const orderDelay = getOrderDelay()
  const startWebpUpgrade = () => {
    if (upgradeTimer) return
    upgradeTimer = window.setTimeout(() => {
      preferWebp.value = true
    }, delay + orderDelay)
  }

  const onImgLoad = (event: Event) => {
    const loadedSrc = (event.target as HTMLImageElement).currentSrc || (event.target as HTMLImageElement).src || ''
    if (!loadedSrc) return
    if (loadedSrc === baseSrc || loadedSrc.endsWith(baseSrc)) {
      startWebpUpgrade()
    }
  }

  const imgEl = imgRef.value
  if (imgEl) {
    imgEl.addEventListener('load', onImgLoad)
    removeLoadListener = () => {
      imgEl.removeEventListener('load', onImgLoad)
    }
  }
})

onUnmounted(() => {
  if (upgradeTimer) {
    window.clearTimeout(upgradeTimer)
  }
  if (removeLoadListener) {
    removeLoadListener()
  }
})

const displayCover = computed(() => {
  if (fallbackCover.value) return fallbackCover.value
  const webpSrc = getWebpCover()
  if (preferWebp.value && webpSrc) return webpSrc
  return getBaseCover() || webpSrc
})

const getRemoteFallbackCandidates = () => {
  const candidates = [
    refreshedProfile.value?.cover,
    refreshedProfile.value?.thumbnail_cover,
    refreshedProfile.value?.webp_cover,
    refreshedProfile.value?.avatar,
    props.item.avatar,
    props.item.webp_cover,
    props.item.cover,
    props.item.thumbnail_cover
  ]
    .map(normalizeImageUrl)
    .filter(Boolean)

  return Array.from(new Set(candidates))
}

const useNextRemoteFallback = () => {
  const nextCover = getRemoteFallbackCandidates()
    .find(url => !failedCoverSources.has(url))

  fallbackCover.value = nextCover || localDefaultCover
}

const loadCharacterProfileCover = async(): Promise<CharacterImageFields | null> => {
  const characterId = String(props.item.uuid || '').trim()
  const userId = String(mainStore.user?.user_id || localStorage.getItem('currentUserId') || '').trim()
  if (!characterId || !userId) return null

  try {
    const res = await queryCharacter({ userId, characterId: [characterId] })
    const profile = Array.isArray(res) ? res[0] : null
    if (!profile) return null

    const freshImages: CharacterImageFields = {}
    const imageFields: Array<keyof CharacterImageFields> = [
      'cover',
      'webp_cover',
      'thumbnail_cover',
      'avatar'
    ]
    imageFields.forEach((field) => {
      const value = normalizeImageUrl(profile[field])
      if (value) freshImages[field] = value
    })
    if (!Object.keys(freshImages).length) return null

    refreshedProfile.value = freshImages
    emit('images-refreshed', { uuid: characterId, ...freshImages })
    return freshImages
  } catch (error) {
    console.error('获取角色资料封面失败:', error)
    return null
  }
}

const handleImageLoad = () => {
  isImageUnavailable.value = false
}

// 首页封面按「续签原图 -> 其他真实图片 -> 本地占位图」逐级降级。
const handleImageError = async(event: Event) => {
  const failedSource = normalizeImageUrl(
    getFailedImageUrl(event) || displayCover.value
  )
  if (failedSource) failedCoverSources.add(failedSource)
  isImageUnavailable.value = true

  // WebP 是在基础封面成功加载后才升级的；失败时先回退到已经成功过的基础图。
  if (preferWebp.value && failedSource !== localDefaultCover) {
    preferWebp.value = false
    isImageUnavailable.value = false
    return
  }
  if (!failedSource || failedSource === localDefaultCover) return

  if (isExpiringMediaUrl(failedSource) && !profileRefreshAttempted) {
    profileRefreshAttempted = true
    await loadCharacterProfileCover()
  }

  useNextRemoteFallback()
}

const displayTags = computed(() => props.item.personality?.slice(0, 2) || [])

// 角色付费
const notPaid = (item: any) => {
  if (props.skuList.length === 0) {
    return false
  } else {
    const res = props.skuList.find((skuItem) => skuItem.sku === item.uuid)
    if (!res) {
      return false
    }
    return !res?.paid
  }
}


</script>

<style scoped lang="scss">
.item{
    // 尺寸必须由本组件自己撑满，不能依赖父组件的 .item 规则：
    // 父级的规则现在只作用于 .list 的直接子元素（外层包裹 div），
    // 一旦这里没有确定高度，.img/.pic 的 height:100% 会失去参照，
    // 卡片高度就退化成图片的自然高度 —— 每张图比例不同，卡片就高矮不一了
    width: 100%;
    height: 100%;
    // .mask/.lock-box/.item-info 都是绝对定位，需要本组件自己的定位参照
    position: relative;
    border-radius:16px;
    overflow: hidden;
    transform: translateZ(0);
    will-change: transform;
    background: #2a2a2a;
}

.pic {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    transition: transform 0.35s ease, opacity 0.2s ease;
}

.pic.is-unavailable {
    opacity: 0;
}

// 悬浮：卡片内的图片放大并顺时针旋转 10°
// 放大倍数取 1.25。
// 注意：这个倍数小于「旋转 10° 后完全铺满卡片」所需的约 1.25
// （cos10° + sin10°×(高/宽) ≈ cos10° + sin10°×(20/13) ≈ 1.25），
// 所以旋转后卡片四角会露出底色（#2a2a2a）。这是当前的实际效果；
// 若希望旋转后完全不露底色，把倍数提到 1.25 以上即可。
@media (hover: hover) {
    .item:hover .pic {
        transform: scale(1.25) rotate(10deg);
    }
}

.mask {
    width: 100%;
    height: 60%;
    border-radius: 16px;
    background: linear-gradient(to bottom, rgba(0, 0, 0, 0), #302e3b);
    position: absolute;
    z-index: 9;
    bottom: 0;
    left: 0;
}

.chat-starting-overlay {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  padding: 12px;
  border: 0;
  color: #fff;
  background: rgba(12, 14, 18, 0.78);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: progress;
}

.chat-starting-spinner {
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: chat-starting-spin 0.75s linear infinite;
}

@keyframes chat-starting-spin {
  to { transform: rotate(360deg); }
}

.lock-box {
    position: absolute;
    width: 40px;
    height: 30px;
    background-color: #ff4bf8;
    top: 0;
    left: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 16px 0 16px 0;

    img {
        max-width: 50%;
        max-height: 50%;
    }
}

.item-info {
    width: 100%;
    padding: 16px 0;
    position: absolute;
    z-index: 9;
    bottom: 0;
    left: 0;
    transition: height 0.3s ease-in-out;

    .title {
        color: white;
        font-size: 18px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        flex: 1 1 auto;
        min-width: 0;
    }

    .title-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 0 12px;
    }

    .tags {
        height: 24px;
        display: flex;
        flex-wrap: wrap;
        // margin: 10px 0;
        overflow: hidden;
        padding: 0 12px;

        > div {
        // background-color: rgba(0, 0, 0, 0.18);
        // backdrop-filter: blur(8px);
        // -webkit-backdrop-filter: blur(8px);
        background-color: rgba(30, 30, 30, 0.8);
        padding: 4px;
        border-radius: 4px;
        margin-right: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        height: 24px;
        overflow: hidden;
        font-size: 16px;
        color: #c5c5c5;
        white-space: nowrap;
        }
    }

    .desc {
        width: 100%;
        font-size: 14px;
        color: rgba(255, 255, 255, 0.75);
        line-height: 1.5;
        line-clamp: 3;
        -webkit-line-clamp: 3;
        // backdrop-filter: blur(8px);
        // background-color: rgba(0, 0, 0, 0.4);
        // -webkit-backdrop-filter: blur(8px);
        padding: 5px;
        padding: 0 12px;
        margin-top: 10px;
    }
}
</style>

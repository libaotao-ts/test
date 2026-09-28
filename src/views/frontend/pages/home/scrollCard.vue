<template>
    <div ref="cardRef" class="item" data-scroll-card="1">
        <!-- 首屏（首行）卡片直接加载，不走懒加载：
             懒加载会先渲染占位图、再等一个 rAF 才换真图，
             对已经在视口内的卡片是纯损耗 -->
        <img
            v-if="eager"
            ref="imgRef"
            class="pic"
            :src="displayCover"
            loading="eager"
            decoding="async"
            fetchpriority="high"
            alt=""
        />
        <img
            v-else
            ref="imgRef"
            class="pic"
            v-lazyload="displayCover"
            loading="lazy"
            decoding="async"
            fetchpriority="low"
            alt=""
        />
        <div class="mask"></div>
        <div class="lock-box" v-if="notPaid(item)">
            <img src="@/assets/pic/lock-icon.png" alt="" />
        </div>
        <div class="item-info">
            <div class="title-row">
                <div class="title" :title="item.name">{{ item.name }}</div>
                <CharacterNameActions
                    variant="overlay"
                    size="sm"
                    :liked="interaction.liked"
                    :favorited="interaction.favorited"
                    :like-count="interaction.likes"
                    :favorite-count="interaction.favorites"
                    :disabled-like="pendingInteractions.like"
                    :disabled-favorite="pendingInteractions.favorite"
                    :like-label="t('common.like')"
                    :favorite-label="t('common.favorite')"
                    @change="handleNameActionChange"
                />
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
import { computed, onActivated, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import CharacterNameActions from '@/components/CharacterNameActions.vue'
import { applyPendingInteractionIntent, clearInteractionIntent, markInteractionIntent, resolveInteractionState, submitCharacterInteraction } from '@/shared/characterInteraction'

const { t } = useI18n()

const props = defineProps({
  item: {
        type: Object as () => {
            uuid?: string;
            thumbnail_cover?: string;
            webp_cover?: string;
            cover?: string;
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
  }
})

// 服务端可能落后于本地那次点击：先用本地意图修正初始状态
const interaction = reactive(resolveInteractionState({
  characterId: props.item.uuid,
  liked: props.item.is_like,
  favorited: props.item.is_favorite,
  likes: props.item.stats?.likes ?? 0,
  favorites: props.item.stats?.favorites ?? 0
}))
// 点赞 / 收藏各自的在途状态：互不阻塞，快速连点两个按钮时不会丢请求
const pendingInteractions = reactive({ like: false, favorite: false })

// 首页被 keep-alive 缓存：从角色主页点完赞 / 收藏回来时卡片不会重建，
// 这里在页面重新激活时把本地还没被服务端确认的点击意图再叠加一次，
// 让卡片上的状态和数量跟角色主页保持一致（服务端追上后意图会自动清理）。
const syncInteractionIntent = () => {
  const merged = applyPendingInteractionIntent({
    characterId: props.item.uuid,
    liked: interaction.liked,
    favorited: interaction.favorited,
    likes: interaction.likes,
    favorites: interaction.favorites
  })
  interaction.liked = merged.liked
  interaction.favorited = merged.favorited
  interaction.likes = merged.likes
  interaction.favorites = merged.favorites
}

onActivated(syncInteractionIntent)

// 首页「热门」列表的接口不带点赞 / 收藏字段，列表加载后会用角色详情接口补一次
// （见 home-cate 的 hydrateMissingInteractions）。补上之后卡片跟着刷新一次，
// 否则数量会一直停在 0；有本地未确认的点击时仍以本地意图为准。
watch(
  () => [
    props.item.is_like,
    props.item.is_favorite,
    props.item.stats?.likes,
    props.item.stats?.favorites
  ],
  () => {
    const resolved = resolveInteractionState({
      characterId: props.item.uuid,
      liked: props.item.is_like,
      favorited: props.item.is_favorite,
      likes: props.item.stats?.likes ?? 0,
      favorites: props.item.stats?.favorites ?? 0
    })
    interaction.liked = resolved.liked
    interaction.favorited = resolved.favorited
    interaction.likes = resolved.likes
    interaction.favorites = resolved.favorites
  }
)

const handleNameActionChange = async({ type, active, count }) => {
  if (pendingInteractions[type]) return

  const isLike = type === 'like'
  const previous = isLike
    ? { liked: interaction.liked, likes: interaction.likes }
    : { favorited: interaction.favorited, favorites: interaction.favorites }

  if (isLike) {
    interaction.liked = active
    interaction.likes = count
  } else {
    interaction.favorited = active
    interaction.favorites = count
  }

  // 先落地到本地：后端落库慢，退出再进来时靠本地意图兜住
  markInteractionIntent(props.item.uuid, type, active)

  pendingInteractions[type] = true
  const { ok } = await submitCharacterInteraction({
    type,
    active,
    characterId: props.item.uuid
  })
  pendingInteractions[type] = false

  // 只回滚失败的那一项
  if (!ok) {
    clearInteractionIntent(props.item.uuid, type)
    Object.assign(interaction, previous)
  }
}

const preferWebp = ref(false)
const cardRef = ref<HTMLElement | null>(null)
const imgRef = ref<HTMLImageElement | null>(null)
let upgradeTimer: number | undefined
let removeLoadListener: (() => void) | undefined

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
  const baseSrc = props.item.thumbnail_cover || props.item.cover
  const webpSrc = props.item.webp_cover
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
  const baseSrc = props.item.thumbnail_cover || props.item.cover
  if (preferWebp.value && props.item.webp_cover) return props.item.webp_cover
  return baseSrc || props.item.webp_cover
})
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
    transition: transform 0.35s ease;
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

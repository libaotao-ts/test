<template>
    <div ref="cardRef" class="item" data-scroll-card="1">
                <img
                    ref="imgRef"
                    class="pic"
                    v-lazyload="displayCover"
                    loading="lazy"
                    decoding="async"
                    fetchpriority="low"
                    alt=""
                />
        <!-- <img class="pic" v-lazyload="item.cover" alt=""> -->
        <div class="mask"></div>
        <div class="lock-box" v-if="notPaid(item)">
            <img src="@/assets/pic/lock-icon.png" alt="" />
        </div>
        <div class="item-info">
            <div class="title" :title="item.name">{{ item.name }}</div>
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
import { computed, onMounted, onUnmounted, ref } from 'vue'

const props = defineProps({
  item: {
    type: Object as () => {
                        thumbnail_cover?: string;
            webp_cover?: string;
            cover?: string;
            name: string;
            personality: string[];
            bio?: string
        },
    required: true
  },
  skuList: {
    type: Array as () =>any,
    required: true
  }
})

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

  // Prefer low bandwidth usage for users who explicitly enabled data saver.
  if (saveDataEnabled) return

  // Use link quality (Mbps + RTT) instead of network generation labels.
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
// 放大倍数取 1.28 是为了让旋转后的图仍能铺满卡片（卡片约 13:20，
// 旋转 10° 后完全覆盖所需的倍数约 cos10° + sin10°×(高/宽) ≈ 1.25），避免露出卡片底色
@media (hover: hover) {
    .item:hover .pic {
        transform: scale(1.08) rotate(10deg);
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

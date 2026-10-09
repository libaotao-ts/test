<template>
  <div class="story-feed-item" :style="posterVarStyle">
    <video
      v-if="hasVideo && mountVideo"
      ref="videoRef"
      class="story-media"
      :src="character.video"
      :poster="posterSrc"
      muted
      loop
      playsinline
      webkit-playsinline
      preload="metadata"
      @error="onVideoError"
    ></video>
    <img
      v-else
      class="story-media"
      :src="imgSrc"
      alt=""
      @error="onImgError"
    />

    <div class="story-cta-layer">
      <button class="story-cta" type="button" @click="emit('start', character)">
        <span class="story-cta-spark" aria-hidden="true">✦</span>
        <span class="story-cta-text">{{ $t('story.startYourStory') }}</span>
        <span class="story-cta-spark" aria-hidden="true">✦</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import IMG_DEFAULT from '@/assets/pic/img_default.png'
import { computed, onBeforeUnmount, onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps({
  character: { type: Object, required: true },
  // 是否是当前这一屏（决定播还是停）
  active: { type: Boolean, default: false },
  // 是否挂 <video>（只给当前 ±1 挂，控制并发下载数）
  mountVideo: { type: Boolean, default: false },
  muted: { type: Boolean, default: true }
})

const emit = defineEmits(['start'])

const videoRef = ref(null)
// video/video 里的 src 挂了（或字段脏数据）后退回静态图
const videoFailed = ref(false)

const hasVideo = computed(() => Boolean(props.character?.video) && !videoFailed.value)

// 兜底图只走安全字段。photos[] 每一项都带 paid / price，
// 退到 ultra_hd / large 这类会把付费锁图免费全屏放出来，所以一律不碰。
// cover 优先于 webp_cover：两者是同一张画，但 webp_cover 被压成了 320x487 的低清版，
// 体积反而是 cover 的 10~60 倍（实测一页 10 个角色：25.0MB vs 1.52MB）。
const posterSrc = computed(() => {
  const c = props.character || {}
  return c.cover || c.webp_cover || c.thumbnail_cover || c.avatar || IMG_DEFAULT
})

const imgSrc = ref(IMG_DEFAULT)
watch(posterSrc, (value) => { imgSrc.value = value || IMG_DEFAULT }, { immediate: true })

// 宽屏下的模糊背景用同一张 poster，用 CSS 变量传进去，避免在样式里拼字符串
const posterVarStyle = computed(() => ({
  '--story-poster': `url("${posterSrc.value}")`
}))

const onImgError = () => { imgSrc.value = IMG_DEFAULT }
const onVideoError = () => { videoFailed.value = true }

const playGuarded = (video) => {
  try {
    const played = video.play()
    // iOS 低电量模式下 play() 直接 reject；快速甩动时被暂停的 video 也会 reject。
    // 不 catch 会在控制台冒未捕获的 promise，且画面看起来像卡死（实际停在 poster）。
    if (played && typeof played.then === 'function') {
      played.catch(() => {})
    }
  } catch {
    // 忽略：停在 poster 即可
  }
}

const syncPlayback = () => {
  const video = videoRef.value
  if (!video) return

  // 静音状态在这里落地。模板里的静态 muted 只是起播前的初值（
  // 非静音自动播放会被浏览器拦掉），后续跟随页面上的开关。
  video.muted = props.muted

  if (props.active && !document.hidden) {
    playGuarded(video)
  } else {
    video.pause()
  }
}

// videoRef 从 null 变成元素的那一次也会触发，正好覆盖「首次挂载」和
// 「滑动后新进入 ±1 窗口」两种情况。flush post 保证 ref 已经指向真实元素。
watch([() => props.active, () => props.muted, videoRef], syncPlayback, { flush: 'post' })

// 离开 ±1 窗口时摘掉 <video>。watcher 默认 pre flush，会在 DOM 更新（元素被移除）
// 之前执行，所以这时候还来得及断流。
watch(() => props.mountVideo, (mounted) => {
  if (mounted) return
  teardownVideo()
})

const teardownVideo = () => {
  const video = videoRef.value
  if (!video) return
  video.pause()
  // 只 pause 不会中断已经在跑的下载，清掉 src 再 load() 才是真正断流
  video.removeAttribute('src')
  video.load()
}

// 切到后台/别的标签页时停掉，否则会一直偷偷拉 mp4
const onVisibilityChange = () => { syncPlayback() }

onMounted(() => {
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onUnmounted(() => {
  document.removeEventListener('visibilitychange', onVisibilityChange)
})

onBeforeUnmount(teardownVideo)
</script>

<style lang="scss" scoped>
  .story-feed-item {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #000;

    .story-media {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  // 按钮层铺满整屏但本身不吃手势（否则拖拽/点击都会被它拦掉），
  // 只有里面的按钮自己 pointer-events: auto。
  // 位置对齐参考图：胶囊落在画面偏下约三成处，不是贴底。
  .story-cta-layer {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 20%;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    z-index: 2;
  }

  .story-cta {
    pointer-events: auto;
    display: inline-flex;
    align-items: center;
    gap: calc(8 / 16 * 1rem);
    height: calc(48 / 16 * 1rem);
    padding: 0 calc(26 / 16 * 1rem);
    border-radius: 999px;
    border: 1px solid rgba(255, 239, 99, 0.55);
    background: rgba(20, 20, 39, 0.55);
    backdrop-filter: blur(6px);
    cursor: pointer;
    transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;

    .story-cta-text {
      font-size: calc(16 / 16 * 1rem);
      font-weight: 600;
      color: #ffef63;
      white-space: nowrap;
    }

    .story-cta-spark {
      font-size: calc(12 / 16 * 1rem);
      line-height: 1;
      color: #ffef63;
    }

    &:hover {
      background: rgba(20, 20, 39, 0.75);
      border-color: #ffef63;
    }

    &:active {
      transform: scale(0.97);
    }
  }

  // 宽屏（桌面）下 9:16 的竖屏视频铺满 1440px 宽会被裁到只剩中间一小条，
  // 所以限制成居中的 9:16 竖栏，两侧用同一张图做模糊背景填充。
  @media (min-width: 768px) {
    .story-feed-item {
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: center / cover no-repeat var(--story-poster, none);
        filter: blur(40px) brightness(0.45);
        transform: scale(1.15);
      }

      .story-media {
        position: relative;
        width: min(100%, 100dvh * 9 / 16);
        margin: 0 auto;
        border-radius: calc(16 / 16 * 1rem);
      }
    }
  }
</style>

<template>
  <div ref="rootRef" class="story-feed-item" :style="posterVarStyle">
    <div
      v-if="backdropSize.height > 0"
      class="story-media-backdrop story-media-backdrop-top"
      :style="backdropStyle"
      aria-hidden="true"
    ></div>
    <div
      v-if="backdropSize.height > 0"
      class="story-media-backdrop story-media-backdrop-bottom"
      :style="backdropStyle"
      aria-hidden="true"
    ></div>
    <div
      v-if="backdropSize.width > 0"
      class="story-media-backdrop story-media-backdrop-left"
      :style="backdropStyle"
      aria-hidden="true"
    ></div>
    <div
      v-if="backdropSize.width > 0"
      class="story-media-backdrop story-media-backdrop-right"
      :style="backdropStyle"
      aria-hidden="true"
    ></div>
    <!-- 低清缩略图先出：先让用户看到画面，再加载封面大图 / 视频 -->
    <img
      v-if="thumbnailSrc && (mountVideo || mountImage)"
      class="story-media-thumb"
      :src="thumbnailSrc"
      alt=""
      :fetchpriority="active ? 'high' : 'low'"
      decoding="async"
      @load="onThumbnailLoad"
      @error="onThumbnailError"
    />
    <video
      v-if="hasVideo && mountVideo && thumbReady"
      ref="videoRef"
      class="story-media"
      :src="character.video"
      :poster="videoPosterSrc"
      muted
      loop
      playsinline
      webkit-playsinline
      :preload="active || preloadVideo ? 'auto' : 'metadata'"
      @loadeddata="onLoadedData"
      @loadedmetadata="updateMediaBackdrop"
      @canplay="onMediaReady"
      @progress="onMediaReady"
      @playing="onPlaying"
      @waiting="onWaiting"
      @stalled="onWaiting"
      @error="onVideoError"
    ></video>
    <img
      v-else-if="mountImage && imgSrc"
      ref="mediaRef"
      class="story-media"
      :src="imgSrc"
      alt=""
      :loading="active ? 'eager' : 'lazy'"
      :fetchpriority="active ? 'high' : 'low'"
      decoding="async"
      @load="onImageLoad"
      @error="onImgError"
    />
    <div v-else-if="!thumbnailSrc" class="story-media-placeholder" aria-hidden="true"></div>

    <!-- <div v-if="galleryCount > 1" class="story-media-count" aria-label="Image gallery">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <rect x="3.5" y="4.5" width="17" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.7" />
        <circle cx="8.5" cy="9" r="1.4" fill="currentColor" />
        <path d="M5.5 17l4.2-4.2 3.1 3 2.2-2.2 3.5 3.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <span>1 / {{ galleryCount }}</span>
    </div> -->

    <div v-if="showMediaSkeleton" class="story-media-skeleton" aria-hidden="true"></div>

    <div v-if="showVideoLoading" class="story-video-loading" aria-hidden="true">
      <span class="story-video-spinner"></span>
    </div>

    <div class="story-cta-layer">
      <!-- 提示和按钮放在同一个纵向布局里：始终贴着按钮上方，
           不再依赖视口高度百分比，iOS Safari 底部工具栏伸缩也不会错位 -->
      <div v-if="showSwipeHint" class="story-feed-swipe-hint" aria-hidden="true">
        {{ $t('story.swipeExploreHint') }}
      </div>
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
  // 是否挂 <video>（当前及相邻 ±1 张挂载，控制并发下载数）
  mountVideo: { type: Boolean, default: false },
  // 是否挂封面图片；只给距离当前最近的图片卡片挂载，远处只保留占位
  mountImage: { type: Boolean, default: false },
  // 仅第一张 Story 卡片显示探索提示
  showSwipeHint: { type: Boolean, default: false },
  // 保留父组件传入的预加载标记，实际优先级以 active 为准
  preloadVideo: { type: Boolean, default: false },
  // 只有当前真正播放的卡片主动预加载视频正文；相邻卡片只取元数据
  muted: { type: Boolean, default: true }
})

const emit = defineEmits(['start', 'media-ready'])

const videoRef = ref(null)
const rootRef = ref(null)
const mediaRef = ref(null)
const backdropSize = ref({ width: 0, height: 0 })
const backdropStyle = computed(() => ({
  '--story-poster': `url("${posterSrc.value}")`,
  '--story-backdrop-width': `${backdropSize.value.width}px`,
  '--story-backdrop-height': `${backdropSize.value.height}px`
}))

const updateMediaBackdrop = () => {
  const root = rootRef.value
  const media = videoRef.value || mediaRef.value
  if (!root || !media || !media.videoWidth && !media.naturalWidth) return

  const mediaWidth = media.videoWidth || media.naturalWidth
  const mediaHeight = media.videoHeight || media.naturalHeight
  const scale = Math.min(root.clientWidth / mediaWidth, root.clientHeight / mediaHeight)
  const containWidth = mediaWidth * scale
  const containHeight = mediaHeight * scale
  backdropSize.value = {
    width: Math.max(0, (root.clientWidth - containWidth) / 2),
    height: Math.max(0, (root.clientHeight - containHeight) / 2)
  }
}
const videoFailed = ref(false)

const hasVideo = computed(() => Boolean(props.character?.video) && !videoFailed.value)
const galleryCount = computed(() => Array.isArray(props.character?.photos) ? props.character.photos.length : 0)

// 兜底图只走安全字段。photos[] 每一项都带 paid / price，
// 退到 ultra_hd / large 这类会把付费锁图免费全屏放出来，所以一律不碰。
// cover 优先于 webp_cover：两者是同一张画，但 webp_cover 被压成了 320x487 的低清版，
// 体积反而是 cover 的 10~60 倍（实测一页 10 个角色：25.0MB vs 1.52MB）。
const posterSrc = computed(() => {
  const c = props.character || {}
  return c.cover || c.webp_cover || c.thumbnail_cover || c.avatar || IMG_DEFAULT
})

// 低清缩略图：接口只在部分角色上返回。它体积很小，先于封面大图和视频加载，
// 用来占住画面，避免下滑时先黑屏、再突然出图。
const thumbnailSrc = computed(() => String(props.character?.thumbnail_cover || ''))
const videoPosterSrc = computed(() => thumbnailSrc.value || posterSrc.value)

const THUMBNAIL_WAIT_MS = 1200
const thumbReady = ref(false)
const imgSrc = ref('')
let thumbnailTimer = 0

const revealHighRes = () => {
  thumbReady.value = true
  // 缩略图本身就是最高清的那张图时，不需要再挂一遍同样的图
  if (thumbnailSrc.value && thumbnailSrc.value === posterSrc.value) return
  if (!imgSrc.value) imgSrc.value = posterSrc.value || IMG_DEFAULT
}

// 有缩略图时先只挂缩略图，等它加载完（或超时兜底）再开始下载封面 / 视频；
// 没有缩略图时维持原行为，直接加载封面。
watch(thumbnailSrc, (thumb) => {
  window.clearTimeout(thumbnailTimer)
  if (!thumb) {
    thumbReady.value = true
    imgSrc.value = posterSrc.value || IMG_DEFAULT
    return
  }
  // 没有比缩略图更高清的封面：缩略图本身就是最终画面，不再重复请求同一张图
  if (thumb === posterSrc.value) {
    thumbReady.value = true
    imgSrc.value = ''
    return
  }
  thumbReady.value = false
  imgSrc.value = ''
  // 缩略图迟迟不返回时不能一直卡住视频/封面：超时后直接走高清媒体
  thumbnailTimer = window.setTimeout(revealHighRes, THUMBNAIL_WAIT_MS)
}, { immediate: true })

// 角色数据刷新后封面地址可能变化：已经展示高清时直接换新地址，不要退回缩略图重来
watch(posterSrc, (poster) => {
  if (!thumbReady.value) return
  imgSrc.value = thumbnailSrc.value && thumbnailSrc.value === poster ? '' : (poster || IMG_DEFAULT)
})

const onThumbnailLoad = () => {
  window.clearTimeout(thumbnailTimer)
  mediaLoaded.value = true
  if (props.active) emit('media-ready')
  revealHighRes()
}

const onThumbnailError = () => {
  window.clearTimeout(thumbnailTimer)
  mediaLoaded.value = true
  revealHighRes()
}

const videoPlaying = ref(false)
const mediaLoaded = ref(false)

const showVideoLoading = computed(() => Boolean(
  hasVideo.value && props.mountVideo && props.active && !videoFailed.value
  && thumbReady.value && !videoPlaying.value && !document.hidden
))

// 宽屏下的模糊背景用同一张 poster，用 CSS 变量传进去，避免在样式里拼字符串
const posterVarStyle = computed(() => ({
  '--story-poster': `url("${posterSrc.value}")`
}))

const onImgError = () => {
  // 高清封面失败时退回缩略图，至少保留角色画面；缩略图也失败才用默认图
  const fallback = thumbnailSrc.value || IMG_DEFAULT
  imgSrc.value = imgSrc.value === fallback ? IMG_DEFAULT : fallback
  mediaLoaded.value = true
  if (props.active) emit('media-ready')
}

const onImageLoad = (event) => {
  updateMediaBackdrop(event)
  mediaLoaded.value = true
  if (props.active) emit('media-ready')
}

let playPromise = null
let playToken = 0
let isTearingDown = false

const isCurrentVideo = (video) => {
  if (!video || video !== videoRef.value || !props.mountVideo || isTearingDown) return false
  return video.getAttribute('src') === String(props.character?.video || '')
}

const canStartPlayback = (video) => {
  const haveFutureData = typeof video.HAVE_FUTURE_DATA === 'number' ? video.HAVE_FUTURE_DATA : 3
  return video.readyState >= haveFutureData
}

const invalidatePlay = () => {
  playToken += 1
  playPromise = null
}

const attemptPlay = () => {
  const video = videoRef.value
  if (!isCurrentVideo(video) || !props.active || document.hidden) return

  video.muted = props.muted
  if (!video.paused || playPromise || !canStartPlayback(video)) return

  const token = playToken
  let played
  try {
    played = video.play()
  } catch {
    return
  }

  if (!played || typeof played.then !== 'function') return

  const pending = Promise.resolve(played).then(
    () => {
      if (playPromise === pending) playPromise = null
    },
    () => {
      // Autoplay policy and rapid scroll transitions can reject play(); the
      // next media readiness event can try again if this item is still active.
      if (playPromise === pending) playPromise = null
      if (token !== playToken) return
    }
  )
  playPromise = pending
}

const onVideoError = (event) => {
  const video = event.currentTarget
  if (!isCurrentVideo(video)) return
  invalidatePlay()
  videoPlaying.value = false
  videoFailed.value = true
}

const onMediaReady = (event) => {
  if (!isCurrentVideo(event.currentTarget)) return
  attemptPlay()
}

const onLoadedData = (event) => {
  if (!isCurrentVideo(event.currentTarget)) return
  mediaLoaded.value = true
  videoPlaying.value = false
  if (props.active) emit('media-ready')
  attemptPlay()
}

const onPlaying = (event) => {
  if (!isCurrentVideo(event.currentTarget)) return
  videoPlaying.value = true
}

// waiting/stalled are transient native buffering states. Keep src and the
// existing buffer intact; the browser continues its Range requests naturally.
const onWaiting = (event) => {
  if (!isCurrentVideo(event.currentTarget)) return
  videoPlaying.value = false
}

const syncPlayback = () => {
  const video = videoRef.value
  if (!video) return

  // 静音状态在这里落地。模板里的静态 muted 只是起播前的初值（
  // 非静音自动播放会被浏览器拦掉），后续跟随页面上的开关。
  video.muted = props.muted

  if (props.active && props.mountVideo && !document.hidden) {
    attemptPlay()
  } else {
    invalidatePlay()
    videoPlaying.value = false
    video.pause()
  }
}

// videoRef 从 null 变成元素的那一次也会触发，正好覆盖「首次挂载」和
// 「滑动后新进入 ±2 窗口」两种情况。flush post 保证 ref 已经指向真实元素。
watch([() => props.active, () => props.mountVideo, () => props.muted, videoRef], syncPlayback, { flush: 'post' })

// 离开 ±2 窗口时摘掉 <video>。watcher 默认 pre flush，会在 DOM 更新（元素被移除）
// 之前执行，所以这时候还来得及断流。
watch(() => props.mountVideo, (mounted) => {
  if (mounted) return
  teardownVideo()
})

const teardownVideo = () => {
  invalidatePlay()
  videoPlaying.value = false
  const video = videoRef.value
  if (!video) return

  isTearingDown = true
  video.pause()
  // 只 pause 不会中断已经在跑的下载，清掉 src 再 load() 才是真正断流
  video.removeAttribute('src')
  video.load()
  isTearingDown = false
}

// 切到后台/别的标签页时停掉，否则会一直偷偷拉 mp4
const onVisibilityChange = () => { syncPlayback() }

let backdropResizeObserver

onMounted(() => {
  document.addEventListener('visibilitychange', onVisibilityChange)
  if (typeof ResizeObserver === 'function' && rootRef.value) {
    backdropResizeObserver = new ResizeObserver(updateMediaBackdrop)
    backdropResizeObserver.observe(rootRef.value)
  }
  updateMediaBackdrop()
})

onUnmounted(() => {
  window.clearTimeout(thumbnailTimer)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  backdropResizeObserver?.disconnect()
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

    .story-media-backdrop {
      display: none;
    }

    // 低清缩略图层：垫在最底下，封面大图 / 视频就绪后覆盖它
    .story-media-thumb {
      position: absolute;
      inset: 0;
      z-index: 0;
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      background: #000;
    }

    .story-media {
      position: relative;
      z-index: 1;
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
    }

    .story-media-placeholder {
      width: 100%;
      height: 100%;
      background: #000;
    }
  }

  .story-media-count {
    position: absolute;
    top: 1rem;
    right: 1rem;
    z-index: 3;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-height: 2rem;
    padding: 0 0.7rem;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 999px;
    background: rgba(12, 10, 18, 0.52);
    backdrop-filter: blur(8px);
    color: rgba(255, 255, 255, 0.92);
    font-size: 0.85rem;
    font-weight: 600;
    pointer-events: none;

    svg {
      width: 1rem;
      height: 1rem;
    }
  }

  .story-media-skeleton {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: linear-gradient(100deg, rgba(255, 255, 255, 0.04) 30%, rgba(255, 255, 255, 0.14) 50%, rgba(255, 255, 255, 0.04) 70%);
    background-size: 200% 100%;
    animation: story-media-skeleton-shimmer 1.2s ease-in-out infinite;
  }

  @keyframes story-media-skeleton-shimmer {
    from { background-position: 100% 0; }
    to { background-position: -100% 0; }
  }

  .story-video-loading {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }

  .story-video-spinner {
    width: 42px;
    height: 42px;
    border: 3px solid rgba(255, 255, 255, 0.3);
    border-top-color: #ffef63;
    border-radius: 50%;
    animation: story-video-spin 0.8s linear infinite;
  }

  @keyframes story-video-spin {
    to { transform: rotate(360deg); }
  }

  // 放在按钮层里、按钮上方（见 .story-cta-layer 的 column 布局），
  // 不再用 bottom 百分比定位：iOS Safari 底部工具栏出现/收起时
  // 视口高度会变，用百分比会把提示和按钮拉开或叠住。
  .story-feed-swipe-hint {
    width: max-content;
    max-width: 78vw;
    padding: 0.75rem 1rem;
    border: 1px solid rgba(255, 255, 255, 0.22);
    border-radius: 0.9rem;
    background: rgba(12, 10, 18, 0.72);
    box-shadow: 0 0.5rem 1.5rem rgba(0, 0, 0, 0.28);
    backdrop-filter: blur(8px);
    color: rgba(255, 255, 255, 0.92);
    font-size: 0.9rem;
    line-height: 1.35;
    text-align: center;
    pointer-events: none;
    animation: story-feed-swipe-hint-float 1.4s ease-in-out infinite;
  }

  @keyframes story-feed-swipe-hint-float {
    0%, 100% { transform: translateY(0); opacity: 0.78; }
    50% { transform: translateY(-0.35rem); opacity: 1; }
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
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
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
    // 刻意不做入场动画：从其它页面重新进入 Story 时会整体换一批角色，
    // 卡片连同按钮一起重建，入场动画会在图片还没加载完时反复重播，
    // 看起来就是「開始你的故事」按钮一直在闪。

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

  // 桌面端直接铺满左侧 Story 区域，按容器比例裁切图片，不再显示模糊留白。
  @media (min-width: 768px) {
    .story-feed-item {
      height: 100%;
      min-height: 0;
      align-self: center;
      border-radius: 1.15rem;

      .story-media-backdrop {
        display: none;
      }

      .story-media {
        position: relative;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center;
        border-radius: inherit;
      }

      .story-media-thumb {
        object-fit: cover;
        border-radius: inherit;
      }

      // 桌面端右侧直接展示角色简介，不再在视频上显示开始按钮；
      // 提示层保留，让「向上滑动」提示在 PC 上也能显示。
      .story-cta {
        display: none;
      }
    }
  }
  @media (min-width: 768px) and (max-width: 1024px) {
    // 平板宽度下以屏幕高度为基准展示媒体：上下完整铺满，左右超出部分由容器裁切。
    .story-feed-item {
      .story-media,
      .story-media-thumb {
        object-fit: cover;
        object-position: center;
      }
    }
  }
</style>

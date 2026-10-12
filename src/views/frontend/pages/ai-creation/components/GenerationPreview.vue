<template>
  <!-- 原生 dialog 提供模态焦点约束，open 状态仍由父组件控制。 -->
  <dialog
    ref="dialog"
    class="generation-preview"
    :aria-label="t('aiCreation.generationPreview')"
    @cancel="closeDialog"
    @close="closed"
  >
    <div class="preview-shell" :class="{ 'is-image-lightbox': usesImageLightbox }">
      <!-- 图片使用 lightbox 提供缩放；视频留在原生 dialog 中使用浏览器控制条。 -->
      <vue-easy-lightbox
        :key="mediaReloadKey"
        :visible="props.open && usesImageLightbox"
        :imgs="lightboxImages"
        :index="0"
        :zoom-scale="0.25"
        :max-zoom="4"
        :esc-disabled="true"
        @hide="closeDialog"
        @on-error="mediaError = true"
        style="background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(5px);"
      />

      <!-- 视频和无媒体空态使用统一 Header、舞台及错误重载入口。 -->
      <template v-if="!usesImageLightbox">
        <!-- 顶部导航栏 -->
        <header class="preview-header">
          <button
            class="close-button"
            type="button"
            :aria-label="t('aiCreation.closePreview')"
            @click="closeDialog"
          >
            <span aria-hidden="true">‹</span>
          </button>
          <h2>{{ t('aiCreation.preview') }}</h2>
          <span class="header-spacer" aria-hidden="true"></span>
        </header>

        <!-- 视频预览舞台：原生 controls 同时提供播放、音量和进度拖动。 -->
        <main class="media-stage">
          <!-- 刻意不设 poster：全屏预览切换视频时只换 src，浏览器会先把 poster
               画满整个舞台，等新视频首帧解码完再替换掉，表现为「两张视频互点中间
               闪一张大图」。这里直接显示真实首帧（autoplay，被拦截时由 seek 兜底），
               与 AiVideoWorkspace 右侧普通播放器的口径保持一致。
               新实例在真实画面就绪前保持透明（.is-ready），避免自动播放启动前
               上一条视频的画面先闪一下；带声音的自动播放被拒时退回静音播放，
               避免预览停在一张静止的大图上（图生视频的首帧就是那张角色图）。 -->
          <video
            v-if="task?.mediaType === MEDIA_TYPE.VIDEO && mediaUrl"
            ref="previewVideo"
            :key="mediaReloadKey"
            class="preview-video"
            :class="{ 'is-ready': isVideoReady }"
            :src="mediaUrl"
            :aria-label="t('aiCreation.generatedVideo')"
            autoplay
            controls
            playsinline
            preload="metadata"
            @loadedmetadata="handleVideoLoadedMetadata"
            @loadeddata="recheckVideoReveal"
            @canplay="recheckVideoReveal"
            @seeked="recheckVideoReveal"
            @playing="recheckVideoReveal"
            @error="handleVideoError"
          ></video>
          <p v-else class="empty-preview">{{ t('aiCreation.noPreview') }}</p>

          <!-- 揭幕前的黑底遮罩：不设 poster 的播放器在「还没有帧」时露出的是视频层的
               白色底（画在元素背景之上，background 挡不住），这层黑负责兜底；
               pointer-events: none 保证原生播放控件仍可点击。 -->
          <div
            v-if="task?.mediaType === MEDIA_TYPE.VIDEO && mediaUrl"
            class="video-stage-cover"
            :class="{ 'is-hidden': isVideoReady }"
            aria-hidden="true"
          ></div>

          <!-- 视频加载失败状态 -->
          <div v-if="mediaError" class="media-error" role="alert">
            <p>{{ t('aiCreation.mediaLoadError') }}</p>
            <button type="button" @click="reload">
              {{ t('aiCreation.reloadMedia') }}
            </button>
          </div>
        </main>
      </template>

      <!-- 图片 lightbox 加载失败状态 -->
      <div
        v-if="usesImageLightbox && mediaError"
        class="media-error lightbox-media-error"
        role="alert"
      >
        <p>{{ t('aiCreation.mediaLoadError') }}</p>
        <button type="button" @click="reload">
          {{ t('aiCreation.reloadMedia') }}
        </button>
      </div>

      <!-- 只有存在有效提示词且媒体正常时才允许复用，避免空提示词覆盖当前输入。 -->
      <!-- <footer
        v-if="previewPrompt && !mediaError"
        class="preview-footer"
        :class="{ 'is-lightbox': usesImageLightbox }"
      >
        <div class="prompt-card">
          <strong>{{ t('aiCreation.prompt') }}</strong>
          <p>{{ previewPrompt }}</p>
        </div>
        <button class="use-prompt-button" type="button" @click="usePrompt">
          <span aria-hidden="true">✦</span>
          {{ t('aiCreation.tryThisPrompt') }}
        </button>
      </footer> -->
    </div>
  </dialog>
</template>

<script setup>
import VueEasyLightbox from 'vue-easy-lightbox'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { MEDIA_TYPE, resolvePreviewPrompt } from '@/utils/aiCreation/aiCreationModels'
import { seekVideoCoverFrame, whenVideoFramePainted } from '@/utils/aiCreation/videoCoverFrame'

/**
 * AI Creation 全屏媒体预览。
 *
 * Props：task 提供媒体、封面和提示词，open 由父页面受控。
 * Emits：close 同步关闭状态，reload-media 通知来源刷新，use-prompt 返回有效提示词。
 *
 * 图片职责：交给 lightbox 处理缩放和拖动。
 * 视频职责：使用独立 video 播放，并在关闭、切换任务和卸载时统一暂停。
 * 可访问性：记录打开前焦点，dialog 关闭后恢复到原触发元素。
 */
const { t } = useI18n()
const props = defineProps({
  task: { type: Object, default: null },
  open: { type: Boolean, default: false }
})
const emit = defineEmits(['close', 'reload-media', 'use-prompt'])
const dialog = ref(null)
const previewVideo = ref(null)
const opener = ref(null)
const mediaError = ref(false)
const mediaReloadKey = ref(0)
// 视频画面是否就绪：未就绪时元素保持透明，避免切换预览对象时闪出上一条视频的画面。
const isVideoReady = ref(false)

// 图片允许 resultUrl 缺失时回退 poster；视频必须使用真实 resultUrl 才能播放。
const mediaUrl = computed(() =>
  props.task?.resultUrl || (props.task?.mediaType === MEDIA_TYPE.IMAGE ? props.task.posterUrl : '')
)
const isImage = computed(() => props.task?.mediaType === MEDIA_TYPE.IMAGE)
const usesImageLightbox = computed(() => isImage.value && Boolean(mediaUrl.value))
const lightboxImages = computed(() => mediaUrl.value
  ? [{ src: mediaUrl.value, alt: t('aiCreation.generatedImage') }]
  : []
)
const previewPrompt = computed(() => resolvePreviewPrompt(props.task))

// 视频媒体身份：任务切换、地址变化和手动重载都算新实例，都要重新等待真实画面。
const videoIdentity = computed(() =>
  `${props.task?.clientId || ''}::${mediaUrl.value || ''}::${mediaReloadKey.value}`
)

// 揭幕等「首帧真的呈现」，口径与 AiVideoWorkspace 播放器一致：
// loadeddata / canplay / seeked 只说明媒体数据就绪，合成器手里还没有帧时展开，
// 露出的就是视频层的白色底 —— 也就是打开 / 切换预览时那一瞬间的白闪。
// 所以这里等 whenVideoFramePainted（rVFC + readyState 双保险），
// 并且上面还盖了一层 .video-stage-cover 黑底兜底。
let videoRevealToken = 0

// 作废上一次登记：切换预览对象、重载、关闭都要调用，避免旧登记揭错幕。
const cancelVideoReveal = () => {
  videoRevealToken += 1
}

const armVideoReveal = () => {
  const video = previewVideo.value
  const expectedSrc = mediaUrl.value || ''
  if (!video || !expectedSrc) return

  cancelVideoReveal()
  const token = videoRevealToken
  const identity = videoIdentity.value
  const isCurrent = () =>
    token === videoRevealToken &&
    identity === videoIdentity.value &&
    video.getAttribute('src') === expectedSrc

  void whenVideoFramePainted(video, { isCurrent }).then(canReveal => {
    if (!canReveal || token !== videoRevealToken) return
    isVideoReady.value = true
  })
}

// 媒体事件只用来尽快重新检查一次，真正的判定交给 whenVideoFramePainted。
const recheckVideoReveal = () => {
  if (isVideoReady.value) return
  armVideoReveal()
}

// 元数据就绪先归位首帧，再重新登记「等首帧呈现」。
const handleVideoLoadedMetadata = event => {
  seekVideoCoverFrame(event?.currentTarget)
  recheckVideoReveal()
}

// 媒体加载失败：停掉「等首帧」，避免兜底放行后反而露出空白视频层。
const handleVideoError = () => {
  mediaError.value = true
  cancelVideoReveal()
}

// 切换预览对象 / 地址变化 / 手动重载都算一次新揭幕：先藏起来，等新影片首帧呈现。
watch(videoIdentity, async() => {
  isVideoReady.value = false
  cancelVideoReveal()
  await nextTick()
  armVideoReveal()
})

// ---------- 视频播放与 dialog 关闭 ----------
// 全屏预览拥有独立 video；dialog 关闭、任务切换和组件卸载都必须走同一暂停入口。
const pausePreviewVideo = () => {
  if (previewVideo.value && !previewVideo.value.paused) previewVideo.value.pause()
}

// autoplay 可能被浏览器策略拒绝；带声音被拒绝时退回静音播放。
// 否则全屏预览会停在一张静止的大图上 —— 角色主页「让他动起来」这类图生视频的首帧
// 就是那张角色图，看上去就像「弹出一张封面大图闪了一下」。用户可用控件随时取消静音。
const playPreviewVideo = async() => {
  const video = previewVideo.value
  if (!video) return
  try {
    await video.play()
  } catch {
    video.muted = true
    try {
      await video.play()
    } catch {
      // 浏览器仍拒绝自动播放，保留首帧
    }
  }
}

// dialog 关闭后把键盘焦点还给原预览按钮，避免焦点落到已卸载节点。
const restoreFocus = () => opener.value?.focus?.()
// 原生 dialog 的 close 事件是全屏预览最终清理点，同时兼容 ESC 和按钮关闭路径。
const closed = () => {
  pausePreviewVideo()
  if (props.open) emit('close')
  restoreFocus()
}

// 按钮关闭、ESC cancel 和父级关闭最终都收敛到原生 dialog.close()。
const closeDialog = event => {
  event?.preventDefault()
  if (dialog.value?.open) dialog.value.close()
  else closed()
}

// ---------- 媒体重载与提示词复用 ----------
// 递增 key 重建 lightbox/video，避免失败媒体元素保留不可恢复的内部状态。
const reload = () => {
  mediaError.value = false
  mediaReloadKey.value += 1
  emit('reload-media', props.task)
  if (props.task?.mediaType === MEDIA_TYPE.VIDEO) {
    void nextTick(playPreviewVideo)
  }
}

// 仅向父页面返回已经归一化的非空 Prompt。
const usePrompt = () => {
  if (previewPrompt.value) emit('use-prompt', previewPrompt.value)
}

// ---------- 受控 open、任务切换与卸载清理 ----------
// 将受控 open 状态同步到原生 dialog；等待 DOM 更新后再启动当前全屏视频。
watch(
  () => props.open,
  async isOpen => {
    if (isOpen) {
      opener.value = document.activeElement
      mediaError.value = false
      // 重新打开（哪怕是同一条视频）也要等新元素自己的画面就绪，不能复用上一次的可见状态。
      isVideoReady.value = false
      await nextTick()
      if (!dialog.value?.open) dialog.value?.showModal()
      if (props.task?.mediaType === MEDIA_TYPE.VIDEO) {
        await nextTick()
        void playPreviewVideo()
      }
    } else if (dialog.value?.open) {
      dialog.value.close()
    }
  }
)

// 全屏内切换任务时先停止旧视频，避免 keyed video 替换过程中残留声音。
watch(
  () => props.task?.clientId,
  () => {
    pausePreviewVideo()
    mediaError.value = false
    isVideoReady.value = false
  }
)

// 路由切换可能在 dialog 仍打开时直接卸载组件，因此这里再次保证媒体停止。
onBeforeUnmount(() => {
  pausePreviewVideo()
  cancelVideoReveal()
  if (dialog.value?.open) dialog.value.close()
})
</script>

<style lang="scss" scoped>
.generation-preview {
  width: 100vw;
  max-width: none;
  height: 100dvh;
  max-height: none;
  margin: 0;
  border: 0;
  padding: 0;
  overflow: hidden;
  background: #030303;
  color: #ffffff;
}

.generation-preview::backdrop {
  background: #030303;
}

.preview-shell {
  position: relative;
  height: 100dvh;
  display: grid;
  // 非图片灯箱时 footer 使用绝对定位叠加，不占用网格空间，确保视频优先获得完整高度
  grid-template-rows: auto minmax(0, 1fr);
  overflow: hidden;
  background: #030303;

  &.is-image-lightbox {
    grid-template-rows: minmax(0, 1fr);
  }
}

.preview-header {
  position: relative;
  z-index: 5;
  min-height: 68px;
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 44px;
  align-items: center;
  padding: max(12px, env(safe-area-inset-top)) 16px 10px;
  background: rgb(3 3 3 / 88%);

  h2 {
    margin: 0;
    font-size: 18px;
    text-align: center;
  }
}

.close-button {
  min-width: 44px;
  min-height: 44px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  padding: 0;
  background: rgb(255 255 255 / 10%);
  color: #ffffff;
  font-size: 36px;
  line-height: 1;

  span {
    transform: translate(-1px, -1px);
  }
}

.header-spacer {
  width: 44px;
  height: 44px;
}

.media-stage {
  position: relative;
  min-width: 0;
  min-height: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: #000000;
  user-select: none;
}

// 揭幕前的黑底遮罩：视频元素在「还没有帧」时露出的是视频层的白色底，
// 只能用上层元素盖住；遮罩不吃指针事件，原生控件仍可点。
// transition 只写在 &.is-hidden 上：写在基础规则上就是双向过渡，
// 「遮罩盖回来」也要走 160ms，换片瞬间仍停在透明状态，等于没有兜底。
.video-stage-cover {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: #000000;
  opacity: 1;
  pointer-events: none;

  &.is-hidden {
    opacity: 0;
    transition: opacity 160ms ease;
  }
}

.preview-video {
  // 绝对定位后百分比上限基于已分配的舞台计算，避免 intrinsic 高度溢出并裁掉原生控制条。
  position: absolute;
  inset: 0;
  margin: auto;
  display: block;
  width: auto;
  max-width: 100%;
  height: auto;
  max-height: 100%;
  object-fit: contain;
  background: #000000;
  // 新实例在真实画面解码完成前保持透明：否则切换预览对象时，
  // 上一条视频留在舞台上的画面会短暂可见。
  opacity: 0;

  // transition 同样只能写在 &.is-ready 上：隐藏必须当帧瞬时生效。
  &.is-ready {
    opacity: 1;
    transition: opacity 160ms ease;
  }
}

.empty-preview {
  margin: 0;
  color: #a7a7b0;
}

.media-error {
  position: absolute;
  z-index: 4;
  display: grid;
  justify-items: center;
  gap: 12px;
  border-radius: 12px;
  padding: 18px;
  background: rgb(3 3 3 / 82%);
  color: #e4e4e9;
  text-align: center;

  p {
    margin: 0;
  }

  button {
    min-height: 44px;
    border: 1px solid #f4c680;
    border-radius: 999px;
    padding: 8px 18px;
    background: transparent;
    color: #f4c680;
    font: inherit;
  }
}

.lightbox-media-error {
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 10000;
  transform: translate(-50%, -50%);
}

.preview-footer {
  // 非灯箱模式：绝对定位叠加在视频底部，不占用网格空间
  // 视口缩小时优先通过媒体查询隐藏 footer，而非缩小视频
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 5;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: stretch;
  gap: 12px;
  padding: 12px 16px max(16px, env(safe-area-inset-bottom));
  background: linear-gradient(to top, #030303 72%, rgb(3 3 3 / 88%));

  &.is-lightbox {
    position: fixed;
    bottom: 56px;
    left: 16px;
    z-index: 9999;
    width: min(680px, calc(100vw - 32px));
    border: 1px solid rgb(255 255 255 / 14%);
    border-radius: 20px;
    padding: 10px;
    background: rgb(3 3 3 / 76%);
    backdrop-filter: blur(10px);
  }
}

.prompt-card {
  min-width: 0;
  max-height: 116px;
  overflow-y: auto;
  border: 1px solid rgb(255 255 255 / 72%);
  border-radius: 18px;
  padding: 10px 14px;
  background: rgb(0 0 0 / 50%);

  strong {
    color: #f4c680;
    font-size: 12px;
  }

  p {
    margin: 5px 0 0;
    color: #e9e9e9;
    font-size: 14px;
    line-height: 1.45;
    overflow-wrap: anywhere;
  }
}

.use-prompt-button {
  min-width: 190px;
  min-height: 48px;
  align-self: center;
  border: 2px solid #ffffff;
  border-radius: 999px;
  padding: 10px 18px;
  background: rgb(255 255 255 / 10%);
  color: #ffffff;
  font: inherit;
  font-weight: 700;
}

.generation-preview button:focus-visible {
  outline: 2px solid #f4c680;
  outline-offset: 2px;
}

// 视口高度不足时直接隐藏「试试这个提示词」面板，避免遮挡动画播放
@media (max-height: 600px) {
  .preview-footer:not(.is-lightbox) {
    display: none;
  }

  .preview-footer.is-lightbox {
    display: none;
  }
}

@media (max-width: 767px) {
  .preview-header {
    padding-inline: 12px;
  }

  .generation-preview .close-button {
    width: 36px;
    height: 36px;
    min-width: 36px;
    min-height: 36px;
    font-size: 24px;

    &,
    &:focus,
    &:focus-visible {
      outline: none;
    }
  }

  .preview-footer {
    padding-inline: 12px;

    // 图片 lightbox 保持原有堆叠和全宽按钮行为，本次只做视频 Footer 响应式修复。
    &.is-lightbox {
      bottom: 52px;
      left: 12px;
      width: calc(100vw - 24px);
      padding: 8px;
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .prompt-card {
    max-height: 100px;
  }

  .preview-footer.is-lightbox .use-prompt-button {
    width: 100%;
    min-width: 0;
  }
}

// 仅窄屏竖屏才让视频提示词与按钮上下堆叠；横屏或宽度足够时保持并排，避免 Footer 高度翻倍。
@media (max-width: 767px) and (orientation: portrait) {
  .preview-footer:not(.is-lightbox) {
    grid-template-columns: minmax(0, 1fr);
  }

  .preview-footer:not(.is-lightbox) .use-prompt-button {
    width: 100%;
    min-width: 0;
  }
}

// 低高度视口（横屏手机、矮桌面窗口）压缩 Header/Footer 占用，保证媒体舞台与按钮留在视口内。
@media (max-height: 560px) {
  .preview-header {
    min-height: 48px;
    grid-template-columns: 36px minmax(0, 1fr) 36px;
    padding: max(6px, env(safe-area-inset-top)) 12px 6px;

    h2 {
      font-size: 15px;
    }
  }

  .close-button,
  .header-spacer {
    width: 36px;
    height: 36px;
    min-width: 36px;
    min-height: 36px;
  }

  .close-button {
    font-size: 28px;
  }

  .preview-footer:not(.is-lightbox) {
    gap: 8px;
    padding: 8px 12px max(8px, env(safe-area-inset-bottom));
  }

  .prompt-card {
    max-height: 64px;
    padding: 6px 12px;
  }

  .use-prompt-button {
    min-height: 40px;
    padding: 6px 14px;
  }
}
</style>

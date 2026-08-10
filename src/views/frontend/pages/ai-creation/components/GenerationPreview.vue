<template>
  <dialog
    ref="dialog"
    class="generation-preview"
    :aria-label="t('aiCreation.generationPreview')"
    @cancel="closeDialog"
    @close="closed"
  >
    <div class="preview-shell" :class="{ 'is-image-lightbox': usesImageLightbox }">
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

      <template v-if="!usesImageLightbox">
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

        <main class="media-stage">
          <video
            v-if="task?.mediaType === MEDIA_TYPE.VIDEO && mediaUrl"
            ref="previewVideo"
            :key="mediaReloadKey"
            class="preview-video"
            :src="mediaUrl"
            :poster="task.posterUrl"
            :aria-label="t('aiCreation.generatedVideo')"
            autoplay
            controls
            playsinline
            preload="metadata"
            @error="mediaError = true"
          ></video>
          <p v-else class="empty-preview">{{ t('aiCreation.noPreview') }}</p>

          <div v-if="mediaError" class="media-error" role="alert">
            <p>{{ t('aiCreation.mediaLoadError') }}</p>
            <button type="button" @click="reload">
              {{ t('aiCreation.reloadMedia') }}
            </button>
          </div>
        </main>
      </template>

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

      <footer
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
      </footer>
    </div>
  </dialog>
</template>

<script setup>
import VueEasyLightbox from 'vue-easy-lightbox'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { MEDIA_TYPE, resolvePreviewPrompt } from '@/utils/aiCreation/aiCreationModels'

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

const pausePreviewVideo = () => {
  if (previewVideo.value && !previewVideo.value.paused) previewVideo.value.pause()
}

const playPreviewVideo = async() => {
  if (!previewVideo.value) return
  try {
    await previewVideo.value.play()
  } catch {
    // Some browsers block autoplay even after opening from a user gesture.
  }
}

const restoreFocus = () => opener.value?.focus?.()
const closed = () => {
  pausePreviewVideo()
  if (props.open) emit('close')
  restoreFocus()
}
const closeDialog = event => {
  event?.preventDefault()
  if (dialog.value?.open) dialog.value.close()
  else closed()
}
const reload = () => {
  mediaError.value = false
  mediaReloadKey.value += 1
  emit('reload-media', props.task)
  if (props.task?.mediaType === MEDIA_TYPE.VIDEO) {
    void nextTick(playPreviewVideo)
  }
}
const usePrompt = () => {
  if (previewPrompt.value) emit('use-prompt', previewPrompt.value)
}

watch(
  () => props.open,
  async isOpen => {
    if (isOpen) {
      opener.value = document.activeElement
      mediaError.value = false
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

watch(
  () => props.task?.clientId,
  () => {
    pausePreviewVideo()
    mediaError.value = false
  }
)

onBeforeUnmount(() => {
  pausePreviewVideo()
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

.preview-video {
  display: block;
  // 让元素盒子跟随视频原始比例，避免原生控制条随全屏舞台一起被横向拉满。
  width: auto;
  max-width: 100%;
  height: auto;
  max-height: 100%;
  object-fit: contain;
  background: #000000;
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

  .preview-footer {
    grid-template-columns: minmax(0, 1fr);
    padding-inline: 12px;

    &.is-lightbox {
      bottom: 52px;
      left: 12px;
      width: calc(100vw - 24px);
      padding: 8px;
    }
  }

  .prompt-card {
    max-height: 100px;
  }

  .use-prompt-button {
    width: 100%;
    min-width: 0;
  }
}
</style>

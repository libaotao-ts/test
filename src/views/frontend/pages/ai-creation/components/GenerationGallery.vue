<template>
  <section class="generation-gallery" :aria-label="t('aiCreation.generationTasks')">
    <div class="generation-grid">
      <article
        v-for="task in orderedTasks"
        :key="task.clientId"
        :ref="element => setTaskCard(task.clientId, element)"
        class="generation-card"
        :data-client-id="task.clientId"
      >
        <div
          class="generation-media"
          :class="{
            'is-image': task.mediaType === MEDIA_TYPE.IMAGE,
            'is-video': task.mediaType === MEDIA_TYPE.VIDEO
          }"
        >
          <button
            v-if="hasPreviewMedia(task)"
            class="generation-media-button"
            :class="{ 'is-selected': task.clientId === selectedTaskId }"
            type="button"
            :aria-pressed="task.clientId === selectedTaskId"
            :aria-label="t(
              task.mediaType === MEDIA_TYPE.VIDEO
                ? 'aiCreation.generatedVideo'
                : 'aiCreation.generatedImage'
            )"
            @click="selectTask(task)"
          >
            <img
              v-if="task.mediaType === MEDIA_TYPE.IMAGE"
              :key="mediaKey(task)"
              :src="task.resultUrl || task.posterUrl"
              :alt="t('aiCreation.generatedImage')"
              @error="mediaFailed(task)"
            />
            <video
              v-else
              :key="mediaKey(task)"
              :src="task.resultUrl"
              :poster="task.posterUrl"
              :aria-label="t('aiCreation.generatedVideo')"
              muted
              playsinline
              preload="metadata"
              @error="mediaFailed(task)"
            ></video>
          </button>
          <img
            v-else-if="task.mediaType === MEDIA_TYPE.IMAGE && (task.resultUrl || task.posterUrl)"
            :key="mediaKey(task)"
            :src="task.resultUrl || task.posterUrl"
            :alt="t('aiCreation.generatedImage')"
            @error="mediaFailed(task)"
          />
          <video
            v-else-if="task.mediaType === MEDIA_TYPE.VIDEO && task.resultUrl"
            :key="mediaKey(task)"
            :src="task.resultUrl"
            :poster="task.posterUrl"
            :aria-label="t('aiCreation.generatedVideo')"
            controls
            playsinline
            preload="metadata"
            @error="mediaFailed(task)"
          ></video>
          <div v-else class="generation-placeholder" aria-hidden="true"></div>
          <MediaPreviewButton
            v-if="hasPreviewMedia(task)"
            @preview="previewTask(task)"
          />

          <div v-if="isActive(task)" class="generation-progress">
            <div class="generation-spinner" aria-hidden="true">
              <span class="spinner-ring"></span>
              <span class="spinner-ring spinner-ring--inner"></span>
            </div>
            <span class="generation-progress-label">{{ t('aiCreation.generating') }}</span>
            <strong v-if="Number.isFinite(task.progress)">{{ task.progress }}%</strong>
            <span v-else class="generation-progress-fallback">{{ t('aiCreation.generating') }}</span>
            <div
              class="progress-track"
              :class="{ indeterminate: !Number.isFinite(task.progress) }"
              role="progressbar"
              aria-valuemin="0"
              aria-valuemax="100"
              :aria-valuenow="Number.isFinite(task.progress) ? task.progress : undefined"
              :aria-valuetext="Number.isFinite(task.progress) ? `${task.progress}%` : t('aiCreation.generating')"
            >
              <span v-if="Number.isFinite(task.progress)" :style="{ width: `${task.progress}%` }"></span>
            </div>
          </div>
        </div>
        <div class="generation-actions">
          <button v-if="task.status === TASK_STATUS.FAILED" type="button" @click="$emit('retry', task.clientId)">
            {{ t('aiCreation.retry') }}
          </button>
          <button v-if="task.status === TASK_STATUS.POLLING_INTERRUPTED" type="button" @click="$emit('resume-polling', task.clientId)">
            {{ t('aiCreation.continueChecking') }}
          </button>
          <button v-if="failedMedia.has(task.clientId)" type="button" @click="reloadMedia(task)">
            {{ t('aiCreation.reloadMedia') }}
          </button>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  MEDIA_TYPE,
  TASK_STATUS,
  sortGenerationTasksNewestFirst
} from '@/utils/aiCreation/aiCreationModels'
import MediaPreviewButton from './MediaPreviewButton.vue'

const { t } = useI18n()
const props = defineProps({
  tasks: { type: Array, default: () => [] },
  selectedTaskId: { type: String, default: '' }
})

const emit = defineEmits(['retry', 'resume-polling', 'select', 'preview', 'reload-media'])

// 仅调整展示顺序，不改写 store 任务；最新创建的生成任务始终排在最前。
const orderedTasks = computed(() =>
  sortGenerationTasksNewestFirst(props.tasks)
)
const failedMedia = ref(new Set())
const mediaReloadVersions = ref({})
const taskCards = new Map()
const isActive = task => [TASK_STATUS.SUBMITTING, TASK_STATUS.PROCESSING].includes(task.status)
const hasPreviewMedia = task =>
  task.status === TASK_STATUS.COMPLETED &&
  Boolean(task.mediaType === MEDIA_TYPE.VIDEO
    ? task.resultUrl
    : task.resultUrl || task.posterUrl)
const mediaFailed = task => failedMedia.value.add(task.clientId)
const mediaKey = task => `${task.clientId}-${mediaReloadVersions.value[task.clientId] || 0}`
const selectTask = task => {
  emit('select', task.clientId)
}
const previewTask = task => {
  emit('preview', task)
}
const reloadMedia = task => {
  mediaReloadVersions.value[task.clientId] = (mediaReloadVersions.value[task.clientId] || 0) + 1
  failedMedia.value.delete(task.clientId)
  emit('reload-media', task)
}
const setTaskCard = (clientId, element) => {
  if (element) taskCards.set(clientId, element)
  else taskCards.delete(clientId)
}
const scrollToTask = async clientId => {
  await nextTick()
  const card = taskCards.get(clientId)
  if (!card) return false
  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  return true
}
defineExpose({ scrollToTask })
</script>

<style lang="scss" scoped>
.generation-gallery { padding: 24px; }
.generation-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; }
.generation-card { overflow: hidden; border: 1px solid #303039; border-radius: 12px; background: #16161c; }
.generation-media { position: relative; background: #25252c; }
.generation-media.is-image { overflow: hidden; aspect-ratio: 175 / 252; }
.generation-media img, .generation-media video, .generation-placeholder { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; background: #25252c; }
.generation-media.is-image img, .generation-media.is-image .generation-placeholder { height: 100%; aspect-ratio: auto; }
.generation-media-button { display: block; width: 100%; height: 100%; box-sizing: border-box; padding: 0; border: 2px solid transparent; background: transparent; }
.generation-media-button.is-selected { border-color: #f4c680; }
.generation-progress { padding: 10px 12px; color: #d8d8df; font-size: 13px; }
.generation-progress-label { display: none; }
.generation-progress strong { font: inherit; }
.progress-track { height: 5px; margin-top: 7px; overflow: hidden; border-radius: 99px; background: #34343d; }
.generation-spinner {
  position: relative;
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  display: grid;
  place-items: center;
}

.spinner-ring {
  position: absolute;
  inset: 0;
  border: 3px solid rgba(244, 198, 128, 0.12);
  border-top-color: #f4c680;
  border-right-color: #f4c680;
  border-radius: 50%;
  animation: generation-spin 0.9s linear infinite;

  &--inner {
    inset: 10px;
    border-width: 2px;
    border-top-color: rgba(244, 198, 128, 0.5);
    border-right-color: transparent;
    border-bottom-color: transparent;
    border-left-color: transparent;
    animation-duration: 0.6s;
    animation-direction: reverse;
  }
}
.generation-media.is-image .generation-progress,
.generation-media.is-video .generation-progress { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; background: rgba(3, 3, 3, 0.68); color: #ffffff; text-align: center; backdrop-filter: blur(3px); }
.generation-media.is-image .generation-progress-label,
.generation-media.is-video .generation-progress-label { display: inline; font-size: 13px; font-weight: 600; }
.generation-media.is-image .generation-progress-fallback,
.generation-media.is-video .generation-progress-fallback { display: none; }
.generation-media.is-image .generation-spinner,
.generation-media.is-video .generation-spinner { width: 72px; height: 72px; margin-bottom: 20px; }
.generation-media.is-image .generation-progress strong,
.generation-media.is-video .generation-progress strong { margin-top: 6px; color: #f4c680; font-size: 30px; font-weight: 700; line-height: 1; }
.generation-media.is-image .progress-track,
.generation-media.is-video .progress-track { width: min(132px, 72%); margin-top: 14px; background: rgba(255, 255, 255, 0.24); }
.progress-track span { display: block; height: 100%; background: #f4c680; }
.progress-track.indeterminate::after { display: block; width: 40%; height: 100%; content: ''; background: #f4c680; animation: loading 1s infinite ease-in-out; }
.generation-actions { display: flex; gap: 8px; padding: 10px 12px; }
.generation-actions:empty { display: none; }
.generation-actions button { min-width: 44px; min-height: 44px; border: 0; border-radius: 7px; padding: 7px 9px; background: #303039; color: #ffffff; font: inherit; }
.generation-actions button.is-selected { background: #2d281e; color: #f8d8a8; }
.generation-actions button:focus-visible, .generation-media-button:focus-visible { outline: 2px solid #f4c680; outline-offset: 2px; }
@keyframes loading { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
@keyframes generation-spin { to { transform: rotate(360deg); } }
</style>

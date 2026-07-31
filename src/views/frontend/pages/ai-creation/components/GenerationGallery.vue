<template>
  <section class="generation-gallery" :aria-label="t('aiCreation.generationTasks')">
    <div v-for="group in groups" :key="group.name" class="generation-group">
      <h2>{{ group.title }}</h2>
      <div class="generation-grid">
        <article
          v-for="task in group.tasks"
          :key="task.clientId"
          :ref="element => setTaskCard(task.clientId, element)"
          class="generation-card"
          :data-client-id="task.clientId"
        >
          <button
            v-if="task.status === TASK_STATUS.COMPLETED && task.mediaType === MEDIA_TYPE.IMAGE"
            class="generation-media-button"
            :class="{ 'is-selected': task.clientId === selectedTaskId }"
            type="button"
            :aria-pressed="task.clientId === selectedTaskId"
            :aria-label="t('aiCreation.generatedImage')"
            @click="selectAndPreview(task)"
          >
            <img
              :key="mediaKey(task)"
              :src="task.resultUrl || task.posterUrl"
              :alt="t('aiCreation.generatedImage')"
              @error="mediaFailed(task)"
            />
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

          <div v-if="isActive(task)" class="generation-progress">
            <span v-if="Number.isFinite(task.progress)">{{ task.progress }}%</span>
            <span v-else>{{ t('aiCreation.generating') }}</span>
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
          <div class="generation-actions">
            <button v-if="task.status === TASK_STATUS.FAILED" type="button" @click="$emit('retry', task.clientId)">
              {{ t('aiCreation.retry') }}
            </button>
            <button v-if="task.status === TASK_STATUS.POLLING_INTERRUPTED" type="button" @click="$emit('resume-polling', task.clientId)">
              {{ t('aiCreation.continueChecking') }}
            </button>
            <button
              v-if="task.status === TASK_STATUS.COMPLETED && task.mediaType === MEDIA_TYPE.VIDEO"
              type="button"
              :class="{ 'is-selected': task.clientId === selectedTaskId }"
              :aria-pressed="task.clientId === selectedTaskId"
              @click="selectAndPreview(task)"
            >
              {{ t('aiCreation.preview') }}
            </button>
            <button v-if="failedMedia.has(task.clientId)" type="button" @click="reloadMedia(task)">
              {{ t('aiCreation.reloadMedia') }}
            </button>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { MEDIA_TYPE, TASK_STATUS } from '@/utils/aiCreation/aiCreationModels'

const { t } = useI18n()
const props = defineProps({
  tasks: { type: Array, default: () => [] },
  selectedTaskId: { type: String, default: '' }
})

const emit = defineEmits(['retry', 'resume-polling', 'select', 'preview', 'reload-media'])

const failedMedia = ref(new Set())
const mediaReloadVersions = ref({})
const taskCards = new Map()
const isActive = task => [TASK_STATUS.SUBMITTING, TASK_STATUS.PROCESSING].includes(task.status)
const mediaFailed = task => failedMedia.value.add(task.clientId)
const mediaKey = task => `${task.clientId}-${mediaReloadVersions.value[task.clientId] || 0}`
const selectAndPreview = task => {
  emit('select', task.clientId)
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
const groups = computed(() => [
  { name: 'active', title: t('aiCreation.generating'), tasks: props.tasks.filter(isActive) },
  {
    name: 'attention',
    title: t('aiCreation.needsAttention'),
    tasks: props.tasks.filter(task => [TASK_STATUS.POLLING_INTERRUPTED, TASK_STATUS.FAILED].includes(task.status))
  },
  {
    name: 'completed',
    title: t('aiCreation.completed'),
    tasks: props.tasks.filter(task => task.status === TASK_STATUS.COMPLETED)
  }
].filter(group => group.tasks.length))

defineExpose({ scrollToTask })
</script>

<style lang="scss" scoped>
.generation-gallery { padding: 24px; }
.generation-group + .generation-group { margin-top: 28px; }
.generation-group h2 { margin: 0 0 12px; font-size: 16px; }
.generation-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; }
.generation-card { overflow: hidden; border: 1px solid #303039; border-radius: 12px; background: #16161c; }
.generation-card img, .generation-card video, .generation-placeholder { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; background: #25252c; }
.generation-media-button { display: block; width: 100%; padding: 0; border: 2px solid transparent; background: transparent; }
.generation-media-button.is-selected { border-color: #f4c680; }
.generation-progress, .generation-actions { padding: 10px 12px; }
.generation-progress { color: #d8d8df; font-size: 13px; }
.progress-track { height: 5px; margin-top: 7px; overflow: hidden; border-radius: 99px; background: #34343d; }
.progress-track span { display: block; height: 100%; background: #f4c680; }
.progress-track.indeterminate::after { display: block; width: 40%; height: 100%; content: ''; background: #f4c680; animation: loading 1s infinite ease-in-out; }
.generation-actions { display: flex; gap: 8px; }
.generation-actions button { min-width: 44px; min-height: 44px; border: 0; border-radius: 7px; padding: 7px 9px; background: #303039; color: #ffffff; font: inherit; }
.generation-actions button.is-selected { background: #2d281e; color: #f8d8a8; }
.generation-actions button:focus-visible, .generation-media-button:focus-visible { outline: 2px solid #f4c680; outline-offset: 2px; }
@keyframes loading { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
</style>

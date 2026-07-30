<template>
  <section class="ai-video-workspace" data-testid="ai-video-workspace">
    <div class="workspace-columns">
      <form class="controls-pane" @submit.prevent="generateVideo">
        <header class="pane-heading">
          <div>
            <p class="eyebrow">{{ t('aiCreation.title') }}</p>
            <h1>{{ t('aiCreation.video') }}</h1>
          </div>
          <dl v-if="config" class="quota-list" aria-label="Generation quota">
            <div><dt>Free</dt><dd>{{ config.quota.freeCount }}</dd></div>
            <div><dt>Remaining</dt><dd>{{ config.quota.remainsCount }}</dd></div>
            <div><dt>Gems</dt><dd>{{ config.quota.gems }}</dd></div>
          </dl>
        </header>

        <div v-if="configState === 'loading'" class="config-message" aria-live="polite">
          {{ t('common.loading') }}
        </div>
        <div v-else-if="configState === 'error'" class="config-message" role="alert">
          <p>{{ t('aiCreation.configError') }}</p>
          <button type="button" @click="loadConfig">{{ t('aiCreation.retry') }}</button>
        </div>
        <div v-else-if="configState === 'empty'" class="config-message">
          {{ t('aiCreation.configEmpty') }}
        </div>

        <template v-if="configState === 'success'">
          <fieldset class="form-section">
            <legend>{{ t('aiCreation.referenceImage') }}</legend>
            <AiReferenceUploader
              v-model="referenceUrls"
              :max="2"
              required
              @uploading-change="isUploading = $event"
            />
          </fieldset>

          <fieldset class="form-section">
            <legend>{{ t('aiCreation.quickTemplates') }}</legend>
            <div class="template-list">
              <button
                v-for="template in config.templates"
                :key="template.id"
                type="button"
                :class="{ selected: selectedTemplateId === template.id }"
                :aria-pressed="selectedTemplateId === template.id"
                @click="selectTemplate(template)"
              >
                <img :src="template.cover" alt="" />
                <span>{{ template.prompt }}</span>
              </button>
            </div>
          </fieldset>

          <fieldset class="form-section hotter-section">
            <legend>{{ t('aiCreation.makeItHotter') }}</legend>
            <button
              class="hotter-switch"
              type="button"
              role="switch"
              :aria-checked="makeItHotter"
              @click="makeItHotter = !makeItHotter"
            >
              <span aria-hidden="true"></span>
              {{ t('aiCreation.makeItHotter') }}
            </button>
          </fieldset>

          <div class="form-section">
            <label class="section-label" for="ai-video-prompt">{{ t('aiCreation.description') }}</label>
            <AiPromptEditor
              v-model="prompt"
              :ai-writer-loading="aiWriterLoading"
              :maxlength="1500"
              input-id="ai-video-prompt"
              @ai-writer="writePrompt"
            />
          </div>

          <button
            class="generate-button"
            data-testid="generate-video"
            type="submit"
            :disabled="isUploading || isSubmitting"
          >
            {{ generateButtonLabel }}
          </button>
          <p class="visually-hidden" aria-live="polite">{{ generationAnnouncement }}</p>
        </template>
      </form>

      <aside class="results-pane" aria-label="AI video results">
        <header class="results-heading">
          <div>
            <p class="eyebrow">{{ t('aiCreation.preview') }}</p>
            <h2>{{ t('aiCreation.video') }}</h2>
          </div>
        </header>

        <section v-if="selectedCompletedVideo" class="video-preview" aria-label="Selected video preview">
          <video
            ref="previewVideo"
            :src="selectedCompletedVideo.resultUrl"
            :poster="selectedVideoPoster"
            controls
            playsinline
            preload="metadata"
            @play="pausePreviousVideo"
            @error="previewMediaError = true"
          ></video>
          <div v-if="previewMediaError" class="media-error" role="alert">
            <p>{{ t('aiCreation.configError') }}</p>
            <button type="button" @click="reloadSelectedVideo">{{ t('aiCreation.retry') }}</button>
          </div>
        </section>

        <GenerationGallery
          v-if="videoTasks.length"
          ref="generationGallery"
          :tasks="videoTasks"
          :selected-task-id="selectedTaskId"
          @retry="taskManager.retryGeneration"
          @resume-polling="taskManager.resumePolling"
          @select="selectTask"
        />
        <p v-else class="empty-results">{{ t('aiCreation.emptyPreview') }}</p>
      </aside>
    </div>
  </section>
</template>

<script setup>
import { useAiCreationStore } from '@/store/aiCreation'
import { useMainStore } from '@/store/main'
import { generateAiCreationText, getAiVideoCreationConfig } from '@/utils/api'
import { ElMessage } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { countActiveTasks, MEDIA_TYPE, TASK_STATUS } from './aiCreationModels.mjs'
import { normalizeAiWriterText } from './aiImageWorkspaceModels.mjs'
import {
  buildAiVideoRequest,
  getVideoPosterUrl,
  normalizeAiVideoConfig,
  sortCompletedVideoTasks,
  validateAiVideoForm
} from './aiVideoWorkspaceModels.mjs'
import AiPromptEditor from './components/AiPromptEditor.vue'
import AiReferenceUploader from './components/AiReferenceUploader.vue'
import GenerationGallery from './components/GenerationGallery.vue'
import { useProvidedAiGenerationTasks } from './useAiGenerationTasks'

const VIDEO_REQUEST = Object.freeze({ type: 'oc_video', promptInputType: 'video_custom' })
const { t } = useI18n()
const aiStore = useAiCreationStore()
const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)
const taskManager = useProvidedAiGenerationTasks()

if (!taskManager) {
  throw new Error('AI Video workspace requires the provided generation task manager.')
}

const config = computed(() => aiStore.videoConfig)
const configState = computed(() => aiStore.configState.video)
const selectedTaskId = computed(() => aiStore.selectedTaskId)
const videoTasks = computed(() => {
  const tasks = aiStore.tasks.filter(task => task.mediaType === MEDIA_TYPE.VIDEO)
  const completed = sortCompletedVideoTasks(tasks.filter(task => task.status === TASK_STATUS.COMPLETED))
  const pending = tasks.filter(task => task.status !== TASK_STATUS.COMPLETED)
  return [...pending, ...completed]
})
const selectedCompletedVideo = computed(() => videoTasks.value.find(task =>
  task.clientId === selectedTaskId.value &&
  task.status === TASK_STATUS.COMPLETED &&
  Boolean(task.resultUrl)
) || null)
const selectedVideoPoster = computed(() => getVideoPosterUrl(
  selectedCompletedVideo.value,
  selectedCompletedVideo.value?.requestSnapshot?.image || referenceUrls.value
))
const generateButtonLabel = computed(() => {
  if (!config.value) return t('aiCreation.generateVideo')
  const { remainsCount, gems } = config.value.quota
  return remainsCount > 0
    ? `${t('aiCreation.generateVideo')} (${remainsCount} free)`
    : `${t('aiCreation.generateVideo')} (${gems} gems)`
})

const referenceUrls = ref([])
const prompt = ref('')
const selectedTemplateId = ref('')
const makeItHotter = ref(false)
const isUploading = ref(false)
const isSubmitting = ref(false)
const aiWriterLoading = ref(false)
const generationAnnouncement = ref('')
const generationGallery = ref(null)
const previewVideo = ref(null)
const previewMediaError = ref(false)
let activeVideoElement = null

const selectTemplate = template => {
  selectedTemplateId.value = template.id
  prompt.value = template.prompt.slice(0, 1500)
}

const loadConfig = async() => {
  aiStore.setConfig(MEDIA_TYPE.VIDEO, 'loading', null)
  try {
    const response = await getAiVideoCreationConfig({
      userId: user.value?.user_id || '',
      character: ''
    })
    const normalizedConfig = normalizeAiVideoConfig(response)
    const state = normalizedConfig.templates.length ? 'success' : 'empty'
    aiStore.setConfig(MEDIA_TYPE.VIDEO, state, normalizedConfig)
    if (state === 'success' && !prompt.value.trim()) {
      selectTemplate(normalizedConfig.templates[0])
    }
  } catch {
    aiStore.setConfig(MEDIA_TYPE.VIDEO, 'error', null)
  }
}

const writePrompt = async() => {
  const originalPrompt = prompt.value
  aiWriterLoading.value = true
  try {
    const response = await generateAiCreationText({
      description: originalPrompt,
      gender: -1,
      type: MEDIA_TYPE.VIDEO,
      multiple: true
    })
    const generatedPrompt = normalizeAiWriterText(response)
    if (!generatedPrompt) throw new Error('AI Writer returned an empty prompt.')
    prompt.value = generatedPrompt.slice(0, 1500)
  } catch (error) {
    prompt.value = originalPrompt
    ElMessage.error(error?.message || t('aiCreation.configError'))
  } finally {
    aiWriterLoading.value = false
  }
}

const generateVideo = async() => {
  const validationError = validateAiVideoForm({
    referenceUrls: referenceUrls.value,
    prompt: prompt.value,
    activeTaskCount: countActiveTasks(aiStore.tasks, MEDIA_TYPE.VIDEO),
    uploading: isUploading.value,
    submitting: isSubmitting.value
  })
  if (validationError) {
    if (validationError !== 'submitting') {
      const key = validationError === 'referenceRequired'
        ? 'uploadReferenceRequired'
        : validationError
      ElMessage.warning(t(`aiCreation.${key}`))
    }
    return
  }

  isSubmitting.value = true
  generationAnnouncement.value = t('aiCreation.submitting')
  try {
    const request = {
      ...buildAiVideoRequest({
        userId: user.value?.user_id || '',
        prompt: prompt.value,
        referenceUrls: referenceUrls.value,
        templateId: selectedTemplateId.value,
        makeItHotter: makeItHotter.value
      }),
      ...VIDEO_REQUEST
    }
    const clientId = await taskManager.startGeneration(request)
    const task = aiStore.tasks.find(item => item.clientId === clientId)
    if (!task || task.status === TASK_STATUS.FAILED) {
      generationAnnouncement.value = ''
      return
    }
    taskManager.selectTask(clientId)
    generationAnnouncement.value = t('aiCreation.processing')
    void loadConfig()
    await nextTick()
    await generationGallery.value?.scrollToTask(clientId)
  } finally {
    isSubmitting.value = false
  }
}

const selectTask = clientId => {
  pauseActiveVideo()
  previewMediaError.value = false
  taskManager.selectTask(clientId)
}

const pauseActiveVideo = () => {
  if (activeVideoElement && !activeVideoElement.paused) activeVideoElement.pause()
  activeVideoElement = null
}

const pausePreviousVideo = event => {
  const nextVideo = event.currentTarget
  if (activeVideoElement && activeVideoElement !== nextVideo) activeVideoElement.pause()
  activeVideoElement = nextVideo
}

const reloadSelectedVideo = () => {
  previewMediaError.value = false
  const video = previewVideo.value
  if (video) video.load()
}

watch(selectedTaskId, () => pauseActiveVideo())

onMounted(loadConfig)
onBeforeUnmount(pauseActiveVideo)
</script>

<style lang="scss" scoped>
.ai-video-workspace { min-height: calc(100dvh - 143px); padding: 24px; color: #fff; }
.workspace-columns { width: min(1440px, 100%); display: grid; grid-template-columns: minmax(360px, 480px) minmax(0, 1fr); gap: 24px; margin: 0 auto; }
.controls-pane, .results-pane { min-width: 0; border: 1px solid #25252c; border-radius: 18px; background: #111116; }
.controls-pane { align-self: start; padding: 22px; }
.results-pane { min-height: 640px; overflow: hidden; }
.pane-heading, .results-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; }
.results-heading { padding: 22px 24px; border-bottom: 1px solid #25252c; }
.eyebrow { margin: 0 0 5px; color: #f4c680; font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
h1, h2 { margin: 0; font-size: 23px; }
.quota-list { display: flex; gap: 12px; margin: 0; }
.quota-list div { text-align: right; }
.quota-list dt { color: #a7a7b0; font-size: 10px; text-transform: uppercase; }
.quota-list dd { margin: 2px 0 0; color: #e4e4e9; font-size: 13px; font-weight: 700; }
.config-message { margin-top: 20px; border: 1px solid #303039; border-radius: 12px; padding: 20px; color: #a7a7b0; text-align: center; }
.config-message p { margin: 0 0 12px; }
.config-message button, .media-error button { min-height: 44px; border: 0; border-radius: 8px; padding: 8px 12px; background: #303039; color: #fff; font: inherit; }
.form-section { min-width: 0; margin: 22px 0 0; border: 0; padding: 0; }
legend, .section-label { display: block; margin: 0 0 10px; color: #e4e4e9; font-size: 14px; font-weight: 700; }
.template-list { display: flex; gap: 9px; overflow-x: auto; padding-bottom: 3px; }
.template-list button { min-width: 150px; min-height: 44px; overflow: hidden; border: 1px solid #34343d; border-radius: 10px; padding: 0; background: #1a1a20; color: #bdbdc5; font: inherit; text-align: left; }
.template-list button.selected { border-color: #f4c680; color: #f8d8a8; }
.template-list img { display: block; width: 100%; height: 82px; object-fit: cover; }
.template-list span { display: block; padding: 8px 10px; }
.hotter-switch { min-width: 130px; min-height: 44px; display: inline-flex; align-items: center; gap: 9px; border: 1px solid #34343d; border-radius: 999px; padding: 7px 12px; background: #1a1a20; color: #fff; font: inherit; }
.hotter-switch[aria-checked="true"] { border-color: #f4c680; background: #2d281e; }
.hotter-switch span { width: 18px; height: 18px; border-radius: 50%; background: #777781; }
.hotter-switch[aria-checked="true"] span { background: #f4c680; }
.generate-button { width: 100%; min-height: 48px; margin-top: 24px; border: 0; border-radius: 12px; padding: 10px 18px; background: linear-gradient(135deg, #f4c680, #d99f4e); color: #17130d; font: inherit; font-weight: 800; }
.generate-button:disabled { cursor: not-allowed; opacity: .55; }
.video-preview { padding: 20px 24px 0; }
.video-preview video { display: block; width: 100%; max-height: 420px; border-radius: 12px; background: #000; }
.media-error { margin-top: 10px; color: #f4c680; }
.empty-results { min-height: 500px; display: grid; place-items: center; margin: 0; padding: 32px; color: #a7a7b0; text-align: center; }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
button:focus-visible { outline: 2px solid #f4c680; outline-offset: 2px; }
@media (max-width: 767px) {
  .ai-video-workspace { min-height: calc(100dvh - 173px); padding: 14px; }
  .workspace-columns { grid-template-columns: 1fr; }
  .controls-pane { padding: 18px; }
  .results-pane { min-height: 420px; }
  .pane-heading, .results-heading { align-items: center; }
}
</style>

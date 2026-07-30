<template>
  <section class="ai-image-workspace" data-testid="ai-image-workspace">
    <div class="workspace-columns">
      <form class="controls-pane" @submit.prevent="generateImage">
        <header class="pane-heading">
          <div>
            <p class="eyebrow">{{ t('aiCreation.title') }}</p>
            <h1>{{ t('aiCreation.image') }}</h1>
          </div>
          <dl v-if="config" class="quota-list" aria-label="Generation quota">
            <div>
              <dt>Free</dt>
              <dd>{{ config.quota.freeCount }}</dd>
            </div>
            <div>
              <dt>Remaining</dt>
              <dd>{{ config.quota.remainsCount }}</dd>
            </div>
            <div>
              <dt>Gems</dt>
              <dd>{{ config.quota.gems }}</dd>
            </div>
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
              v-model="referenceImages"
              :max="1"
              @uploading-change="isUploading = $event"
            />
          </fieldset>

          <fieldset class="form-section">
            <legend>{{ t('aiCreation.gender') }}</legend>
            <div class="segmented-options">
              <button
                v-for="option in genderOptions"
                :key="option.value"
                type="button"
                :class="{ selected: gender === option.value }"
                :aria-pressed="gender === option.value"
                @click="gender = option.value"
              >
                {{ option.label }}
              </button>
            </div>
          </fieldset>

          <div class="form-section">
            <label class="section-label" for="ai-image-prompt">
              {{ t('aiCreation.description') }}
            </label>
            <AiPromptEditor
              v-model="prompt"
              :ai-writer-loading="aiWriterLoading"
              :maxlength="1500"
              input-id="ai-image-prompt"
              @ai-writer="writePrompt"
            />
          </div>

          <fieldset v-if="filteredQuickTemplates.length" class="form-section">
            <legend>{{ t('aiCreation.quickTemplates') }}</legend>
            <div class="template-list">
              <button
                v-for="template in filteredQuickTemplates"
                :key="template.id"
                type="button"
                :class="{ selected: selectedTemplateId === template.id }"
                :aria-pressed="selectedTemplateId === template.id"
                @click="selectQuickTemplate(template)"
              >
                {{ template.title }}
              </button>
            </div>
          </fieldset>

          <fieldset class="form-section">
            <legend>{{ t('aiCreation.style') }}</legend>
            <div class="option-grid">
              <button
                v-for="style in availableStyles"
                :key="style.id"
                type="button"
                :class="{ selected: selectedStyleId === style.id }"
                :aria-pressed="selectedStyleId === style.id"
                @click="selectedStyleId = style.id"
              >
                {{ style.name }}
              </button>
            </div>
          </fieldset>

          <fieldset class="form-section">
            <legend>{{ t('aiCreation.resolution') }}</legend>
            <div class="option-grid resolution-grid">
              <button
                v-for="resolutionOption in config.resolutions"
                :key="resolutionOption.value"
                type="button"
                :class="{ selected: resolution === resolutionOption.value }"
                :aria-pressed="resolution === resolutionOption.value"
                @click="resolution = resolutionOption.value"
              >
                {{ resolutionOption.label }}
              </button>
            </div>
          </fieldset>

          <button
            class="generate-button"
            data-testid="generate-image"
            type="submit"
            :disabled="isUploading"
          >
            {{ t('aiCreation.generateImage') }}
          </button>
          <p class="visually-hidden" aria-live="polite">
            {{ generationAnnouncement }}
          </p>
        </template>
      </form>

      <aside class="results-pane" aria-label="AI image results">
        <header class="results-heading">
          <div>
            <p class="eyebrow">{{ t('aiCreation.preview') }}</p>
            <h2>{{ t('aiCreation.image') }}</h2>
          </div>
          <button
            v-if="canUseSelectedResult"
            class="use-result-button"
            data-testid="use-generated-image"
            type="button"
            @click="useGeneratedImage"
          >
            {{ t('aiCreation.selectImage') }}
          </button>
        </header>

        <div v-if="recommendedPhotos.length" class="recommended-results">
          <h3>{{ t('aiCreation.quickTemplates') }}</h3>
          <div class="recommended-grid">
            <button
              v-for="photo in recommendedPhotos"
              :key="photo.id"
              type="button"
              :class="{ selected: selectedRecommendedId === photo.id }"
              :aria-pressed="selectedRecommendedId === photo.id"
              @click="selectRecommendedPhoto(photo)"
            >
              <img :src="photo.url" alt="Recommended AI image" />
            </button>
          </div>
        </div>

        <GenerationGallery
          v-if="imageTasks.length"
          ref="generationGallery"
          :tasks="imageTasks"
          :selected-task-id="selectedTaskId"
          @retry="taskManager.retryGeneration"
          @resume-polling="taskManager.resumePolling"
          @select="selectTask"
        />
        <p v-else-if="!recommendedPhotos.length" class="empty-results">
          {{ t('aiCreation.emptyPreview') }}
        </p>
      </aside>
    </div>
  </section>
</template>

<script setup>
import { useAiCreationStore } from '@/store/aiCreation'
import { useCreateCharacterDraftStore } from '@/store/createCharacterDraft'
import { useMainStore } from '@/store/main'
import {
  generateAiCreationText,
  getAiImageCreationConfig,
  quickGenerateImageTemplates
} from '@/utils/api'
import { ElMessage } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { countActiveTasks, MEDIA_TYPE, TASK_STATUS } from './aiCreationModels.mjs'
import {
  normalizeAiImageConfig,
  normalizeAiWriterText,
  validateAiImageForm
} from './aiImageWorkspaceModels.mjs'
import AiPromptEditor from './components/AiPromptEditor.vue'
import AiReferenceUploader from './components/AiReferenceUploader.vue'
import GenerationGallery from './components/GenerationGallery.vue'
import { useProvidedAiGenerationTasks } from './useAiGenerationTasks'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const aiStore = useAiCreationStore()
const draftStore = useCreateCharacterDraftStore()
const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)
const taskManager = useProvidedAiGenerationTasks()

if (!taskManager) {
  throw new Error('AI Image workspace requires the provided generation task manager.')
}

const GENDER_NUMBERS = Object.freeze({ female: 0, male: 1, other: 2 })
const QUICK_TEMPLATE_GENDERS = Object.freeze({ female: 0, male: 1, other: 0 })
const config = computed(() => aiStore.imageConfig)
const configState = computed(() => aiStore.configState.image)
const imageTasks = computed(() =>
  aiStore.tasks.filter(task => task.mediaType === MEDIA_TYPE.IMAGE)
)
const selectedTaskId = computed(() => aiStore.selectedTaskId)
const selectedTask = computed(() =>
  imageTasks.value.find(task => task.clientId === selectedTaskId.value) || null
)
const recommendedPhotos = computed(() => config.value?.recommendedPhotos || [])
const referenceImages = ref([])
const gender = ref('female')
const prompt = ref('')
const selectedStyleId = ref('')
const resolution = ref('')
const selectedTemplateId = ref('')
const quickTemplates = ref([])
const selectedRecommendedId = ref('')
const aiWriterLoading = ref(false)
const isUploading = ref(false)
const generationGallery = ref(null)
const generationAnnouncement = ref('')

const genderOptions = computed(() => [
  { value: 'female', label: t('aiCreation.female') },
  { value: 'male', label: t('aiCreation.male') },
  { value: 'other', label: t('aiCreation.other') }
])

const availableStyles = computed(() =>
  (config.value?.styles || []).filter(style => style.gender === gender.value)
)

const filteredQuickTemplates = computed(() => {
  const targetGender = QUICK_TEMPLATE_GENDERS[gender.value]
  return quickTemplates.value.filter(template =>
    template.gender === null || template.gender === targetGender
  )
})

const selectedRecommended = computed(() =>
  recommendedPhotos.value.find(photo => photo.id === selectedRecommendedId.value) || null
)

const selectedResultUrl = computed(() => {
  if (
    selectedTask.value?.status === TASK_STATUS.COMPLETED &&
    selectedTask.value.mediaType === MEDIA_TYPE.IMAGE
  ) {
    return selectedTask.value.resultUrl || selectedTask.value.posterUrl || ''
  }
  return selectedRecommended.value?.url || ''
})

const userId = computed(() => user.value?.user_id || '')
const draftToken = computed(() => String(route.query.draftToken || ''))
const canUseSelectedResult = computed(() =>
  route.query.source === 'create-center' &&
  Boolean(draftToken.value) &&
  draftStore.token === draftToken.value &&
  Boolean(selectedResultUrl.value)
)

const normalizeQuickTemplates = payload => {
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data) ? payload.data : []
  return list.flatMap(template => {
    if (!template || typeof template !== 'object') return []
    const id = String(template.id ?? '').trim()
    const promptText = String(
      template.prompt ?? template.description ?? template.title ?? ''
    ).trim()
    if (!id || !promptText) return []
    const parsedGender = template.gender === undefined || template.gender === null
      ? null
      : Number(template.gender)
    return [{
      id,
      title: String(template.title ?? template.categorize ?? promptText).trim(),
      prompt: promptText,
      gender: Number.isFinite(parsedGender) ? parsedGender : null
    }]
  })
}

const initializeSelections = normalizedConfig => {
  const initialGender = normalizedConfig.styles.some(style => style.gender === 'female')
    ? 'female'
    : normalizedConfig.styles[0]?.gender || 'female'
  gender.value = initialGender
  prompt.value = normalizedConfig.genderPrompts[initialGender] || ''
  selectedStyleId.value = normalizedConfig.styles.find(
    style => style.gender === initialGender
  )?.id || ''
  resolution.value = normalizedConfig.resolutions[0]?.value || ''
}

const loadConfig = async() => {
  aiStore.setConfig(MEDIA_TYPE.IMAGE, 'loading', null)
  try {
    const response = await getAiImageCreationConfig({
      type: 'oc_image',
      character: '',
      userId: user.value?.user_id || '',
      language: route.params.lang || 'en'
    })
    const normalizedConfig = normalizeAiImageConfig(response)
    const state = normalizedConfig.styles.length && normalizedConfig.resolutions.length
      ? 'success'
      : 'empty'
    aiStore.setConfig(MEDIA_TYPE.IMAGE, state, normalizedConfig)
    if (state === 'success') initializeSelections(normalizedConfig)
  } catch {
    aiStore.setConfig(MEDIA_TYPE.IMAGE, 'error', null)
  }
}

const loadQuickTemplates = async() => {
  try {
    const response = await quickGenerateImageTemplates(user.value?.user_id || '')
    quickTemplates.value = normalizeQuickTemplates(response)
  } catch {
    quickTemplates.value = []
  }
}

const selectQuickTemplate = template => {
  selectedTemplateId.value = template.id
  prompt.value = template.prompt.slice(0, 1500)
}

const writePrompt = async() => {
  const originalPrompt = prompt.value
  aiWriterLoading.value = true
  try {
    const response = await generateAiCreationText({
      description: originalPrompt,
      gender: GENDER_NUMBERS[gender.value],
      type: '',
      multiple: false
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

const showValidationError = errorKey => {
  const translationKey = errorKey === 'genderRequired'
    ? 'aiCreation.gender'
    : `aiCreation.${errorKey}`
  ElMessage.warning(t(translationKey))
}

const generateImage = async() => {
  const validationError = validateAiImageForm({
    prompt: prompt.value,
    gender: gender.value,
    styleId: selectedStyleId.value,
    styles: config.value?.styles,
    resolution: resolution.value,
    activeTaskCount: countActiveTasks(aiStore.tasks, MEDIA_TYPE.IMAGE)
  })
  if (validationError) {
    showValidationError(validationError)
    return
  }

  const referenceUrl = referenceImages.value[0] || ''
  const templateId = selectedTemplateId.value
  generationAnnouncement.value = t('aiCreation.submitting')
  const clientId = await taskManager.startGeneration({
    userId: user.value?.user_id || '',
    character: '',
    cover: referenceUrl,
    image: referenceUrl,
    gender: gender.value,
    description: prompt.value.trim(),
    style: selectedStyleId.value,
    resolution: resolution.value,
    type: 'oc_image',
    promptInputType: 'default',
    promptInputIds: templateId ? [templateId] : []
  })
  const task = aiStore.tasks.find(item => item.clientId === clientId)
  if (!task || task.status === TASK_STATUS.FAILED) {
    generationAnnouncement.value = ''
    return
  }

  selectedRecommendedId.value = ''
  taskManager.selectTask(clientId)
  generationAnnouncement.value = t('aiCreation.processing')
  await nextTick()
  await generationGallery.value?.scrollToTask(clientId)
}

const selectTask = clientId => {
  selectedRecommendedId.value = ''
  taskManager.selectTask(clientId)
}

const selectRecommendedPhoto = photo => {
  selectedRecommendedId.value = selectedRecommendedId.value === photo.id ? '' : photo.id
  taskManager.selectTask('')
  if (selectedRecommendedId.value && photo.prompt) {
    prompt.value = photo.prompt.slice(0, 1500)
  }
}

const useGeneratedImage = () => {
  if (!canUseSelectedResult.value) return
  draftStore.setSelectedGeneration(userId.value, draftToken.value, {
    url: selectedResultUrl.value,
    taskId: selectedTask.value?.taskId || ''
  })
  draftStore.markReturning(userId.value, draftToken.value)
  router.back()
}

watch(
  () => userId.value,
  value => draftStore.hydrateForUser(value),
  { immediate: true }
)

watch(gender, (nextGender, previousGender) => {
  const previousDefault = config.value?.genderPrompts?.[previousGender] || ''
  if (!prompt.value.trim() || prompt.value === previousDefault) {
    prompt.value = config.value?.genderPrompts?.[nextGender] || ''
  }
  if (!availableStyles.value.some(style => style.id === selectedStyleId.value)) {
    selectedStyleId.value = availableStyles.value[0]?.id || ''
  }
  if (!filteredQuickTemplates.value.some(template => template.id === selectedTemplateId.value)) {
    selectedTemplateId.value = ''
  }
})

onMounted(async() => {
  await Promise.all([loadConfig(), loadQuickTemplates()])
})
</script>

<style lang="scss" scoped>
.ai-image-workspace {
  min-height: calc(100dvh - 143px);
  padding: 24px;
  color: #ffffff;
}

.workspace-columns {
  width: min(1440px, 100%);
  display: grid;
  grid-template-columns: minmax(360px, 480px) minmax(0, 1fr);
  gap: 24px;
  margin: 0 auto;
}

.controls-pane,
.results-pane {
  min-width: 0;
  border: 1px solid #25252c;
  border-radius: 18px;
  background: #111116;
}

.controls-pane {
  align-self: start;
  padding: 22px;
}

.results-pane {
  min-height: 640px;
  overflow: hidden;
}

.pane-heading,
.results-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
}

.results-heading {
  padding: 22px 24px;
  border-bottom: 1px solid #25252c;
}

.eyebrow {
  margin: 0 0 5px;
  color: #f4c680;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1,
h2,
h3 {
  margin: 0;
}

h1,
h2 {
  font-size: 23px;
}

.quota-list {
  display: flex;
  gap: 12px;
  margin: 0;

  div {
    text-align: right;
  }

  dt {
    color: #777781;
    font-size: 10px;
    text-transform: uppercase;
  }

  dd {
    margin: 2px 0 0;
    color: #e4e4e9;
    font-size: 13px;
    font-weight: 700;
  }
}

.config-message {
  margin-top: 20px;
  border: 1px solid #303039;
  border-radius: 12px;
  padding: 20px;
  color: #a7a7b0;
  text-align: center;

  p {
    margin: 0 0 12px;
  }

  button {
    min-height: 44px;
    border: 0;
    border-radius: 8px;
    padding: 8px 12px;
    background: #303039;
    color: #ffffff;
    font: inherit;

    &:focus-visible {
      outline: 2px solid #f4c680;
      outline-offset: 2px;
    }
  }
}

.form-section {
  min-width: 0;
  margin: 22px 0 0;
  border: 0;
  padding: 0;
}

legend,
.section-label {
  display: block;
  margin: 0 0 10px;
  color: #e4e4e9;
  font-size: 14px;
  font-weight: 700;
}

.segmented-options,
.template-list,
.option-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 9px;

  button {
    min-height: 44px;
    border: 1px solid #34343d;
    border-radius: 10px;
    padding: 8px 10px;
    background: #1a1a20;
    color: #bdbdc5;
    font: inherit;

    &.selected {
      border-color: #f4c680;
      background: #2d281e;
      color: #f8d8a8;
    }

    &:focus-visible {
      outline: 2px solid #f4c680;
      outline-offset: 2px;
    }
  }
}

.template-list {
  display: flex;
  overflow-x: auto;
  padding-bottom: 3px;

  button {
    min-width: 125px;
  }
}

.generate-button,
.use-result-button {
  min-height: 48px;
  border: 0;
  border-radius: 12px;
  padding: 10px 18px;
  background: linear-gradient(135deg, #f4c680, #d99f4e);
  color: #17130d;
  font: inherit;
  font-weight: 800;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  &:focus-visible {
    outline: 2px solid #ffffff;
    outline-offset: 2px;
  }
}

.generate-button {
  width: 100%;
  margin-top: 24px;
}

.use-result-button {
  min-height: 44px;
}

.recommended-results {
  padding: 20px 24px 0;

  h3 {
    margin-bottom: 12px;
    color: #d8d8df;
    font-size: 15px;
  }
}

.recommended-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;

  button {
    overflow: hidden;
    border: 2px solid transparent;
    border-radius: 12px;
    padding: 0;
    background: #1a1a20;

    &.selected {
      border-color: #f4c680;
    }

    &:focus-visible {
      outline: 2px solid #ffffff;
      outline-offset: 2px;
    }
  }

  img {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    object-fit: cover;
  }
}

.empty-results {
  min-height: 500px;
  display: grid;
  place-items: center;
  margin: 0;
  padding: 32px;
  color: #777781;
  text-align: center;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@media (max-width: 767px) {
  .ai-image-workspace {
    min-height: calc(100dvh - 173px);
    padding: 14px;
  }

  .workspace-columns {
    grid-template-columns: 1fr;
  }

  .controls-pane {
    padding: 18px;
  }

  .results-pane {
    min-height: 420px;
  }

  .pane-heading,
  .results-heading {
    align-items: center;
  }

  .quota-list {
    gap: 8px;
  }

  .option-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>

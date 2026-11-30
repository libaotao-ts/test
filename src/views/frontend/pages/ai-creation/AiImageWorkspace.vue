<template>
  <section class="ai-image-workspace" data-testid="ai-image-workspace">
    <div class="workspace-columns">
      <!-- 左侧控制区：配置状态、参考图、提示词、范本、风格、分辨率和生成操作。 -->
      <form class="controls-pane" @submit.prevent="generateImage">
        <PerfectScrollbar
          class="controls-scroll ai-pane-scroll"
          :options="paneScrollbarOptions"
          watch-options
        >
          <div class="controls-scroll-content">
            <!-- 页面标题与当前账户额度 -->
            <header class="pane-heading">
              <div>
                <p class="eyebrow">{{ t('aiCreation.title') }}</p>
                <h1>{{ t('aiCreation.image') }}</h1>
              </div>
              <dl v-if="config" class="quota-list" :aria-label="t('aiCreation.generationQuota')">
                <div>
                  <dt>{{ t('aiCreation.free') }}</dt>
                  <dd>{{ config.quota.freeCount }}</dd>
                </div>
                <div>
                  <dt>{{ t('aiCreation.remaining') }}</dt>
                  <dd>{{ config.quota.remainsCount }}</dd>
                </div>
                <div>
                  <dt>{{ t('aiCreation.gems') }}</dt>
                  <dd>{{ accountGemBalance }}</dd>
                </div>
              </dl>
            </header>

            <!-- 配置加载、失败和空配置状态 -->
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
              <!-- 参考图上传：生图最多使用一张，上传成功后保存远程 URL。 -->
              <fieldset class="form-section">
                <legend>{{ t('aiCreation.referenceImage') }}</legend>
                <AiReferenceUploader
                  v-model="referenceImages"
                  :max="1"
                  @uploading-change="isUploading = $event"
                />
              </fieldset>

              <!-- 性别会联动默认 Prompt、可用风格和快速范本。 -->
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

              <!-- Image Description / AI Writer -->
              <div class="form-section">
                <label class="section-label" for="ai-image-prompt">
                  {{ t('aiCreation.description') }}
                </label>
                <AiPromptEditor
                  ref="promptEditor"
                  v-model="prompt"
                  :ai-writer-loading="aiWriterLoading"
                  :maxlength="1500"
                  input-id="ai-image-prompt"
                  @ai-writer="writePrompt"
                  @clear="clearQuickTemplate"
                />
              </div>

              <!-- Quick Templates：点击卡片选中并回填 Prompt，右上角按钮仅负责预览。 -->
              <fieldset v-if="filteredQuickTemplates.length" class="form-section">
                <legend>{{ t('aiCreation.quickTemplates') }}</legend>
                <div class="template-list">
                  <div
                    v-for="template in visibleQuickTemplates"
                    :key="template.id"
                    class="template-card"
                    :class="{
                      selected: selectedTemplateId === template.id ||
                        selectedQuickTemplateResultId === template.id
                    }"
                  >
                    <button
                      class="template-select-button"
                      type="button"
                      :aria-pressed="selectedTemplateId === template.id || selectedQuickTemplateResultId === template.id"
                      :aria-label="template.title"
                      @click="selectQuickTemplate(template)"
                    >
                      <img :src="template.cover" alt="" />
                    </button>
                    <span
                      v-if="template.gems > 0"
                      class="template-gem-cost"
                      :aria-label="t('aiCreation.gemsCost', { count: template.gems })"
                    >
                      <img src="@/assets/pic/coinsIcn.png" alt="" />
                      <span>{{ template.gems }}</span>
                    </span>
                    <MediaPreviewButton @preview="previewQuickTemplate(template)" />
                  </div>
                </div>
                <button
                  v-if="filteredQuickTemplates.length > 8"
                  class="template-toggle"
                  type="button"
                  :aria-expanded="quickTemplatesExpanded"
                  @click="quickTemplatesExpanded = !quickTemplatesExpanded"
                >
                  <span>{{ t(quickTemplatesExpanded ? 'aiCreation.collapse' : 'aiCreation.expand') }}</span>
                  <svg
                    class="template-toggle-icon"
                    :class="{ expanded: quickTemplatesExpanded }"
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
              </fieldset>

              <!-- Image Style：只展示当前性别可用的风格。 -->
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

              <!-- Resolution：分辨率项可携带独立宝石价格。 -->
              <fieldset class="form-section">
                <legend>{{ t('aiCreation.resolution') }}</legend>
                <div class="option-grid resolution-grid">
                  <button
                    v-for="resolutionOption in config.resolutions"
                    :key="resolutionOption.value"
                    type="button"
                    class="resolution-option"
                    :class="{ selected: resolution === resolutionOption.value }"
                    :aria-pressed="resolution === resolutionOption.value"
                    @click="resolution = resolutionOption.value"
                  >
                    <span class="resolution-label">{{ resolutionOption.label }}</span>
                    <span
                      v-if="resolutionOption.gems !== undefined"
                      class="resolution-gem-cost"
                      :aria-label="t('aiCreation.gemsCost', { count: resolutionOption.gems })"
                    >
                      <img src="@/assets/pic/coinsIcn.png" alt="" />
                      <span>{{ resolutionOption.gems }}</span>
                    </span>
                  </button>
                </div>
              </fieldset>

              <!-- Footer Actions：普通流程只有 Generate，Create Center 流程额外显示 Go Create。 -->
              <div
                class="creation-actions"
                :class="{ 'has-go-create': goCreateState.visible }"
              >
                <button
                  class="generate-button"
                  data-testid="generate-image"
                  type="submit"
                  :disabled="isUploading"
                >
                  {{ t('aiCreation.generateImage') }}
                </button>
                <button
                  v-if="goCreateState.visible"
                  class="go-create-button"
                  data-testid="go-create-image"
                  type="button"
                  :disabled="!goCreateState.enabled"
                  @click="useGeneratedImage"
                >
                  {{ t('aiCreation.goCreate') }}
                </button>
              </div>
              <p class="visually-hidden" aria-live="polite">
                {{ generationAnnouncement }}
              </p>
            </template>
          </div>
        </PerfectScrollbar>
      </form>

      <!-- 右侧结果区：生成任务始终在推荐图之前，便于生成后立即查看进度和结果。 -->
      <aside class="results-pane" :aria-label="t('aiCreation.imageResults')">
        <header class="results-heading">
          <div>
            <p class="eyebrow">{{ t('aiCreation.preview') }}</p>
            <h2>{{ t('aiCreation.image') }}</h2>
          </div>
        </header>

        <PerfectScrollbar
          class="results-scroll ai-pane-scroll"
          :options="paneScrollbarOptions"
          watch-options
        >
          <!-- Processing / Completed Tasks：生成中进度与完成结果均排在推荐图之前。 -->
          <GenerationGallery
            v-if="imageTasks.length"
            ref="generationGallery"
            :tasks="imageTasks"
            :selected-task-id="selectedTaskId"
            @retry="taskManager.retryGeneration"
            @resume-polling="taskManager.resumePolling"
            @select="selectTask"
            @preview="previewTask = $event"
          />

          <!-- 推荐图片：普通创作点击后直接回填 Prompt；Create Center 仍用于选图返回。 -->
          <div v-if="recommendedPhotos.length" class="recommended-results">
            <h3>{{ t('aiCreation.quickTemplates') }}</h3>
            <div class="recommended-grid">
              <div
                v-for="photo in recommendedPhotos"
                :key="photo.id"
                class="recommended-card"
                :class="{ selected: selectedRecommendedId === photo.id }"
              >
                <button
                  class="recommended-select-button"
                  type="button"
                  :aria-pressed="selectedRecommendedId === photo.id"
                  @click="selectRecommendedPhoto(photo)"
                >
                  <img :src="photo.url" :alt="t('aiCreation.recommendedImage')" />
                </button>
                <MediaPreviewButton @preview="previewRecommendedPhoto(photo)" />
              </div>
            </div>
          </div>
          <p v-if="!imageTasks.length && !recommendedPhotos.length" class="empty-results">
            {{ t('aiCreation.emptyPreview') }}
          </p>
        </PerfectScrollbar>
      </aside>
    </div>

    <!-- 范本、推荐图和生成结果统一复用全屏预览组件。 -->
    <GenerationPreview
      :task="previewTask"
      :open="Boolean(previewTask)"
      @close="previewTask = null"
      @use-prompt="reusePreviewPrompt"
    />
  </section>
</template>

<script setup>
import { useAiCreationStore } from '@/store/aiCreation'
import { useCreateCharacterDraftStore } from '@/store/createCharacterDraft'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import {
  generateAiCreationText,
  getAiImageCreationConfig,
  quickGenerateImageTemplates
} from '@/utils/api'
import { useMediaQuery } from '@vueuse/core'
import { ElMessage } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import { countActiveTasks, MEDIA_TYPE, TASK_STATUS } from '@/utils/aiCreation/aiCreationModels'
import {
  getVisibleQuickImageTemplates,
  normalizeAiImageConfig,
  normalizeGemBalance,
  normalizeQuickImageTemplates,
  normalizeAiWriterText,
  resolveGoCreateState,
  validateAiImageForm
} from '@/utils/aiCreation/aiImageWorkspaceModels'
import { useProvidedAiGenerationTasks } from '@/utils/aiCreation/useAiGenerationTasks'
import AiPromptEditor from './components/AiPromptEditor.vue'
import AiReferenceUploader from './components/AiReferenceUploader.vue'
import GenerationGallery from './components/GenerationGallery.vue'
import GenerationPreview from './components/GenerationPreview.vue'
import MediaPreviewButton from './components/MediaPreviewButton.vue'

/**
 * AI Image 自定义生图工作区。
 *
 * 组件职责：
 * - 加载并缓存生图配置、快速范本、画质价格和推荐图片。
 * - 维护参考图、性别、提示词、风格和分辨率表单。
 * - 校验参数后创建任务，并把轮询、重试和任务持久化交给共享任务管理器。
 * - 统一处理结果选择、全屏预览、提示词复用以及 Create Center 图片回填。
 *
 * 边界：本组件不直接轮询 taskId；GenerationGallery 展示任务，GenerationPreview 管理媒体预览。
 */
// ---------- 页面依赖与共享任务作用域 ----------
const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const aiStore = useAiCreationStore()
const draftStore = useCreateCharacterDraftStore()
const mainStore = useMainStore()
const setStore = settingStore()
const { user } = storeToRefs(mainStore)
const taskManager = useProvidedAiGenerationTasks()
const usesIndependentPaneScrolling = useMediaQuery('(min-width: 960px)')
const paneScrollbarOptions = computed(() => ({
  minScrollbarLength: 40,
  suppressScrollX: true,
  wheelPropagation: !usesIndependentPaneScrolling.value,
  // 移动端（<960px）两个面板的高度=内容高度，滚动由页面(document)负责。
  // 这时必须去掉 perfect-scrollbar 的 touch 处理器：它会绑定 touchstart/touchmove，
  // 并在纵向手势里 preventDefault 把手势吃掉（它的「已到极值」判断用
  // scrollHeight 与 Math.floor(rect.height) 比较，差 1px 就不成立），
  // 表现为「手机端页面无法向下滑动」。桌面端面板有固定高度、面板内部滚动，保持默认。
  ...(usesIndependentPaneScrolling.value
    ? {}
    : { handlers: ['click-rail', 'drag-thumb', 'keyboard', 'wheel'] })
}))

if (!taskManager) {
  throw new Error('AI Image workspace requires the provided generation task manager.')
}

const GENDER_NUMBERS = Object.freeze({ female: 0, male: 1, other: 2 })
const QUICK_TEMPLATE_GENDERS = Object.freeze({ female: 0, male: 1, other: 0 })
const hasTemplatePrompt = template => Boolean(String(template?.prompt || '').trim())
const draftToken = computed(() => String(route.query.draftToken || ''))
const isCreateCenterFlow = computed(() => resolveGoCreateState({
  source: route.query.source,
  draftToken: draftToken.value,
  activeDraftToken: draftStore.token,
  selectedResultUrl: ''
}).visible)

// ---------- 配置、任务与表单状态 ----------
const config = computed(() => aiStore.imageConfig)
const configState = computed(() => aiStore.configState.image)
const imageTasks = computed(() =>
  aiStore.tasks.filter(task => task.mediaType === MEDIA_TYPE.IMAGE)
)
const selectedTaskId = computed(() => aiStore.selectedTaskId)
const selectedTask = computed(() =>
  imageTasks.value.find(task => task.clientId === selectedTaskId.value) || null
)
const allRecommendedPhotos = computed(() => config.value?.recommendedPhotos || [])
// 普通生图只展示可复用 Prompt 的范本；Create Center 还可直接选择无 Prompt 图片。
const recommendedPhotos = computed(() => isCreateCenterFlow.value
  ? allRecommendedPhotos.value
  : allRecommendedPhotos.value.filter(hasTemplatePrompt)
)
const referenceImages = computed({
  get: () => aiStore.referenceUploads.image,
  set: urls => aiStore.setReferenceUploads(MEDIA_TYPE.IMAGE, urls)
})
const gender = ref('female')
const prompt = ref('')
const selectedStyleId = ref('')
const resolution = ref('')
const selectedTemplateId = ref('')
const quickTemplates = computed(() => aiStore.quickImageTemplates)
const quickTemplatesExpanded = ref(false)
const selectedQuickTemplateResultId = ref('')
const selectedRecommendedId = ref('')
const aiWriterLoading = ref(false)
const isUploading = ref(false)
const generationGallery = ref(null)
const generationAnnouncement = ref('')
const promptEditor = ref(null)
const previewTask = ref(null)

// ---------- 可展示选项与当前选择 ----------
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
    (template.gender === null || template.gender === targetGender) &&
    (isCreateCenterFlow.value || hasTemplatePrompt(template))
  )
})

const visibleQuickTemplates = computed(() =>
  getVisibleQuickImageTemplates(filteredQuickTemplates.value, quickTemplatesExpanded.value)
)

const selectedQuickTemplateResult = computed(() =>
  quickTemplates.value.find(template => template.id === selectedQuickTemplateResultId.value) || null
)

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
  return selectedRecommended.value?.url ||
    (isCreateCenterFlow.value ? selectedQuickTemplateResult.value?.cover : '') || ''
})

// 顶层生成配置的 gems 是单次消耗；账户余额以当前用户资料为准。
const accountGemBalance = computed(() => normalizeGemBalance(user.value?.gems))
const userId = computed(() => user.value?.user_id || '')
const configCacheKey = computed(() =>
  `${String(userId.value || 'guest')}::${String(route.params.lang || 'en')}`
)
const goCreateState = computed(() => resolveGoCreateState({
  source: route.query.source,
  draftToken: draftToken.value,
  activeDraftToken: draftStore.token,
  selectedResultUrl: selectedResultUrl.value
}))

// 用服务端默认值填表单。这里对性别/提示词/风格/分辨率是**无条件覆盖**，
// 所以只能由下面的 initializeSelectionsOnce 调用，不要直接调。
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

// 表单初始化每个 cacheKey 只做一次。同一个 cacheKey 下后续的配置加载
// （生成后的额度刷新、点「重试」、缓存命中）只更新额度，不能再碰表单 ——
// 生成后那次 loadConfig({ force: true }) 原来会走到 initializeSelections，
// 把用户选的范本文案换成服务端的「性别默认提示词」：表现为点一次生成，
// 图片描述就变成一段和所选范本无关的文案（而且随界面语言本地化，看着像"变中文了"）。
let initializedCacheKey = ''
const initializeSelectionsOnce = (normalizedConfig, cacheKey) => {
  if (initializedCacheKey === cacheKey) return
  initializedCacheKey = cacheKey
  initializeSelections(normalizedConfig)
}

// 配置和快速范本按用户+语言复用；版本号阻止切换作用域后的旧请求回写。
let configRequestVersion = 0
let quickTemplatesRequestVersion = 0

// ---------- 配置与快速范本加载 ----------
/**
 * 加载生图风格、分辨率、额度与推荐图；同一用户和语言优先复用 Store 缓存。
 */
const loadConfig = async(options = {}) => {
  const force = options?.force === true
  const cacheKey = configCacheKey.value
  const hasCachedConfig =
    aiStore.configCacheKeys.image === cacheKey &&
    ['success', 'empty'].includes(configState.value)
  if (hasCachedConfig && !force) {
    if (configState.value === 'success') initializeSelectionsOnce(config.value, cacheKey)
    return
  }

  const owner = ++configRequestVersion
  if (!hasCachedConfig) aiStore.setConfig(MEDIA_TYPE.IMAGE, 'loading', null, cacheKey)
  try {
    const response = await getAiImageCreationConfig({
      type: 'oc_image',
      character: '',
      userId: user.value?.user_id || '',
      language: route.params.lang || 'en'
    })
    // 用户或语言已切换时丢弃旧响应，避免污染新的工作区作用域。
    if (owner !== configRequestVersion || cacheKey !== configCacheKey.value) return
    const normalizedConfig = normalizeAiImageConfig(response)
    const state = normalizedConfig.styles.length && normalizedConfig.resolutions.length
      ? 'success'
      : 'empty'
    aiStore.setConfig(MEDIA_TYPE.IMAGE, state, normalizedConfig, cacheKey)
    if (state === 'success') initializeSelectionsOnce(normalizedConfig, cacheKey)
  } catch {
    if (owner !== configRequestVersion || cacheKey !== configCacheKey.value) return
    if (!hasCachedConfig) aiStore.setConfig(MEDIA_TYPE.IMAGE, 'error', null, cacheKey)
  }
}

/**
 * 快速范本使用独立接口和缓存状态，失败不会覆盖已经可用的生图配置。
 */
const loadQuickTemplates = async(options = {}) => {
  const force = options?.force === true
  const cacheKey = configCacheKey.value
  const hasCachedTemplates =
    aiStore.quickImageTemplatesCacheKey === cacheKey &&
    ['success', 'empty'].includes(aiStore.quickImageTemplatesState)
  if (hasCachedTemplates && !force) return

  const owner = ++quickTemplatesRequestVersion
  if (!hasCachedTemplates) aiStore.setQuickImageTemplates('loading', [], cacheKey)
  try {
    const response = await quickGenerateImageTemplates(user.value?.user_id || '')
    // 快速切换作用域时只允许最新请求更新共享模板缓存。
    if (owner !== quickTemplatesRequestVersion || cacheKey !== configCacheKey.value) return
    const templates = normalizeQuickImageTemplates(response)
    aiStore.setQuickImageTemplates(templates.length ? 'success' : 'empty', templates, cacheKey)
    quickTemplatesExpanded.value = false
  } catch {
    if (owner !== quickTemplatesRequestVersion || cacheKey !== configCacheKey.value) return
    if (!hasCachedTemplates) {
      aiStore.setQuickImageTemplates('error', [], cacheKey)
      quickTemplatesExpanded.value = false
    }
  }
}

// ---------- 范本选择、预览与 AI Writer ----------
// Create Center 可直接选择无 Prompt 范本封面；有 Prompt 范本仍用于回填生图表单。
const selectQuickTemplate = template => {
  if (isCreateCenterFlow.value && !hasTemplatePrompt(template)) {
    selectedTemplateId.value = ''
    selectedQuickTemplateResultId.value = template.id
    selectedRecommendedId.value = ''
    taskManager.selectTask('')
    return
  }
  selectedQuickTemplateResultId.value = ''
  selectedTemplateId.value = template.id
  prompt.value = template.prompt.slice(0, 1500)
}

// 点「清除」时一并解除范本选中：提示词已经清空，卡片上不该再留着选中边框，
// 生成请求里的 promptInputIds 也要跟着清掉，否则会带着一个已经用不上的范本 ID。
// 只动 selectedTemplateId —— selectedQuickTemplateResultId 表示的是「选中的结果图」
// （Create Center 那条链路），和提示词无关；而且那种情况下没有提示词、
// 「清除」按钮本身是禁用的，走不到这里。
const clearQuickTemplate = () => {
  selectedTemplateId.value = ''
}

// 范本预览统一转换为 GenerationPreview 接受的完成任务结构。
const previewQuickTemplate = template => {
  // 后端提供视频时播放真实视频；缺少视频字段时仅预览静态封面。
  const videoUrl = template.videoUrl || ''
  previewTask.value = {
    clientId: `quick-template-${template.id}`,
    mediaType: videoUrl ? MEDIA_TYPE.VIDEO : MEDIA_TYPE.IMAGE,
    status: TASK_STATUS.COMPLETED,
    resultUrl: videoUrl || template.cover,
    posterUrl: template.cover,
    prompt: template.prompt || ''
  }
}

// AI Writer 失败时恢复用户原文，避免错误请求清空正在编辑的 Prompt。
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
    if (!generatedPrompt) throw new Error(t('aiCreation.aiWriterEmpty'))
    prompt.value = generatedPrompt.slice(0, 1500)
  } catch (error) {
    prompt.value = originalPrompt
    const isTimeout = error?.code === 'ECONNABORTED' && error?.message?.includes('timeout')
    ElMessage.error(isTimeout ? t('aiCreation.aiWriterTimeout') : (error?.message || t('aiCreation.configError')))
  } finally {
    aiWriterLoading.value = false
  }
}

// 模型层返回业务错误 key，页面层负责映射为当前语言的提示文案。
const showValidationError = errorKey => {
  const translationKey = errorKey === 'genderRequired'
    ? 'aiCreation.gender'
    : `aiCreation.${errorKey}`
  ElMessage.warning(t(translationKey))
}

/**
 * 生图入口：登录校验(现在不用校验) -> 表单校验 -> 创建任务 -> 选中新任务 -> 滚动到任务卡。
 * taskManager.startGeneration 内部负责 taskId 轮询，当前方法只编排页面交互。
 */
const generateImage = async() => {
  // if (!user.value?.email) {
  //   setStore.showLogin = true
  //   ElMessage.warning(t('store.userNotLoggedIn'))
  //   return
  // }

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

  // 仅额度可能变化时后台刷新配置，保留现有表单，避免再次闪现 Loading。
  void loadConfig({ force: true })
  selectedQuickTemplateResultId.value = ''
  selectedRecommendedId.value = ''
  taskManager.selectTask(clientId)
  generationAnnouncement.value = t('aiCreation.processing')
  await nextTick()
  await generationGallery.value?.scrollToTask(clientId)
}

// ---------- 生成结果、推荐图与提示词复用 ----------
// 生成任务与推荐图片互斥选中，确保 Go Create 只解析一个结果来源。
const selectTask = clientId => {
  selectedQuickTemplateResultId.value = ''
  selectedRecommendedId.value = ''
  taskManager.selectTask(clientId)
}

// 普通创作直接复用推荐提示词；Create Center 只选图，保持原有草稿回填语义。
const selectRecommendedPhoto = photo => {
  selectedQuickTemplateResultId.value = ''
  selectedRecommendedId.value = photo.id
  taskManager.selectTask('')
  if (!isCreateCenterFlow.value) reusePreviewPrompt(photo.prompt)
}

// 推荐图片也适配成完成任务结构，从而复用同一全屏预览组件。
const previewRecommendedPhoto = photo => {
  previewTask.value = {
    clientId: `recommended-${photo.id}`,
    mediaType: MEDIA_TYPE.IMAGE,
    status: TASK_STATUS.COMPLETED,
    resultUrl: photo.url,
    posterUrl: photo.url,
    prompt: photo.prompt || ''
  }
}

// 提示词复用完成后等待 DOM 更新，再将编辑器平滑带回可视区域。
const focusPromptEditor = async() => {
  await nextTick()
  window.requestAnimationFrame(() => promptEditor.value?.focus())
}

// 从当前全屏预览复用提示词，并解除旧范本选择，避免请求仍携带旧模板 ID。
const reusePreviewPrompt = value => {
  const nextPrompt = typeof value === 'string' ? value.trim().slice(0, 1500) : ''
  if (!nextPrompt) return
  prompt.value = nextPrompt
  selectedTemplateId.value = ''
  previewTask.value = null
  void focusPromptEditor()
}

// History 跨路由写入的 Prompt 在工作区挂载后消费一次。
const consumeQueuedPromptReuse = () => {
  const queuedPrompt = aiStore.consumePromptReuse(MEDIA_TYPE.IMAGE)
  if (queuedPrompt) reusePreviewPrompt(queuedPrompt)
}

/**
 * Create Center 流程只写回当前草稿令牌对应的图片，然后 back 恢复原表单。
 */
const useGeneratedImage = () => {
  if (!goCreateState.value.enabled) return
  draftStore.setSelectedGeneration(userId.value, draftToken.value, {
    url: selectedResultUrl.value,
    taskId: selectedTask.value?.taskId || ''
  })
  draftStore.markReturning(userId.value, draftToken.value)
  router.back()
}

// ---------- 用户/语言作用域、表单联动与初始化 ----------
// 用户变化时切换 Create Center 草稿作用域，禁止读取上一账号草稿。
watch(
  () => userId.value,
  value => draftStore.hydrateForUser(value),
  { immediate: true }
)

// 用户或语言变化时重新解析对应缓存；旧异步响应由请求版本号拦截。
watch(
  configCacheKey,
  () => { void Promise.all([loadConfig(), loadQuickTemplates()]) }
)

// 性别变化只替换仍处于默认值的 Prompt，用户手写内容不会被覆盖。
watch(gender, (nextGender, previousGender) => {
  quickTemplatesExpanded.value = false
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
  if (!filteredQuickTemplates.value.some(template => template.id === selectedQuickTemplateResultId.value)) {
    selectedQuickTemplateResultId.value = ''
  }
})

// 页面首次进入并行加载配置和范本，完成后再消费 History 的 Prompt。
onMounted(async() => {
  await Promise.all([loadConfig(), loadQuickTemplates()])
  consumeQueuedPromptReuse()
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
  overflow: hidden;
}

.controls-scroll-content {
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

    // 悬浮时文字变金色（页面强调色）。
    // 必须写在 .selected 之前：两条选择器优先级相同，靠源码顺序决定胜负 ——
    // 这样「已选中 + 悬浮」保持选中态自己的颜色，不会被悬浮色盖掉。
    &:hover {
      color: #f4c680;
    }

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

.resolution-grid {
  gap: 12px;

  .resolution-option {
    position: relative;
    min-width: 0;
    overflow: visible;
  }
}

.resolution-label {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.resolution-gem-cost {
  position: absolute;
  top: -9px;
  right: -7px;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  min-height: 20px;
  border: 1px solid #3d2d47;
  border-radius: 999px;
  padding: 2px 6px;
  background: #0b0b0e;
  color: #d995e7;
  font-size: 11px;
  font-weight: 800;
  line-height: 1;
  pointer-events: none;

  img {
    width: 14px;
    height: 14px;
    object-fit: contain;
  }
}

.template-list {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;

  .template-card {
    position: relative;
    min-width: 0;
    aspect-ratio: 3 / 4;
    overflow: hidden;
    border: 2px solid #34343d;
    border-radius: 10px;
    background: #1a1a20;

    &.selected {
      border-color: #f4c680;
    }

    // 范本自带的钻石消耗：预览按钮占着右上角，角标排在它下面
    .template-gem-cost {
      position: absolute;
      top: 42px;
      right: 6px;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 1px 6px;
      border-radius: 999px;
      background: rgba(20, 16, 28, 0.72);
      color: #f4c680;
      font-size: 11px;
      font-weight: 700;
      line-height: 1.5;
      pointer-events: none;
      backdrop-filter: blur(4px);

      img {
        width: 12px;
        height: 12px;
        object-fit: contain;
      }
    }
  }

  .template-select-button {
    width: 100%;
    height: 100%;
    display: block;
    border: 0;
    padding: 0;
    background: transparent;

    &:focus-visible {
      outline: 2px solid #f4c680;
      outline-offset: -2px;
    }
  }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.template-toggle {
  min-height: 44px;
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 10px auto 0;
  border: 0;
  padding: 8px 16px;
  background: transparent;
  color: #f4c680;
  font: inherit;
  font-weight: 700;

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: 2px;
  }
}

.template-toggle-icon {
  width: 16px;
  height: 16px;
  transition: transform 0.3s ease;

  &.expanded {
    transform: rotate(180deg);
  }
}

.creation-actions {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  margin-top: 24px;

  &.has-go-create {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.generate-button,
.go-create-button {
  min-height: 48px;
  border-radius: 12px;
  padding: 10px 18px;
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
  border: 0;
  width: 100%;
  background: linear-gradient(135deg, #f4c680, #d99f4e);
  color: #17130d;
}

.go-create-button {
  border: 1px solid #f4c680;
  background: #0b0b0e;
  color: #f4c680;

  &:not(:disabled) {
    border-color: transparent;
    background: linear-gradient(135deg, #f4c680, #d99f4e);
    color: #17130d;
  }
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

  .recommended-card {
    position: relative;
    overflow: hidden;
    border: 2px solid transparent;
    border-radius: 12px;
    background: #1a1a20;

    &.selected {
      border-color: #f4c680;
    }
  }

  .recommended-select-button {
    width: 100%;
    display: block;
    border: 0;
    padding: 0;
    background: transparent;

    &:focus-visible {
      outline: 2px solid #f4c680;
      outline-offset: -2px;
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

// 移动 / 平板单列布局（<960px）：面板高度=内容高度、由页面(document)滚动。
// perfect-scrollbar 会给容器强制 overflow: hidden（.ps 的 !important 规则），
// 这一层在部分 iOS 上会把纵向滑动手势挡在面板里，页面就滚不动了；
// 这里放开裁剪，让手势交给页面。（桌面端仍由面板内部滚动，不受影响。）
@media (max-width: 959px) {
  .ai-pane-scroll {
    overflow: visible !important;
  }
}

@media (min-width: 960px) {
  .ai-image-workspace {
    height: calc(100dvh - 143px);
    min-height: 0;
    overflow: hidden;
    box-sizing: border-box;
  }

  .workspace-columns {
    height: 100%;
  }

  .controls-pane,
  .results-pane {
    height: 100%;
    min-height: 0;
  }

  .controls-pane {
    align-self: stretch;
  }

  .controls-scroll {
    height: 100%;
  }

  .results-pane {
    display: flex;
    flex-direction: column;
  }

  .results-scroll {
    min-height: 0;
    flex: 1;
  }
}

@media (min-width: 960px) and (max-width: 1199px) {
  .ai-image-workspace {
    padding: 20px;
  }

  .workspace-columns {
    grid-template-columns: minmax(320px, 42%) minmax(0, 1fr);
    gap: 16px;
  }

  .controls-scroll-content {
    padding: 20px;
  }
}

@media (min-width: 768px) and (max-width: 959px) {
  .ai-image-workspace {
    padding: 20px;
  }

  .workspace-columns {
    max-width: 880px;
    grid-template-columns: minmax(0, 1fr);
  }

  .results-pane {
    min-height: 480px;
  }

  .empty-results {
    min-height: 320px;
  }
}

@media (max-width: 767px) {
  .ai-image-workspace {
    min-height: calc(100dvh - 173px);
    padding: 14px;
  }

  .workspace-columns {
    grid-template-columns: 1fr;
  }

  .controls-scroll-content {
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

  .resolution-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

	// 视口高度较小时，优先压缩控件面板空间，避免遮挡右侧的生成进度和动画
	@media (max-height: 750px) {
	  .controls-scroll-content {
	    padding: 14px;
	  }

	  .form-section {
	    margin: 12px 0 0;
	  }

	  .pane-heading {
	    h1 { font-size: 20px; }
	  }

	  .creation-actions {
	    margin-top: 14px;
	  }
	}

// 面板限高只在桌面端有意义（桌面上面板内部滚动，限高把结果区让出来）；
// 移动 / 平板上面板没有内部滚动，限高 + 父级 overflow: hidden 会把表单下半部分
// 裁掉、而且滚不到，所以这条规则只在 >=960px 生效。
@media (min-width: 960px) and (max-height: 600px) {
  .controls-pane {
    max-height: 55dvh;
  }
}
</style>

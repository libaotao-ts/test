<template>
  <section class="ai-video-workspace" data-testid="ai-video-workspace">
    <div class="workspace-columns">
      <!-- 左侧控制区：双参考图、视频范本、增强开关、提示词和生成按钮。 -->
      <form class="controls-pane" @submit.prevent="generateVideo">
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
                <h1>{{ t('aiCreation.video') }}</h1>
              </div>
              <dl v-if="config" class="quota-list" :aria-label="t('aiCreation.generationQuota')">
                <div><dt>{{ t('aiCreation.free') }}</dt><dd>{{ config.quota.freeCount }}</dd></div>
                <div><dt>{{ t('aiCreation.remaining') }}</dt><dd>{{ config.quota.remainsCount }}</dd></div>
                <div><dt>{{ t('aiCreation.gems') }}</dt><dd>{{ accountGemBalance }}</dd></div>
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
              <!-- Reference Images：支持单图或双图，生成前至少需要一张远程 URL。 -->
              <fieldset class="form-section">
                <legend>{{ t('aiCreation.referenceImage') }}</legend>
                <AiReferenceUploader
                  v-model="referenceUrls"
                  :max="2"
                  required
                  @uploading-change="isUploading = $event"
                />
              </fieldset>

              <!-- Quick Templates：选择负责回填 Prompt，预览按钮不改变当前选择。 -->
              <fieldset class="form-section">
                <legend>{{ t('aiCreation.quickTemplates') }}</legend>
                <div class="template-list">
                  <div
                    v-for="template in visibleVideoTemplates"
                    :key="template.id"
                    class="template-card"
                    :class="{ selected: selectedTemplateId === template.id }"
                  >
                    <button
                      class="template-select-button"
                      type="button"
                      :aria-pressed="selectedTemplateId === template.id"
                      :aria-label="template.prompt"
                      @click="selectTemplate(template)"
                    >
                      <img :src="template.cover" alt="" />
                    </button>
                    <MediaPreviewButton @preview="previewTemplate(template)" />
                  </div>
                </div>
                <button
                  v-if="filteredVideoTemplates.length > 8"
                  class="template-toggle"
                  type="button"
                  :aria-expanded="videoTemplatesExpanded"
                  @click="videoTemplatesExpanded = !videoTemplatesExpanded"
                >
                  <span>{{ t(videoTemplatesExpanded ? 'aiCreation.collapse' : 'aiCreation.expand') }}</span>
                  <svg
                    class="template-toggle-icon"
                    :class="{ expanded: videoTemplatesExpanded }"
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

              <!-- Make it hotter：作为独立布尔参数进入视频请求。 -->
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

              <!-- Video Description / AI Writer -->
              <div class="form-section">
                <label class="section-label" for="ai-video-prompt">{{ t('aiCreation.videoDescription') }}</label>
                <AiPromptEditor
                  ref="promptEditor"
                  v-model="prompt"
                  :ai-writer-loading="aiWriterLoading"
                  :maxlength="1500"
                  input-id="ai-video-prompt"
                  @ai-writer="writePrompt"
                  @clear="clearTemplate"
                />
              </div>

              <!-- Footer Generate：上传或提交期间锁定，防止重复创建任务。 -->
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
          </div>
        </PerfectScrollbar>
      </form>

      <!-- 右侧结果区：当前选中视频的普通播放器 + 全部生成任务卡。 -->
      <aside class="results-pane" :aria-label="t('aiCreation.videoResults')">
        <header class="results-heading">
          <div>
            <p class="eyebrow">{{ t('aiCreation.preview') }}</p>
            <h2>{{ t('aiCreation.video') }}</h2>
          </div>
        </header>

        <!-- Selected Video Preview：固定在结果区顶部，不参与下方缩略图区的滚动。 -->
        <section
          v-if="selectedCompletedVideo"
          class="video-preview"
          :aria-label="t('aiCreation.selectedVideoPreview')"
        >
          <div class="video-preview-stage">
            <video
              ref="previewVideo"
              :src="selectedCompletedVideo.resultUrl"
              :class="{ 'is-ready': isPreviewVideoReady }"
              controls
              playsinline
              preload="metadata"
              @loadedmetadata="handlePreviewLoadedMetadata"
              @loadeddata="recheckPreviewReveal"
              @canplay="recheckPreviewReveal"
              @seeked="recheckPreviewReveal"
              @playing="recheckPreviewReveal"
              @play="pausePreviousVideo"
              @error="handlePreviewError"
            ></video>
            <div
              class="video-preview-cover"
              :class="{ 'is-hidden': isPreviewVideoReady }"
              aria-hidden="true"
            ></div>
          </div>
          <div v-if="previewMediaError" class="media-error" role="alert">
            <p>{{ t('aiCreation.configError') }}</p>
            <button type="button" @click="reloadSelectedVideo">{{ t('aiCreation.retry') }}</button>
          </div>
        </section>

        <!-- 只有这一块滚动：缩略图（任务卡）区域占满播放器下方的剩余高度。 -->
        <PerfectScrollbar
          class="results-scroll ai-pane-scroll"
          :options="paneScrollbarOptions"
          watch-options
        >
          <!-- Processing / Completed Tasks：卡片本身只负责状态、选中和全屏入口。 -->
          <GenerationGallery
            v-if="videoTasks.length"
            ref="generationGallery"
            :tasks="videoTasks"
            :selected-task-id="selectedTaskId"
            @retry="taskManager.retryGeneration"
            @resume-polling="taskManager.resumePolling"
            @select="selectTask"
            @preview="openPreview"
          />
          <p v-else class="empty-results">{{ t('aiCreation.emptyPreview') }}</p>
        </PerfectScrollbar>
      </aside>
    </div>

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
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { generateAiCreationText, getAiVideoCreationConfig } from '@/utils/api'
import { useMediaQuery } from '@vueuse/core'
import { ElMessage } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import { countActiveTasks, MEDIA_TYPE, TASK_STATUS } from '@/utils/aiCreation/aiCreationModels'
import { createAiCreationMediaUrlRefresher } from '@/utils/aiCreation/aiCreationMediaUrlRefresher'
import { normalizeAiWriterText, normalizeGemBalance } from '@/utils/aiCreation/aiImageWorkspaceModels'
import {
  buildAiVideoRequest,
  getVisibleVideoTemplates,
  normalizeAiVideoConfig,
  sortCompletedVideoTasks,
  validateAiVideoForm
} from '@/utils/aiCreation/aiVideoWorkspaceModels'
import { useProvidedAiGenerationTasks } from '@/utils/aiCreation/useAiGenerationTasks'
import { seekVideoCoverFrame, whenVideoFramePainted } from '@/utils/aiCreation/videoCoverFrame'
import AiPromptEditor from './components/AiPromptEditor.vue'
import AiReferenceUploader from './components/AiReferenceUploader.vue'
import GenerationGallery from './components/GenerationGallery.vue'
import GenerationPreview from './components/GenerationPreview.vue'
import MediaPreviewButton from './components/MediaPreviewButton.vue'

/**
 * AI Video 自定义生视频工作区。
 *
 * 组件职责：
 * - 加载视频配置和快速范本，维护最多两张参考图及视频生成表单。
 * - 校验并组装视频请求，把 taskId 轮询、失败重试和任务持久化交给共享任务管理器。
 * - 展示当前选中视频、任务卡和全屏预览，并保证普通播放器之间互斥播放。
 * - 接收 History/Preview 排队的提示词并重新聚焦编辑器。
 *
 * 边界：右侧普通预览由本组件管理；全屏 video 的创建、播放和销毁由 GenerationPreview 管理。
 */
// ---------- 页面依赖与共享任务作用域 ----------
const VIDEO_REQUEST = Object.freeze({ type: 'oc_video', promptInputType: 'video_custom' })
const route = useRoute()
const { t } = useI18n()
const aiStore = useAiCreationStore()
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
  throw new Error('AI Video workspace requires the provided generation task manager.')
}

// ---------- 配置、任务与表单状态 ----------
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

// 选中视频的媒体身份：换视频、以及签名地址续期（同一条任务换了 URL）都算一次切换。
const selectedVideoIdentity = computed(() => {
  const task = selectedCompletedVideo.value
  return task ? `${task.clientId}::${task.resultUrl || ''}` : ''
})

const isPreviewVideoReady = ref(false)
let previewRevealToken = 0
// 记录当前播放器 DOM 里这段画面属于哪条任务：播放器元素被复用，
// getAttribute('src') 在 DOM 更新前仍是旧地址，无法据此判断「有没有真的换片」。
let previewVideoClientId = ''

// 作废上一次「等首帧」的登记：换片、重载、卸载都要调用，避免旧登记揭错幕。
const cancelPreviewReveal = () => {
  previewRevealToken += 1
}

// 登记「等首帧呈现」。只有「登记时那一条影片」的帧才算数：
// 用 selectedVideoIdentity（clientId + 地址）而不是只比地址，同一地址的两条任务、
// 以及签名地址续期，都能被区分开。
const armPreviewReveal = () => {
  const video = previewVideo.value
  if (!video) return
  const identity = selectedVideoIdentity.value
  const expectedSrc = selectedCompletedVideo.value?.resultUrl || ''
  if (!expectedSrc) return
  previewVideoClientId = selectedCompletedVideo.value?.clientId || ''

  cancelPreviewReveal()
  const token = previewRevealToken
  const isCurrent = () =>
    token === previewRevealToken &&
    identity === selectedVideoIdentity.value &&
    video.getAttribute('src') === expectedSrc

  void whenVideoFramePainted(video, { isCurrent }).then(canReveal => {
    if (!canReveal || token !== previewRevealToken) return
    isPreviewVideoReady.value = true
  })
}

// 媒体事件只用来「尽快重新检查一次」：数据就绪不等于帧已呈现，
// 提前揭幕就是白闪的来源，真正的判定交给 whenVideoFramePainted。
const recheckPreviewReveal = () => {
  if (isPreviewVideoReady.value) return
  armPreviewReveal()
}

// 元数据就绪先把首帧归位，再重新登记「等首帧呈现」：
const handlePreviewLoadedMetadata = event => {
  seekVideoCoverFrame(event?.currentTarget)
  recheckPreviewReveal()
}

// 媒体加载失败：停掉「等首帧」，避免兜底放行后反而露出空白视频层。
const handlePreviewError = () => {
  previewMediaError.value = true
  cancelPreviewReveal()
}

// 浏览器可能拒绝带声音的自动播放，这里退回静音播放，用户仍可用控件取消静音。
const playSelectedVideo = async() => {
  const video = previewVideo.value
  if (!video) return
  try {
    await video.play()
  } catch {
    video.muted = true
    try {
      await video.play()
    } catch {
      // 仍被拒绝时保留首帧，用户可以手动点播放
    }
  }
}

watch(selectedVideoIdentity, async() => {
  // 播放器始终复用同一个元素：src 真的换了才需要重新等画面。
  // 两种情况都算「没有真的换片」，保持可见，否则播放器会一直停在遮罩下：
  // 1. 两条任务记录指向同一个地址（src 字符串相等，浏览器也不会再出帧）；
  // 2. 同一条任务续期签名地址（clientId 不变，只有 URL 换了签名）——
  //    此时 DOM 的 src 还没更新，用旧 src 和新地址比较必然不等，
  //    会误走「等新首帧」分支，而那条路径等不到帧，只能 20s 超时兜底。
  const task = selectedCompletedVideo.value
  const currentClientId = task?.clientId || ''
  const expectedSrc = task?.resultUrl || ''
  const video = previewVideo.value
  const srcUnchanged = Boolean(video) && Boolean(expectedSrc) && (
    (currentClientId !== '' && currentClientId === previewVideoClientId) ||
    video.getAttribute('src') === expectedSrc
  )
  isPreviewVideoReady.value = srcUnchanged
  if (srcUnchanged) {
    cancelPreviewReveal()
  } else {
    // 先等 DOM 换上新的 src 再登记，确保等的是新影片的首帧。
    await nextTick()
    armPreviewReveal()
  }
  previewVideoClientId = currentClientId
  void playSelectedVideo()
})

// 已完成任务的封面和视频地址都是带 exp 的签名 URL（约 1 小时），任务完成后轮询就停了，
// 地址不会自己更新；这里按 taskId 向服务端续期，避免封面过期后变黑 / 消失。
const mediaUrlRefresher = createAiCreationMediaUrlRefresher({
  patchTask: (clientId, patch) => aiStore.patchTask(clientId, patch)
})
const refreshStaleVideoMediaUrls = () => mediaUrlRefresher.refreshStaleMediaUrls(videoTasks.value)
// 视频配置的 gems 是单次消耗；账户余额以当前用户资料为准。
const accountGemBalance = computed(() => normalizeGemBalance(user.value?.gems))
const configCacheKey = computed(() =>
  `${String(user.value?.user_id || 'guest')}::${String(route.params.lang || 'en')}`
)
const generateButtonLabel = computed(() => {
  if (!config.value) return t('aiCreation.generateVideo')
  const { remainsCount, gemsCost } = config.value.quota
  if (remainsCount > 0) {
    return `${t('aiCreation.generateVideo')} (${t('aiCreation.freeRemaining', { count: remainsCount })})`
  }
  return gemsCost > 0
    ? `${t('aiCreation.generateVideo')} (${t('aiCreation.gemsCost', { count: gemsCost })})`
    : t('aiCreation.generateVideo')
})

const referenceUrls = computed({
  get: () => aiStore.referenceUploads.video,
  set: urls => aiStore.setReferenceUploads(MEDIA_TYPE.VIDEO, urls)
})
const prompt = ref('')
const selectedTemplateId = ref('')
const videoTemplatesExpanded = ref(false)
const makeItHotter = ref(false)
const isUploading = ref(false)
const isSubmitting = ref(false)
const aiWriterLoading = ref(false)
const generationAnnouncement = ref('')
const generationGallery = ref(null)
const previewVideo = ref(null)
const previewMediaError = ref(false)
const promptEditor = ref(null)
const previewTask = ref(null)
// Web 接口未提供单图/双图模板标记，参考图数量变化时保持完整模板列表。
const filteredVideoTemplates = computed(() => config.value?.templates || [])
const visibleVideoTemplates = computed(() =>
  getVisibleVideoTemplates(filteredVideoTemplates.value, videoTemplatesExpanded.value)
)
// 仅跟踪右侧普通预览的 video；全屏预览使用独立元素，并由 GenerationPreview 清理自身生命周期。
let activeVideoElement = null

// ---------- 范本选择与预览 ----------
const selectTemplate = template => {
  selectedTemplateId.value = template.id
  prompt.value = template.prompt.slice(0, 1500)
}

// 点「清除」时一并解除范本选中：提示词已清空，卡片不该再留着选中边框，
// 生成请求里的 templateId 也要跟着清掉。原因同 AiImageWorkspace 的 clearQuickTemplate。
const clearTemplate = () => {
  selectedTemplateId.value = ''
}

const previewTemplate = template => {
  // Web 范本当前可能只有 cover；有真实 video URL 才按视频打开预览。
  const videoUrl = template.videoUrl || ''
  openPreview({
    clientId: `video-template-${template.id}`,
    mediaType: videoUrl ? MEDIA_TYPE.VIDEO : MEDIA_TYPE.IMAGE,
    status: TASK_STATUS.COMPLETED,
    resultUrl: videoUrl || template.cover,
    posterUrl: template.cover,
    prompt: template.prompt || ''
  })
}

const applyDefaultTemplateSelection = () => {
  const templates = filteredVideoTemplates.value
  if (!templates.length || templates.some(template => template.id === selectedTemplateId.value)) {
    return
  }
  const [firstTemplate] = templates
  selectedTemplateId.value = firstTemplate.id
  if (!prompt.value.trim()) prompt.value = firstTemplate.prompt.slice(0, 1500)
}

// 配置按用户+语言复用；版本号防止旧作用域请求覆盖当前页面。
let configRequestVersion = 0

// ---------- 配置加载与 AI Writer ----------
/**
 * 加载视频额度和范本；同一用户与语言复用缓存，后台额度刷新不阻塞当前表单。
 */
const loadConfig = async(options = {}) => {
  const force = options?.force === true
  const cacheKey = configCacheKey.value
  const hasCachedConfig =
    aiStore.configCacheKeys.video === cacheKey &&
    ['success', 'empty'].includes(configState.value)
  if (hasCachedConfig && !force) {
    if (configState.value === 'success') applyDefaultTemplateSelection()
    return
  }

  const owner = ++configRequestVersion
  videoTemplatesExpanded.value = false
  if (!hasCachedConfig) aiStore.setConfig(MEDIA_TYPE.VIDEO, 'loading', null, cacheKey)
  try {
    const response = await getAiVideoCreationConfig({
      userId: user.value?.user_id || '',
      character: ''
    })
    // 用户或语言切换后忽略旧响应，避免模板和额度跨作用域串用。
    if (owner !== configRequestVersion || cacheKey !== configCacheKey.value) return
    const normalizedConfig = normalizeAiVideoConfig(response)
    const state = normalizedConfig.templates.length ? 'success' : 'empty'
    aiStore.setConfig(MEDIA_TYPE.VIDEO, state, normalizedConfig, cacheKey)
    if (state === 'success') applyDefaultTemplateSelection()
  } catch {
    if (owner !== configRequestVersion || cacheKey !== configCacheKey.value) return
    if (!hasCachedConfig) aiStore.setConfig(MEDIA_TYPE.VIDEO, 'error', null, cacheKey)
  }
}

// AI Writer 失败时恢复请求前 Prompt，不让接口错误破坏用户输入。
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

// 登录态统一按全局用户状态优先，用 localStorage 作为兜底，避免仅依赖本地持久化字段
// 造成残留 userId 被误判为已登录，同时保持与主站登录口径一致。
const hasLoggedInAccount = () => {
  if (typeof window === 'undefined') return false

  const persistedUserId = localStorage.getItem('currentUserId')
  const resolvedUserId = mainStore.user?.user_id || user.value?.user_id || persistedUserId

  return Boolean(String(resolvedUserId || '').trim())
}

const generateVideo = async() => {
  if (!hasLoggedInAccount()) {
    setStore.showLogin = true
    ElMessage.warning(t('store.userNotLoggedIn'))
    return
  }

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
    // 生成会消耗额度，后台刷新动态配额但保留当前表单，避免再次闪现 Loading。
    void loadConfig({ force: true })
    await nextTick()
    await generationGallery.value?.scrollToTask(clientId)
  } finally {
    isSubmitting.value = false
  }
}

// ---------- 结果选择与普通播放器生命周期 ----------
const selectTask = clientId => {
  // 选中结果变化会替换右侧播放器，先暂停旧元素，避免已离开当前选择的视频继续发声。
  pauseActiveVideo()
  previewMediaError.value = false
  taskManager.selectTask(clientId)
}

// 普通预览离开当前选择或页面时统一停止播放，并清空失效的 DOM 引用。
const pauseActiveVideo = () => {
  if (activeVideoElement && !activeVideoElement.paused) activeVideoElement.pause()
  activeVideoElement = null
}

// 所有全屏入口先释放普通播放器，再设置预览任务，保证独立 video 挂载前完成播放权交接。
const openPreview = task => {
  pauseActiveVideo()
  previewTask.value = task
}

// 以原生 play 事件作为真实播放起点；若普通预览元素发生替换，先暂停上一个实例。
const pausePreviousVideo = event => {
  const nextVideo = event.currentTarget
  if (activeVideoElement && activeVideoElement !== nextVideo) activeVideoElement.pause()
  activeVideoElement = nextVideo
}

// 仅重载当前普通播放器；全屏预览拥有自己的重载状态。
const reloadSelectedVideo = () => {
  previewMediaError.value = false
  isPreviewVideoReady.value = false
  cancelPreviewReveal()
  const video = previewVideo.value
  if (!video) return
  video.load()
  // load() 会重新走一遍 metadata → seek 首帧，同样要等首帧呈现再揭幕。
  armPreviewReveal()
  void nextTick(playSelectedVideo)
}

// ---------- 提示词复用 ----------
// 路由或预览回填 Prompt 后把编辑器带回可视区域。
const focusPromptEditor = async() => {
  await nextTick()
  window.requestAnimationFrame(() => promptEditor.value?.focus())
}

// 复用新 Prompt 时解除旧范本选择，避免继续携带不匹配的 promptInputIds。
const reusePreviewPrompt = value => {
  const nextPrompt = typeof value === 'string' ? value.trim().slice(0, 1500) : ''
  if (!nextPrompt) return
  prompt.value = nextPrompt
  selectedTemplateId.value = ''
  previewTask.value = null
  void focusPromptEditor()
}

// History 写入 Store 的一次性 Prompt 只在 Video 工作区消费。
const consumeQueuedPromptReuse = () => {
  const queuedPrompt = aiStore.consumePromptReuse(MEDIA_TYPE.VIDEO)
  if (queuedPrompt) reusePreviewPrompt(queuedPrompt)
}

// ---------- 配置联动、路由初始化与销毁清理 ----------
// 范本列表变化时校正默认选择，但已有用户 Prompt 不会被覆盖。
watch(filteredVideoTemplates, () => {
  videoTemplatesExpanded.value = false
  applyDefaultTemplateSelection()
})
// selectedTaskId 也可能由任务管理器异步更新，watch 作为非点击路径的播放清理兜底。
watch(selectedTaskId, () => pauseActiveVideo())
// 用户或语言变化时切换配置作用域，旧请求响应由版本号丢弃。
watch(configCacheKey, () => { void loadConfig() })

// 签名地址有效期约 1 小时，且过期地址会被持久化到本地：进入页面、页面重新可见、
// 以及页面长时间停留（定时检查）时各续一次，覆盖「刷新读到过期缓存」和「挂着页面不切走」两种情况。
const MEDIA_URL_REFRESH_INTERVAL_MS = 5 * 60 * 1000
let mediaUrlRefreshTimer = null

const handleMediaUrlVisibilityChange = () => {
  if (document.hidden) return
  void refreshStaleVideoMediaUrls()
}

// 初次加载配置后再消费 History 排队的 Prompt，随后补一次媒体地址续期。
onMounted(async() => {
  await loadConfig()
  consumeQueuedPromptReuse()
  // 首屏就可能已经选中某条影片（刷新后恢复选中）：挂载时同样要登记「等首帧呈现」，
  // 否则这条路径没人揭幕，播放器会一直停在遮罩下面。
  if (selectedCompletedVideo.value) armPreviewReveal()
  void refreshStaleVideoMediaUrls()
  document.addEventListener('visibilitychange', handleMediaUrlVisibilityChange)
  mediaUrlRefreshTimer = window.setInterval(() => {
    if (!document.hidden) void refreshStaleVideoMediaUrls()
  }, MEDIA_URL_REFRESH_INTERVAL_MS)
})

// 路由切走会直接卸载工作区，必须显式停止仍在播放的普通预览，并清掉续期监听。
onBeforeUnmount(() => {
  pauseActiveVideo()
  cancelPreviewReveal()
  document.removeEventListener('visibilitychange', handleMediaUrlVisibilityChange)
  if (mediaUrlRefreshTimer !== null) window.clearInterval(mediaUrlRefreshTimer)
  mediaUrlRefreshTimer = null
})
</script>

<style lang="scss" scoped>
// 页面双栏布局
.ai-video-workspace {
  min-height: calc(100dvh - 143px);
  padding: 24px;
  color: #fff;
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

// 标题与额度信息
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
  letter-spacing: .12em;
  text-transform: uppercase;
}

h1,
h2 {
  margin: 0;
  font-size: 23px;
}

.quota-list {
  display: flex;
  gap: 12px;
  margin: 0;
}

.quota-list div {
  text-align: right;
}

.quota-list dt {
  color: #a7a7b0;
  font-size: 10px;
  text-transform: uppercase;
}

.quota-list dd {
  margin: 2px 0 0;
  color: #e4e4e9;
  font-size: 13px;
  font-weight: 700;
}

// 表单状态与配置项
.config-message {
  margin-top: 20px;
  border: 1px solid #303039;
  border-radius: 12px;
  padding: 20px;
  color: #a7a7b0;
  text-align: center;
}

.config-message p {
  margin: 0 0 12px;
}

.config-message button,
.media-error button {
  min-height: 44px;
  border: 0;
  border-radius: 8px;
  padding: 8px 12px;
  background: #303039;
  color: #fff;
  font: inherit;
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

// 快速范本
.template-list {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.template-card {
  position: relative;
  min-width: 0;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border: 2px solid #34343d;
  border-radius: 10px;
  background: #1a1a20;
}

.template-card.selected {
  border-color: #f4c680;
}

.template-select-button {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  padding: 0;
  background: transparent;
}

.template-select-button:focus-visible {
  outline: 2px solid #f4c680;
  outline-offset: -2px;
}

.template-list img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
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
}

.template-toggle-icon {
  width: 16px;
  height: 16px;
  transition: transform .3s ease;
}

.template-toggle-icon.expanded {
  transform: rotate(180deg);
}

// 视频参数与生成按钮
.hotter-switch {
  min-width: 130px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  border: 1px solid #34343d;
  border-radius: 999px;
  padding: 7px 12px;
  background: #1a1a20;
  color: #fff;
  font: inherit;
}

.hotter-switch[aria-checked="true"] {
  border-color: #f4c680;
  background: #2d281e;
}

.hotter-switch span {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #777781;
}

.hotter-switch[aria-checked="true"] span {
  background: #f4c680;
}

.generate-button {
  width: 100%;
  min-height: 48px;
  margin-top: 24px;
  border: 0;
  border-radius: 12px;
  padding: 10px 18px;
  background: linear-gradient(135deg, #f4c680, #d99f4e);
  color: #17130d;
  font: inherit;
  font-weight: 800;
}

.generate-button:disabled {
  cursor: not-allowed;
  opacity: .55;
}

// 结果与视频预览
// 播放器固定在结果区顶部（桌面端 .results-pane 是 flex 列，见下方媒体查询），
// 滚动只作用于下方缩略图区域（.results-scroll）；与滚动区的间距由缩略图区自己的内边距提供。
.video-preview {
  padding: 20px 24px 0;
}

.video-preview-stage {
  position: relative;
}

// 揭幕前的黑底遮罩：换片到新片首帧呈现之间，用它把播放器位置压成黑，
// 避免上一部影片的残留画面停在那里；遮罩不吃指针事件，原生控件仍可点。
//
// transition 必须写在 &.is-hidden 上而不是基础规则上：写在基础规则上就是双向过渡，
// 「遮罩盖回来」也要走 160ms，换片那一瞬间它仍停在透明状态，等于没有兜底。
.video-preview-cover {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: 12px;
  background: #000;
  opacity: 1;
  pointer-events: none;

  &.is-hidden {
    opacity: 0;
    transition: opacity 160ms ease;
  }
}

.video-preview video {
  display: block;
  width: 100%;
  // 画面按自身比例内缩，比例和盒子不一致时留黑边，绝不拉伸成一张大图。
  height: min(250px, 45vh);
  object-fit: contain;
  border-radius: 12px;
  background: #000;
  // 元素创建到真实画面解码完成之间保持透明：否则切换选中视频时，
  // 上一条视频留在播放器位置的画面会短暂可见（Safari 尤其明显）。
  opacity: 0;

  // transition 同样只能写在 &.is-ready 上：隐藏必须当帧瞬时生效。
  // 写在基础规则上时，换片后元素仍以接近满不透明停留 160ms，
  // 而新影片往往十几毫秒就解出首帧 —— 那一帧（首帧偏亮时就是「白闪」）
  // 正好落在这段过渡里被看见。
  &.is-ready {
    opacity: 1;
    transition: opacity 160ms ease;
  }
}

.media-error {
  margin-top: 10px;
  color: #f4c680;
}

.empty-results {
  min-height: 500px;
  display: grid;
  place-items: center;
  margin: 0;
  padding: 32px;
  color: #a7a7b0;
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

button:focus-visible {
  outline: 2px solid #f4c680;
  outline-offset: 2px;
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

// 桌面端保持左右面板独立滚动。
@media (min-width: 960px) {
  .ai-video-workspace {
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

  // 播放器固定：不参与压缩，剩余高度全部给下方缩略图滚动区。
  // 播放器本身保持原来的外观（占满宽度、高度按影片比例、最高 420px），
  // 这里只把它钉在结果区顶部，不改它的尺寸表现。
  .video-preview {
    flex: none;
  }

  .results-scroll {
    min-height: 0;
    flex: 1;
  }
}

@media (min-width: 960px) and (max-width: 1199px) {
  .ai-video-workspace {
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
  .ai-video-workspace {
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
  .ai-video-workspace {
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

	  .generate-button {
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

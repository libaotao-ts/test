<template>
  <aside class="story-scene-sidebar" aria-label="Story profile sidebar">
    <header class="story-sidebar-profile">
      <button class="story-sidebar-profile-link pointer" type="button" @click="openCharacterProfile">
        <img class="story-sidebar-avatar" :src="avatarSrc" alt="" @error="avatarSrc = IMG_DEFAULT" />
        <div class="story-sidebar-profile-copy">
          <h2>{{ characterName }}</h2>
          <p>{{ authorName }}</p>
        </div>
      </button>
      <!-- 窄屏侧栏是全屏浮层，需要一个自己的关闭入口（桌面端用设置按钮开合） -->
      <button class="story-sidebar-close pointer" type="button" :aria-label="$t('common.close')" @click="emit('close')">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>
    </header>

    <section class="story-sidebar-profile-tags" aria-label="Personality">
      <span v-for="tag in personality" :key="tag" class="story-sidebar-tag">{{ tag }}</span>
    </section>

    <nav class="story-sidebar-tabs" aria-label="Story sections">
      <!-- <button
        v-for="tab in tabs"
        :key="tab.id"
        class="story-sidebar-tab pointer"
        :class="{ 'is-active': activeTab === tab.id }"
        type="button"
        :aria-label="$t(tab.label)"
        :aria-selected="activeTab === tab.id"
        role="tab"
        @click="selectTab(tab.id)"
      >
        <svg v-if="tab.id === 'resources'" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 4h5a3 3 0 0 1 3 3v13H10a3 3 0 0 0-3 0V4zM17 4h-2v16h2a3 3 0 0 1 3 0V4z" fill="currentColor" />
          <path d="M12 10h.01M12 14h.01" stroke="#242021" stroke-width="2.5" stroke-linecap="round" />
        </svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3.5l1.8 2.8 3.3.4-.8 3.2 2 2.6-2.8 1.8.1 3.3-3.6-.1L10 20.5l-2-2.8-3.2.1.1-3.3-2.6-.8-3.2 3.3-.4z" fill="currentColor" />
          <circle cx="12" cy="12" r="2.3" fill="#242021" />
        </svg>
        <span>{{ $t(tab.label) }}</span>
      </button> -->
      <button
  v-for="tab in tabs"
  :key="tab.id"
  class="story-sidebar-tab pointer"
  :class="{ 'is-active': activeTab === tab.id }"
  type="button"
  :aria-label="$t(tab.label)"
  :aria-selected="activeTab === tab.id"
  role="tab"
  @click="selectTab(tab.id)"
>
  <svg v-if="tab.id === 'resources'" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 4h5a3 3 0 0 1 3 3v13H10a3 3 0 0 0-3 0V4zM17 4h-2v16h2a3 3 0 0 1 3 0V4z" fill="currentColor" />
    <path d="M12 10h.01M12 14h.01" stroke="#242021" stroke-width="2.5" stroke-linecap="round" />
  </svg>
  <svg v-else viewBox="0 0 24 24" aria-hidden="true">
    <!-- 齿轮图标 -->
    <path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.39-1.08-.7-1.66-.94l-.38-2.65c-.03-.24-.24-.42-.48-.42h-4c-.24 0-.45.18-.48.42l-.38 2.65c-.58.24-1.14.55-1.66.94l-2.49-1c-.22-.08-.49 0-.61.22l-2 3.46c-.12.22-.07.49.12.64l2.11 1.65c-.04.32-.07.64-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.39 1.08.7 1.66.94l.38 2.65c.03.24.24.42.48.42h4c.24 0 .45-.18.48-.42l.38-2.65c.58-.24 1.14-.55 1.66-.94l2.49 1c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z" fill="currentColor"/>
  </svg>
  <span>{{ $t(tab.label) }}</span>
</button>
    </nav>

    <div v-if="activeTab === 'resources'" ref="resourcePaneRef" class="story-sidebar-resource-pane" @scroll.passive="onResourceScroll">
      <h3>{{ $t('story.otherStories') }}</h3>
      <p v-if="resourceLoading && !resources.length" class="story-sidebar-muted">{{ $t('story.settingsLoading') }}</p>
      <div v-else-if="resourceError" class="story-sidebar-resource-state">
        <p>{{ resourceError }}</p>
        <button type="button" class="story-sidebar-retry pointer" @click="loadResources">{{ $t('story.retry') }}</button>
      </div>
      <p v-if="resourceLoading && resources.length" class="story-sidebar-muted story-sidebar-resource-loading-more">{{ $t('story.settingsLoading') }}</p>
      <p v-if="!resources.length && !resourceLoading && !resourceError" class="story-sidebar-muted">{{ $t('story.noSimilarMoments') }}</p>
      <div v-if="resources.length" class="story-sidebar-resource-grid">
        <article
          v-for="item in resources"
          :key="item._id || item.uuid"
          class="story-sidebar-resource-card pointer"
          role="button"
          tabindex="0"
          @click="openStory(item)"
          @keydown.enter.prevent="openStory(item)"
          @keydown.space.prevent="openStory(item)"
        >
          <img
            :class="{ 'is-loading': !getResourceImageState(item).loaded }"
            :src="getResourceImageState(item).src"
            alt=""
            loading="lazy"
            decoding="async"
            fetchpriority="low"
            @load="onResourceImageLoad(item)"
            @error="onResourceImageError($event, item)"
          />
          <div v-if="!getResourceImageState(item).loaded" class="story-sidebar-resource-skeleton" aria-hidden="true"></div>
          <div class="story-sidebar-resource-shade"></div>
          <h4>{{ item.name || item.original_name || $t('story.settingsUnnamed') }}</h4>
          <p>{{ item.user_info?.name || item.author_name || item.creator_name || '' }}</p>
          <div v-if="Array.isArray(item.personality) && item.personality.length" class="story-sidebar-resource-personality" @pointerdown="onPersonalityPointerDown" @pointermove="onPersonalityPointerMove" @pointerup="onPersonalityPointerUp" @pointercancel="onPersonalityPointerUp">
            <span v-for="tag in item.personality" :key="tag" class="story-sidebar-resource-tag">{{ tag }}</span>
          </div>
        </article>
      </div>
      <!-- 触底哨兵：移动端惯性滚动时只靠 scroll 事件容易漏，滚到这里就加载下一页 -->
      <div ref="resourceSentinelRef" class="story-sidebar-resource-sentinel" aria-hidden="true"></div>
      <div v-if="resourceLoading && resources.length" class="story-sidebar-resource-loading-more" role="status" aria-live="polite">
        <span class="story-sidebar-loading-spinner" aria-hidden="true"></span>
        <span>{{ $t('story.settingsLoading') }}</span>
      </div>
      <p v-if="resources.length && !hasMoreResources && !resourceLoading" class="story-sidebar-muted story-sidebar-end">
        {{ $t('story.noMore') }}
      </p>
    </div>

    <div v-else-if="activeTab === 'settings'" class="story-sidebar-settings-pane">
      <StorySettingsPanel
        :inline="true"
        :visible="true"
        :personas="personas"
        :selected-persona-id="selectedPersonaId"
        :models="models"
        :selected-model="selectedModel"
        :selected-model-name="selectedModelName"
        :auto-scene-image="autoSceneImage"
        :custom-background="customBackground"
        :busy="busy"
        :persona-loading="personaLoading"
        :model-loading="modelLoading"
        :uploading="uploading"
        :persona-error="personaError"
        :model-error="modelError"
        :upload-error="uploadError"
        @close="emit('close')"
        @open-model="emit('open-model')"
        @select-persona="emit('select-persona', $event)"
        @edit-persona="emit('edit-persona', $event)"
        @select-model="emit('select-model', $event)"
        @create-persona="emit('create-persona')"
        @update:auto-scene-image="emit('update:auto-scene-image', $event)"
        @upload="emit('upload', $event)"
        @restore="emit('restore')"
      >
        <template #actions>
          <section class="story-sidebar-actions" aria-label="Story actions">
            <button type="button" class="story-sidebar-action pointer" @click="openReportDialog">
              <svg class="story-sidebar-action-icon" viewBox="0 0 1024 1024" aria-hidden="true" focusable="false">
                <path d="M512 0C229.235 0 0 229.23 0 512s229.235 512 512 512c282.77 0 512-229.23 512-512S794.77 0 512 0z m0 972.8C257.505 972.8 51.2 766.495 51.2 512S257.505 51.2 512 51.2 972.8 257.505 972.8 512 766.495 972.8 512 972.8z m24.35-316.897c0 10.485-11.19 18.982-24.997 18.982-13.806 0-25-8.497-25-18.982V200.349c0-10.483 11.194-18.982 25-18.982 13.807 0 24.997 8.499 24.997 18.982v455.554z m0 106.483c0 10.484-11.19 18.981-25 18.981-13.809 0-25-8.497-25-18.981 0-10.483 11.191-18.981 25-18.981 13.809-0.001 25 8.497 25 18.981z" fill="currentColor" />
              </svg>
              <span>{{ $t('chat.report.button') }}</span>
            </button>
            <button type="button" class="story-sidebar-action pointer" @click="shareStory">
              <svg class="story-sidebar-action-icon" viewBox="0 0 1233 1024" aria-hidden="true" focusable="false">
                <path d="M106.73 963.912a21.561 21.561 0 0 1-7.037-0.795 49.478 49.478 0 0 1-42.101-54.584C81.763 681.57 162.108 513.958 295.449 409.214A624.886 624.886 0 0 1 656.49 283.647l29.619-1.532V120.688c0-63.947 58.5-77.962 89.65-46.812l364.162 370.404a90.218 90.218 0 0 1-2.326 141.852l-354.8 361.041a55.152 55.152 0 0 1-96.46-38.186V736.21h-36.654c-133.34 0-375.85 26.498-502.95 205.118a43.974 43.974 0 0 1-39.718 22.696z" fill="currentColor" />
              </svg>
              <span>{{ $t('role.shareCharacter') }}</span>
            </button>
            <button type="button" class="story-sidebar-action pointer" :disabled="busy || recreating" @click="emit('recreate')">
              <img class="story-sidebar-action-icon" src="@/assets/pic/restart.png" alt="" aria-hidden="true" />
              <span>{{ recreating ? $t('story.preparing') : $t('chat.restart') }}</span>
            </button>
          </section>
        </template>
      </StorySettingsPanel>
    </div>
    <Teleport to="body">
      <div v-if="showReportDialog" class="story-report-dialog-mask" @click.self="closeReportDialog">
        <section class="story-report-dialog" role="dialog" aria-modal="true" :aria-label="$t('chat.report.button')">
          <header class="story-report-dialog-header">
            <button type="button" class="story-report-dialog-back pointer" :aria-label="$t('common.back')" @click="closeReportDialog">‹</button>
            <h2>{{ $t('chat.report.button') }}</h2>
          </header>
          <div class="story-report-dialog-body">
            <div class="story-report-title">
              {{ $t('chat.report.contentLabel') }}
              <span class="story-report-required" aria-hidden="true">*</span>
            </div>
            <div class="story-report-tags">
              <button v-for="tag in reportTags" :key="tag" type="button" class="story-report-tag pointer" :class="{ active: selectedReportTags.includes(tag) }" @click="toggleReportTag(tag)">
                {{ $t(`chat.report.tags.${tag}`) }}
              </button>
            </div>
            <div class="story-report-title">
              {{ $t('chat.report.descriptionLabel') }}
              <span class="story-report-required" aria-hidden="true">*</span>
            </div>
            <textarea v-model="reportDescription" class="story-report-description" :placeholder="$t('chat.report.descriptionPlaceholder')"></textarea>
            <div class="story-report-title">
              {{ $t('chat.report.emailLabel') }}
              <span class="story-report-required" aria-hidden="true">*</span>
            </div>
            <input v-model="reportEmail" class="story-report-email" type="email" required :placeholder="$t('chat.report.emailPlaceholder')" />
          </div>
          <button type="button" class="story-report-submit pointer" :disabled="reportSubmitting" @click="submitReportForm">
            {{ reportSubmitting ? $t('chat.report.submitting') : $t('chat.report.button') }}
          </button>
        </section>
      </div>
    </Teleport>
  </aside>
</template>

<script setup>
import IMG_DEFAULT from '@/assets/pic/img_default.png'
import { ElMessage } from 'element-plus'
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { getPreferredLanguage, resolveSupportedLanguage } from '@/i18n'
import { submitReport } from '@/utils/api'
import StorySettingsPanel from './StorySettingsPanel.vue'
import { fetchOtherStoriesPage, getCachedOtherStories, loadOtherStories } from './storyOtherStories'

const props = defineProps({
  character: { type: Object, default: () => ({}) },
  userId: { type: String, default: '' },
  storySessionId: { type: String, default: '' },
  conversationId: { type: String, default: '' },
  personas: { type: Array, default: () => [] },
  selectedPersonaId: { type: String, default: '' },
  models: { type: Array, default: () => [] },
  selectedModel: { type: String, default: '' },
  selectedModelName: { type: String, default: '' },
  autoSceneImage: { type: Boolean, default: false },
  customBackground: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
  personaLoading: { type: Boolean, default: false },
  modelLoading: { type: Boolean, default: false },
  uploading: { type: Boolean, default: false },
  personaError: { type: String, default: '' },
  modelError: { type: String, default: '' },
  uploadError: { type: String, default: '' },
  recreating: { type: Boolean, default: false },
  // 侧栏首次挂载时停在哪个 tab（'resources' | 'settings'）
  initialTab: { type: String, default: 'resources' }
})

const emit = defineEmits(['close', 'open-model', 'select-persona', 'edit-persona', 'select-model', 'create-persona', 'update:auto-scene-image', 'upload', 'restore', 'open-story', 'recreate'])
const { t } = useI18n()
const router = useRouter()
const tabs = [
  { id: 'resources', label: 'story.other' },
  { id: 'settings', label: 'story.settings' }
]
const activeTab = ref(props.initialTab === 'settings' ? 'settings' : 'resources')
const resourcePaneRef = ref(null)
const resourceSentinelRef = ref(null)
const resources = ref([])
const resourceLoading = ref(false)
const resourceError = ref('')
const resourcePage = ref(0)
const hasMoreResources = ref(true)
const seenResourceIds = new Set()
const consecutiveEmptyPages = ref(0)
const avatarSrc = ref(IMG_DEFAULT)

const characterName = computed(() => props.character?.name || props.character?.original_name || t('story.settingsUnnamed'))
const authorName = computed(() => {
  const c = props.character || {}
  return c.user_info?.name || c.user_info?.nickname || c.author_name || c.creator_name || c.author?.name || ''
})

const openCharacterProfile = () => {
  const characterId = String(props.character?.uuid || '').trim()
  if (!characterId) return
  // 必须显式带语言前缀：路由守卫补前缀会再记一条历史，返回时容易在角色页/来源页之间反复跳。
  const lang = resolveSupportedLanguage(router.currentRoute.value.params.lang) || getPreferredLanguage()
  // 只有从故事剧场进入人物主页时携带 returnTo；人物页其他入口仍保持原来的首页/聊天返回逻辑。
  router.push({
    name: 'character',
    params: { lang, characterId },
    // 从剧场进入角色资料时直接打开个人相簿，避免先挂载隐藏的官方画廊，
    // 导致本地生成图片要切一次 tab 后才显示。
    query: {
      returnTo: router.currentRoute.value.fullPath,
      storySessionId: props.storySessionId,
      tab: 'my-image'
    }
  })
}
const personality = computed(() => {
  const value = props.character?.personality
  return Array.isArray(value) ? value.filter(Boolean) : []
})

const reportTags = [
  'politicallySensitive',
  'obscenityPornography',
  'harmfulMinors',
  'vulgarTasteless',
  'violenceGore',
  'fraudulentAdvertising',
  'personalAttacks',
  'maliciousMarketing',
  'plagiarismInfringement',
  'copyrightInfringement',
  'privacyViolation',
  'otherViolations'
]
const showReportDialog = ref(false)
const selectedReportTags = ref([])
const reportDescription = ref('')
const reportEmail = ref('')
const reportSubmitting = ref(false)
const REPORT_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const openReportDialog = () => {
  selectedReportTags.value = []
  reportDescription.value = ''
  reportEmail.value = ''
  showReportDialog.value = true
}
const closeReportDialog = () => {
  showReportDialog.value = false
  reportSubmitting.value = false
}
const toggleReportTag = (tag) => {
  if (selectedReportTags.value.includes(tag)) {
    selectedReportTags.value = selectedReportTags.value.filter(item => item !== tag)
    return
  }
  if (selectedReportTags.value.length >= 3) {
    ElMessage.warning(t('chat.report.maxTags'))
    return
  }
  selectedReportTags.value = [...selectedReportTags.value, tag]
}
const submitReportForm = async() => {
  if (reportSubmitting.value) return
  if (!selectedReportTags.value.length) {
    ElMessage.warning(t('chat.report.selectAtLeastOne'))
    return
  }
  const content = reportDescription.value.trim()
  if (!content) {
    ElMessage.warning(t('chat.report.enterDescription'))
    return
  }
  const email = reportEmail.value.trim()
  if (!email) {
    ElMessage.warning(t('chat.report.invalidEmail'))
    return
  }
  if (!REPORT_EMAIL_PATTERN.test(email)) {
    ElMessage.warning(t('chat.report.invalidEmail'))
    return
  }

  reportSubmitting.value = true
  try {
    const res = await submitReport({
      userId: props.userId,
      character_uuid: props.character?.uuid || '',
      conversation_id: props.conversationId || '',
      title: selectedReportTags.value.map(tag => t(`chat.report.tags.${tag}`)).join(', '),
      content,
      contact: email
    })
    if (res?.success === false) throw new Error(res?.message || 'report failed')
    closeReportDialog()
    ElMessage.success(t('chat.report.sendSuccess'))
  } catch (error) {
    console.error('故事举报发送失败:', error)
    closeReportDialog()
    ElMessage.error(t('chat.report.sendFailed'))
  }
}

const shareStory = async() => {
  const characterId = String(props.character?.uuid || '').trim()
  if (!characterId) return
  const shareUrl = new URL(router.resolve({
    name: 'character',
    params: { characterId }
  }).href, window.location.origin).href
  try {
    if (navigator.share) {
      await navigator.share({
        title: props.character?.name || props.character?.theme || t('role.shareCharacter'),
        text: props.character?.bio || '',
        url: shareUrl
      })
      return
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = shareUrl
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.left = '-9999px'
      document.body.appendChild(textarea)
      textarea.select()
      const copied = document.execCommand('copy')
      document.body.removeChild(textarea)
      if (!copied) throw new Error('copy failed')
    }
    ElMessage.success(t('chat.copySuccess'))
  } catch (error) {
    if (error?.name !== 'AbortError') {
      console.error('分享故事失败:', error)
      ElMessage.error(t('common.unexpectedErrorTryLater'))
    }
  }
}

watch(() => props.character, (value) => {
  avatarSrc.value = value?.avatar || value?.cover || IMG_DEFAULT
}, { immediate: true })

// 侧栏卡片只有一百多像素宽，优先用缩略图：cover 是整张大图，
// 进剧场时十张一起拉会和主场景图抢带宽（实测一页 cover 约 1.5MB）。
const resourceImage = (item) => item?.thumbnail_cover || item?.cover || item?.webp_cover || item?.avatar || IMG_DEFAULT
const resourceImageStates = reactive(new Map())
const resourceKey = (item) => String(item?._id || item?.uuid || '')
const getResourceImageState = (item) => {
  const key = resourceKey(item)
  const src = resourceImage(item)
  let state = resourceImageStates.get(key)
  if (!state) {
    state = { src, loaded: false }
    resourceImageStates.set(key, state)
  } else if (state.src !== src) {
    state.src = src
    state.loaded = false
  }
  return state
}
const onResourceImageLoad = (item) => {
  getResourceImageState(item).loaded = true
}
const onResourceImageError = (event, item) => {
  const state = getResourceImageState(item)
  state.loaded = true
  event.currentTarget.src = IMG_DEFAULT
}

let personalityDrag = null
// 性格标签是横向拖拽滚动的：拖动过程中松手不应被当成「点卡片进剧场」，
// 否则想看后面标签的用户会被直接弹走。
let personalityDragMoved = false
const onPersonalityPointerDown = (event) => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return
  const element = event.currentTarget
  personalityDragMoved = false
  personalityDrag = { element, id: event.pointerId, x: event.clientX, scrollLeft: element.scrollLeft }
  element.setPointerCapture?.(event.pointerId)
}
const onPersonalityPointerMove = (event) => {
  if (!personalityDrag || personalityDrag.id !== event.pointerId) return
  const delta = event.clientX - personalityDrag.x
  if (Math.abs(delta) > 6) personalityDragMoved = true
  personalityDrag.element.scrollLeft = personalityDrag.scrollLeft - delta
}
const onPersonalityPointerUp = (event) => {
  if (personalityDrag?.id === event.pointerId) personalityDrag = null
}

// 点「其他故事」卡片：和故事流里点「開始你的故事」同一条路径，交给剧场页处理
const openStory = (item) => {
  if (personalityDragMoved) {
    personalityDragMoved = false
    return
  }
  const characterId = String(item?.uuid || item?._id || '').trim()
  if (!characterId) return
  emit('open-story', { ...item, uuid: characterId })
}

const appendResources = (list, hasMore) => {
  const currentId = props.character?._id || props.character?.uuid
  const fresh = list.filter((item) => {
    const id = item?._id || item?.uuid
    if (!id || id === currentId || seenResourceIds.has(id)) return false
    seenResourceIds.add(id)
    return true
  })
  resources.value.push(...fresh)
  hasMoreResources.value = Boolean(hasMore)
  consecutiveEmptyPages.value = fresh.length ? 0 : consecutiveEmptyPages.value + 1
  if (consecutiveEmptyPages.value >= 2) hasMoreResources.value = false
}

const loadResources = async() => {
  if (resourceLoading.value || !hasMoreResources.value) return
  resourceLoading.value = true
  resourceError.value = ''
  const nextPage = resourcePage.value + 1
  try {
    // 第一页走进场预取的缓存，展开面板时直接有内容
    const data = nextPage === 1
      ? await loadOtherStories(props.userId)
      : await fetchOtherStoriesPage(props.userId, nextPage)
    appendResources(data.items, data.hasMore)
    resourcePage.value = nextPage
  } catch (error) {
    console.error('获取其他故事资源失败:', error)
    resourceError.value = t('story.resourcesFailed')
  } finally {
    resourceLoading.value = false
  }
}

const onResourceScroll = (event) => {
  const element = event.currentTarget
  if (element.scrollTop + element.clientHeight >= element.scrollHeight - 160) loadResources()
}

// 手机端惯性滚动时，只靠 scroll 事件判断触底容易漏（尤其 iOS 的滚动回弹），
// 用列表底部的哨兵元素 + IntersectionObserver 兜底，滚到底部附近就加载下一页。
let resourceObserver = null

const stopResourceObserver = () => {
  resourceObserver?.disconnect()
  resourceObserver = null
}

const startResourceObserver = async() => {
  stopResourceObserver()
  await nextTick()
  const root = resourcePaneRef.value
  const target = resourceSentinelRef.value
  if (!root || !target || typeof IntersectionObserver === 'undefined') return
  resourceObserver = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) loadResources()
  }, { root, rootMargin: '240px 0px' })
  resourceObserver.observe(target)
}

const resetResources = () => {
  resources.value = []
  resourcePage.value = 0
  hasMoreResources.value = true
  resourceError.value = ''
  consecutiveEmptyPages.value = 0
  seenResourceIds.clear()
}

const selectTab = (id) => {
  activeTab.value = id
  if (id === 'resources' && !resources.value.length) loadResources()
}

watch(() => [props.character, props.userId], () => {
  resetResources()
  if (activeTab.value === 'resources') loadResources()
})

// 切回「其他」时重新挂观察器（面板是 v-if 渲染的，DOM 会重建）
watch(() => props.initialTab, (tab) => {
  if (tab === 'settings' || tab === 'resources') activeTab.value = tab
})

watch(activeTab, (id) => {
  if (id === 'resources') startResourceObserver()
  else stopResourceObserver()
})

onMounted(() => {
  // 进场时已经预取好第一页：直接渲染，不闪「加载中」
  const cached = getCachedOtherStories(props.userId)
  if (cached) {
    appendResources(cached.items, cached.hasMore)
    resourcePage.value = 1
  } else {
    loadResources()
  }
  startResourceObserver()
})

onBeforeUnmount(stopResourceObserver)
</script>

<style lang="scss" scoped>
.story-scene-sidebar {
  display: flex;
  min-width: 0;
  height: 100%;
  flex-direction: column;
  overflow: hidden;
  background: #242021;
  color: #fff;
}

.story-sidebar-profile {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 1.1rem 1rem 0.55rem;
}
.story-sidebar-profile-copy { flex: 1; min-width: 0; }
.story-sidebar-profile-link {
  display: flex;
  flex: 1;
  min-width: 0;
  align-items: center;
  gap: 0.7rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.story-sidebar-profile-link:hover .story-sidebar-profile-copy h2 { color: #ffef63; }
.story-sidebar-profile-link:hover .story-sidebar-avatar { transform: scale(1.05); }
.story-sidebar-avatar { width: 3.1rem; height: 3.1rem; flex: 0 0 auto; border-radius: 50%; object-fit: cover; transition: transform 0.2s ease; }
.story-sidebar-profile-copy h2 { margin: 0; overflow: hidden; font-size: 1.05rem; text-overflow: ellipsis; white-space: nowrap; }
.story-sidebar-profile-copy p { margin: 0.25rem 0 0; color: #c3a0ff; font-size: 0.82rem; }
.story-sidebar-close {
  display: none;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 2.2rem;
  height: 2.2rem;
  margin-inline-start: auto;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.32);
  color: #fff;
  cursor: pointer;
}
.story-sidebar-close svg { width: 70%; height: 70%; }
.story-sidebar-profile-tags { display: flex; flex-wrap: wrap; gap: 0.4rem; padding: 0.35rem 1rem 0.8rem; }
.story-sidebar-tag { padding: 0.25rem 0.55rem; border: 1px solid rgba(195,160,255,.35); border-radius: 999px; background: rgba(195,160,255,.1); color: rgba(255,255,255,.78); font-size: 0.72rem; line-height: 1.2; }
.story-sidebar-actions { display: grid; gap: 0.55rem; padding: 0.9rem 0 0; }
.story-sidebar-action { display: flex; align-items: center; gap: 0.6rem; min-height: 2.8rem; padding: 0.55rem 0.75rem; border: 1px solid rgba(255,255,255,.12); border-radius: 0.65rem; background: rgba(255,255,255,.06); color: rgba(255,255,255,.86); font: inherit; text-align: left; }
.story-sidebar-action:hover { border-color: rgba(255,239,99,.65); color: #ffef63; }
.story-sidebar-action:disabled { cursor: default; opacity: .5; }
.story-sidebar-action-icon { flex: 0 0 auto; width: 1.35rem; height: 1.35rem; }
.story-sidebar-action img.story-sidebar-action-icon { object-fit: contain; }
.story-report-dialog-mask { position: fixed; inset: 0; z-index: 300; display: flex; align-items: center; justify-content: center; padding: 1rem; background: rgba(0,0,0,.68); }
.story-report-dialog { display: flex; flex-direction: column; width: min(100%, 31rem); max-height: min(90dvh, 44rem); overflow: hidden; border: 1px solid rgba(255,255,255,.14); border-radius: 1rem; background: #242021; color: #fff; box-shadow: 0 1.5rem 4rem rgba(0,0,0,.5); }
.story-report-dialog-header { display: flex; align-items: center; gap: .65rem; padding: 1rem 1.1rem .8rem; border-bottom: 1px solid rgba(255,255,255,.1); }
.story-report-dialog-header h2 { margin: 0; font-size: 1.1rem; }
.story-report-dialog-back { width: 2rem; height: 2rem; padding: 0; border: 0; background: transparent; color: #fff; font-size: 1.8rem; line-height: 1; }
.story-report-dialog-body { overflow-y: auto; padding: 1rem 1.1rem; }
.story-report-required { color: #ff4d4f; }
.story-report-title:first-child { margin-top: 0; }
.story-report-tags { display: flex; flex-wrap: wrap; gap: .45rem; }
.story-report-tag { padding: .4rem .6rem; border: 1px solid rgba(255,255,255,.2); border-radius: 999px; background: transparent; color: rgba(255,255,255,.78); font: inherit; font-size: .75rem; }
.story-report-tag.active { border-color: #ffef63; background: rgba(255,239,99,.12); color: #ffef63; }
.story-report-description, .story-report-email { box-sizing: border-box; width: 100%; border: 1px solid rgba(255,255,255,.16); border-radius: .55rem; background: rgba(0,0,0,.2); color: #fff; font: inherit; }
.story-report-description { min-height: 7rem; padding: .65rem; resize: vertical; }
.story-report-email { height: 2.5rem; padding: 0 .65rem; }
.story-report-submit { margin: 0 1.1rem 1rem; min-height: 2.7rem; border: 0; border-radius: .6rem; background: #ffef63; color: #242021; font: inherit; font-weight: 700; }
.story-report-submit:disabled { cursor: default; opacity: .55; }
.story-sidebar-tabs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); flex: 0 0 auto; min-height: 4.1rem; border-top: 1px solid rgba(255,255,255,.12); border-bottom: 1px solid rgba(255,255,255,.12); background: #242021; }
.story-sidebar-tab {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  height: 4.1rem;
  padding: 0 0.45rem;
  border: 0;
  background: #242021;
  color: rgba(255,255,255,.52);
  font: inherit;
  font-size: 0.78rem;
  transition: color 0.2s ease, background-color 0.2s ease;

  svg {
    flex: 0 0 auto;
    width: 1.35rem;
    height: 1.35rem;
    transition: transform 0.22s ease;
  }

  span { white-space: nowrap; }

  // 底部指示条：激活时整条铺满，悬浮时先探出 40% 预览一下
  &::after {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 0.22rem;
    background: #c3a0ff;
    content: '';
    opacity: 0;
    transform: scaleX(0);
    transform-origin: center;
    transition: transform 0.25s ease, opacity 0.25s ease;
  }

  // 悬浮：文字提亮、底色微亮、图标轻轻抬起，指示条从中间撑开
  @media (hover: hover) {
    &:hover {
      background: rgba(195, 160, 255, 0.06);
      color: #fff;

      svg { transform: translateY(-1px) scale(1.08); }

      &::after {
        opacity: 0.6;
        transform: scaleX(0.4);
      }
    }
  }

  &.is-active {
    background: rgba(195,160,255,.08);
    color: #fff;

    &::after {
      opacity: 1;
      transform: scaleX(1);
    }
  }
}

.story-sidebar-resource-pane, .story-sidebar-settings-pane { min-height: 0; flex: 1 1 auto; overflow: hidden; }
.story-sidebar-resource-pane { overflow-y: auto; padding: 1rem; scrollbar-width: thin; scrollbar-color: rgba(195,160,255,.55) transparent; overscroll-behavior-y: contain; -webkit-overflow-scrolling: touch; }
.story-sidebar-resource-pane::-webkit-scrollbar { width: 0.35rem; }
.story-sidebar-resource-pane::-webkit-scrollbar-thumb { border-radius: 999px; background: rgba(195,160,255,.55); }
.story-sidebar-resource-pane h3 { margin: 0 0 0.8rem; font-size: 1rem; }
.story-sidebar-resource-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.65rem; }
.story-sidebar-resource-card { position: relative; min-height: 12rem; overflow: hidden; border-radius: 0.7rem; background: #343236; cursor: pointer; }
.story-sidebar-resource-card img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 0.35s ease; }
.story-sidebar-resource-card img.is-loading { opacity: 0; }
.story-sidebar-resource-skeleton { position: absolute; inset: 0; background: linear-gradient(100deg, rgba(255,255,255,.04) 30%, rgba(255,255,255,.16) 50%, rgba(255,255,255,.04) 70%); background-size: 200% 100%; animation: story-sidebar-resource-skeleton 1.2s ease-in-out infinite; }
@keyframes story-sidebar-resource-skeleton { from { background-position: 100% 0; } to { background-position: -100% 0; } }
// 悬浮：卡片内的图轻微放大（卡片本身尺寸不变，overflow 裁切保证不出框）。
// 只在有真实 hover 的设备上生效，触屏点按不会留下放大态。
@media (hover: hover) {
  .story-sidebar-resource-card:hover img { transform: scale(1.08); }
}
.story-sidebar-resource-shade { position: absolute; inset: 35% 0 0; background: linear-gradient(transparent, rgba(0,0,0,.85)); }
.story-sidebar-resource-card h4, .story-sidebar-resource-card p, .story-sidebar-resource-personality { position: relative; z-index: 1; margin: 0; }
.story-sidebar-resource-card h4 { position: absolute; right: 0.55rem; bottom: 2.2rem; left: 0.55rem; font-size: 0.76rem; line-height: 1.35; }
.story-sidebar-resource-card p { position: absolute; right: 0.55rem; bottom: 1.15rem; left: 0.55rem; color: rgba(255,255,255,.72); font-size: 0.68rem; }
.story-sidebar-resource-personality { position: absolute; right: 0.55rem; bottom: 0.35rem; left: 0.55rem; display: flex; gap: 0.3rem; min-width: 0; overflow-x: auto; flex-wrap: nowrap; scrollbar-width: none; scrollbar-color: rgba(195,160,255,.65) transparent; touch-action: pan-x; cursor: grab; }
.story-sidebar-resource-personality:active { cursor: grabbing; }
.story-sidebar-resource-personality::-webkit-scrollbar { height: 0.25rem; }
.story-sidebar-resource-personality::-webkit-scrollbar-track { background: transparent; }
.story-sidebar-resource-personality::-webkit-scrollbar-thumb { border-radius: 999px; background: rgba(195,160,255,.65); }
.story-sidebar-resource-tag { flex: 0 0 auto; padding: 0.14rem 0.35rem; border: 1px solid rgba(195,160,255,.45); border-radius: 999px; background: rgba(36,32,33,.72); color: rgba(255,255,255,.86); font-size: 0.58rem; line-height: 1.2; white-space: nowrap; }
.story-sidebar-muted, .story-sidebar-resource-state { color: rgba(255,255,255,.55); font-size: 0.82rem; }
.story-sidebar-resource-sentinel { width: 100%; height: 1px; }
.story-sidebar-resource-loading-more { display: flex; align-items: center; justify-content: center; gap: 0.45rem; min-height: 2.5rem; color: rgba(255,255,255,.62); font-size: 0.78rem; }
.story-sidebar-loading-spinner { width: 0.9rem; height: 0.9rem; border: 2px solid rgba(195,160,255,.28); border-top-color: rgba(195,160,255,.95); border-radius: 50%; animation: story-sidebar-loading-spin 0.75s linear infinite; }
@keyframes story-sidebar-loading-spin { to { transform: rotate(360deg); } }
.story-sidebar-end { margin: 0.8rem 0 0; text-align: center; }
.story-sidebar-retry { padding: 0.35rem 0.7rem; border: 1px solid rgba(195,160,255,.55); border-radius: 0.5rem; background: transparent; color: #c3a0ff; }
.story-sidebar-settings-pane { display: flex; width: 100%; min-width: 0; min-height: 0; flex: 1 1 auto; flex-direction: column; overflow: hidden; }
.story-sidebar-settings-pane :deep(.story-settings) { flex: 1 1 auto; min-height: 0; height: auto; }
.story-sidebar-settings-pane :deep(.story-settings-panel) { height: 100%; }
.story-sidebar-settings-pane :deep(.story-settings-body) { width: 100%; min-width: 0; min-height: 0; }
.story-sidebar-settings-pane :deep(.story-settings-close) { display: none; }

@media (max-width: 767px) {
  .story-scene-sidebar { min-height: 100%; }

  // 全屏浮层：顶部让开刘海，底部让开手势区
  .story-sidebar-profile { padding-top: calc(env(safe-area-inset-top, 0px) + 0.9rem); }
  .story-sidebar-resource-pane { padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 1rem); }

  .story-sidebar-close { display: flex; }

  .story-sidebar-resource-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }

  // 手机端使用三列，卡片按角色图常见的竖版比例展示，避免两列宽卡片里出现大面积留白。
  .story-sidebar-resource-card {
    min-height: 0;
    aspect-ratio: 0.72;
  }
  .story-sidebar-resource-card img {
    object-fit: contain;
    background: #343236;
  }
}
</style>

<template>
  <div class="story-page" :style="{ '--story-background-image': `url('${STORY_BACKGROUND}')` }" @click="isMoreOpen = false">
    <header v-if="!setupCharacter" class="story-topbar">
      <div class="story-topbar-leading">
        <button
          class="story-topbar-back pointer"
          type="button"
          :aria-label="$t('common.back')"
          @click="onStoryBack"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <div class="story-topbar-title">
          <span>{{ $t('story.feedTitle') }}</span>
          <span class="story-topbar-spark" aria-hidden="true">✦</span>
        </div>
      </div>

      <button
        class="story-icon-btn story-more-btn pointer"
        type="button"
        title="More actions"
        aria-label="More actions"
        @click.stop="isMoreOpen = !isMoreOpen"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="5" cy="12" r="1.6" fill="currentColor" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
          <circle cx="19" cy="12" r="1.6" fill="currentColor" />
        </svg>
      </button>

      <div v-if="isMoreOpen" class="story-more-menu" @click.stop>
        <button type="button" class="story-more-menu-item pointer" :class="{ 'is-active': storyLiked }" @click.stop.prevent="toggleStoryInteraction('like')">
          <span class="story-more-menu-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </span>
          <span>{{ $t('common.like') }}</span>
        </button>
        <button type="button" class="story-more-menu-item pointer" :class="{ 'is-active': storyFavorited }" @click.stop.prevent="toggleStoryInteraction('favorite')">
          <span class="story-more-menu-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
            </svg>
          </span>
          <span>{{ $t('common.favorite') }}</span>
        </button>
        <button type="button" class="story-more-menu-item pointer" @click="reportStory">
          <span class="story-more-menu-icon" aria-hidden="true">
            <svg viewBox="0 0 1024 1024" focusable="false">
              <path d="M512 0C229.235 0 0 229.23 0 512s229.235 512 512 512c282.77 0 512-229.23 512-512S794.77 0 512 0z m0 972.8C257.505 972.8 51.2 766.495 51.2 512S257.505 51.2 512 51.2 972.8 257.505 972.8 512 766.495 972.8 512 972.8z m24.35-316.897c0 10.485-11.19 18.982-24.997 18.982-13.806 0-25-8.497-25-18.982V200.349c0-10.483 11.194-18.982 25-18.982 13.807 0 24.997 8.499 24.997 18.982v455.554z m0 106.483c0 10.484-11.19 18.981-25 18.981-13.809 0-25-8.497-25-18.981 0-13.809 11.191-18.981 25-18.981 13.809-0.001 25 8.497 25 18.981z" />
            </svg>
          </span>
          <span>{{ $t('chat.report.button') }}</span>
        </button>
        <button type="button" class="story-more-menu-item pointer" @click="shareStoryCharacter">
          <span class="story-more-menu-icon" aria-hidden="true">
            <svg viewBox="0 0 1233 1024" focusable="false">
              <path d="M106.73 963.912a21.561 21.561 0 0 1-7.037-0.795 49.478 49.478 0 0 1-42.101-54.584C81.763 681.57 162.108 513.958 295.449 409.214A624.886 624.886 0 0 1 656.49 283.647l29.619-1.532V120.688c0-63.947 58.5-77.962 89.65-46.812l364.162 370.404a90.218 90.218 0 0 1-2.326 141.852l-354.8 361.041a55.152 55.152 0 0 1-96.46-38.186V736.21h-36.654c-133.34 0-375.85 26.498-502.95 205.118a43.974 43.974 0 0 1-39.718 22.696z" />
            </svg>
          </span>
          <span>{{ $t('role.shareCharacter') }}</span>
        </button>
      </div>
    </header>

    <div class="story-main-layout">
      <story-character-rail
      v-if="characters.length"
      :characters="characters"
      :active-index="windowIndex"
      :is-loading-more="isLoadingMore"
      @select="selectCharacter"
      @scroll="onRailScroll"
    />

    <!-- 竖屏全屏视频流：一屏一个角色，上下滑动切换 -->
    <div
      ref="feedRef"
      class="story-feed"
      @scroll.passive="onScroll"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    >
      <story-feed-item
        v-for="(character, index) in characters"
        :key="character._id"
        class="feed-item"
        :character="character"
        :active="!setupCharacter && index === playIndex"
        :mount-video="!setupCharacter && (mediaWindowOpen ? isNormalMediaIndex(index) : isInitialMediaIndex(index))"
        :mount-image="mediaWindowOpen ? isNormalMediaIndex(index) : isInitialMediaIndex(index)"
        :preload-video="!setupCharacter && index === windowIndex"
        :muted="isMuted"
        :show-swipe-hint="showSwipeHint && index === 0"
        @media-ready="openMediaWindow"
        @start="onStart"
      />

      <!-- 末尾：到底 或者 翻页失败后的重试 -->
      <div v-if="characters.length && (!hasMore || tailError)" class="feed-item story-tail">
        <template v-if="tailError">
          <div class="story-tail-text">{{ $t('story.loadFailed') }}</div>
          <button class="story-pill-btn pointer" type="button" @click="retry">
            {{ $t('story.retry') }}
          </button>
        </template>
        <div v-else class="story-tail-text">{{ $t('story.noMore') }}</div>
      </div>
    </div>

    <aside v-if="characters.length" class="story-overview" :style="overviewStyle" aria-live="polite">
      <div v-if="activeCharacter" class="story-overview-header">
        <div class="story-overview-avatar-wrap">
          <span v-if="!avatarThumbSrc && avatarLoading" class="story-overview-avatar-loading" aria-label="Loading"></span>
          <img
            v-if="avatarThumbSrc"
            class="story-overview-avatar story-overview-avatar-thumb"
            :class="{ 'is-hidden': avatarFinalLoaded }"
            :src="avatarThumbSrc"
            alt=""
            @load="onAvatarThumbnailLoad"
            @error="onAvatarThumbnailError"
          />
          <img
            v-if="avatarFinalSrc"
            class="story-overview-avatar story-overview-avatar-final"
            :class="{ 'is-loaded': avatarFinalLoaded }"
            :src="avatarFinalSrc"
            alt=""
            @load="onAvatarLoad"
            @error="onAvatarError"
          />
        </div>
        <div class="story-overview-heading">
          <h1>
            {{ activeCharacter.name || activeCharacter.original_name }}
            <span
              v-if="activeCharacter.gender"
              class="character-gender-icon story-overview-gender"
              :class="genderClass(activeCharacter.gender)"
              :style="{ '--gender-icon-image': `url('${genderImg(activeCharacter.gender)}')` }"
              role="img"
              aria-label="Gender"
            ></span>
          </h1>
          <p v-if="activeCharacter.chat_count" class="story-overview-stats">
            {{ $t('story.conversationCount', { count: formatChatCount(activeCharacter.chat_count) }) }}
          </p>
          <p v-else>{{ $t('story.settings') }}</p>
        </div>
      </div>

      <div v-if="activeCharacter" class="story-overview-body">
        <!-- <div class="story-overview-tag">{{ $t('story.setupTitle') }}</div> -->
        <!-- <h2>{{ activeCharacter.name || activeCharacter.original_name }}</h2> -->
        <div v-if="activePersonality.length" class="story-overview-chips">
          <span v-for="tag in activePersonality" :key="tag">{{ tag }}</span>
        </div>
        <section v-if="activeCharacter.bio" class="story-overview-section story-overview-section--bio">
          <h3>
            <span class="story-overview-icon story-overview-icon--bio" aria-hidden="true">✦</span>
            <span>{{ $t('story.bioLabel') }}</span>
          </h3>
          <p>{{ activeCharacter.bio }}</p>
        </section>
        <section v-if="activeCharacter.greeting" class="story-overview-section story-overview-section--greeting">
          <h3>
            <span class="story-overview-icon story-overview-icon--greeting" aria-hidden="true"></span>
            <span>{{ $t('story.greetingLabel') }}</span>
          </h3>
          <p>{{ activeCharacter.greeting }}</p>
        </section>
        <!-- <section v-if="activeCharacter.description" class="story-overview-section">
          <h3>{{ $t('story.descriptionLabel') }}</h3>
          <p>{{ activeCharacter.description }}</p>
        </section> -->
      </div>

      <button
        v-if="activeCharacter"
        class="story-overview-enter pointer"
        type="button"
        :disabled="startingUuid === activeCharacter.uuid"
        @click="onStart(activeCharacter)"
      >
        {{ $t('story.enterTheater') }}
      </button>
    </aside>
    </div>
    <div v-if="status !== 'ready'" class="story-state">
      <img v-if="status === 'loading'" class="story-state-loading" src="@/assets/pic/loading.svg" alt="" />
      <template v-else>
        <div class="story-state-text">
          {{ status === 'empty' ? $t('story.empty') : $t('story.loadFailed') }}
        </div>
        <button class="story-pill-btn pointer" type="button" @click="retry">
          {{ $t('story.retry') }}
        </button>
      </template>
    </div>

    <!-- 浏览器禁止非静音自动播放，所以一律静音起播，声音由这里手动打开 -->
    <!-- <button
      v-if="!setupCharacter"
      class="story-icon-btn story-mute-btn pointer"
      type="button"
      :title="isMuted ? $t('story.unmute') : $t('story.mute')"
      :aria-label="isMuted ? $t('story.unmute') : $t('story.mute')"
      @click="toggleMute"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
        <path
          v-if="isMuted"
          d="M16.5 9.5l5 5M21.5 9.5l-5 5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
        />
        <path
          v-else
          d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
        />
      </svg>
    </button> -->

    <Teleport to="body">
      <div v-if="showReportDialog" class="story-report-mask" @click.self="closeReportDialog">
        <section class="story-report-dialog" role="dialog" aria-modal="true" :aria-label="$t('chat.report.title')">
          <header class="story-report-header">
            <button type="button" class="story-report-back pointer" :aria-label="$t('common.back')" @click="closeReportDialog">‹</button>
            <h2>{{ $t('chat.report.title') }}</h2>
          </header>
          <div class="story-report-body">
            <div class="story-report-label">
              {{ $t('chat.report.contentLabel') }}
              <span class="story-report-required" aria-hidden="true">*</span>
            </div>
            <div class="story-report-tags">
              <button
                v-for="tag in reportTags"
                :key="tag"
                type="button"
                class="story-report-tag pointer"
                :class="{ active: selectedReportTags.includes(tag) }"
                @click="toggleReportTag(tag)"
              >
                {{ $t(`chat.report.tags.${tag}`) }}
              </button>
            </div>
            <div class="story-report-label">
              {{ $t('chat.report.descriptionLabel') }}
              <span class="story-report-required" aria-hidden="true">*</span>
            </div>
            <textarea
              v-model="reportDescription"
              class="story-report-description"
              :placeholder="$t('chat.report.descriptionPlaceholder')"
            ></textarea>
            <div class="story-report-label">
              {{ $t('chat.report.emailLabel') }}
              <span class="story-report-required" aria-hidden="true">*</span>
            </div>
            <input
              v-model="reportEmail"
              class="story-report-email"
              type="email"
              required
              :placeholder="$t('chat.report.emailPlaceholder')"
            />
          </div>
          <button type="button" class="story-report-submit pointer" :disabled="reportSubmitting" @click="submitReportForm">
            {{ reportSubmitting ? $t('chat.report.submitting') : $t('chat.report.submit') }}
          </button>
        </section>
      </div>
    </Teleport>

    <!-- overlay：全屏页里侧栏在所有宽度下都当抽屉用，不常驻占掉 200px -->
    <side-menu v-model="isShowSide" overlay></side-menu>

    <!-- 设定弹窗：拿到会话后自己跳到 /story/scene -->
    <story-setup-dialog
      v-if="setupCharacter"
      :character="setupCharacter"
      :auto-enter="isDesktop"
      @close="setupCharacter = null"
    ></story-setup-dialog>
  </div>
</template>

<script setup>
import { logEvent } from '@/utils/logger'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { ref, reactive, computed, watch, nextTick, onActivated, onDeactivated, onMounted, onUnmounted } from 'vue'
import { storeToRefs } from 'pinia'
import { ElMessage } from 'element-plus'
import { useMediaQuery } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import StoryFeedItem from './StoryFeedItem.vue'
import StoryCharacterRail from './StoryCharacterRail.vue'
import StorySetupDialog from './StorySetupDialog.vue'
import { useStoryFeed } from './useStoryFeed'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { findLatestStorySessionByCharacter, resolveStoryScope } from '@/utils/story/storySessionRepository'
import { ensurePersonaBeforeStory } from '@/utils/persona'
import { submitReport } from '@/utils/api'
import {
  applyPendingInteractionIntent,
  clearInteractionIntent,
  ensureInteractionHydrated,
  markInteractionIntent,
  subscribeInteractionChanges,
  submitCharacterInteraction
} from '@/shared/characterInteraction'
import STORY_BACKGROUND from '@/assets/pic/story/storybk.png'
import defaultGenderIcon from '@/assets/pic/default.png'
import maleIcon from '@/assets/pic/story/male.png'
import femaleIcon from '@/assets/pic/story/female.png'
import nonBinaryIcon from '@/assets/pic/story/non-binary.png'
useSetFontSize({ min: 16, rem: 0, vw: 0, max: 16 })
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const mainStore = useMainStore()
const setStore = settingStore()
const { user } = storeToRefs(mainStore)

const isShowSide = ref(false)
const isMoreOpen = ref(false)
const storyInteractionPending = reactive({ like: false, favorite: false })
const storyInteractionTargets = reactive({ like: null, favorite: null })
// 当前打开设定弹窗的角色；null 表示弹窗关闭
const setupCharacter = ref(null)
// 正在查历史会话的角色 uuid：防止连点开多个弹窗 / 重复请求
const startingUuid = ref('')

const {
  feedRef,
  characters,
  status,
  hasMore,
  tailError,
  isLoadingMore,
  windowIndex,
  playIndex,
  isMuted,
  rememberCurrentPosition,
  restoreCurrentPosition,
  restorePositionForCharacter,
  retry,
  onScroll,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  toggleMute,
  selectIndex,
  onRailScroll
} = useStoryFeed()

const isDesktop = useMediaQuery('(min-width: 768px)')
// 探索提示只给每个用户第一次进入 Story 流时看一次，跨页面/刷新保留已提示状态。
const STORY_SWIPE_HINT_SEEN_KEY = 'story-swipe-hint-seen'
const getSwipeHintStorageKey = () => {
  let userId = String(user.value?.user_id || '').trim()
  if (!userId) {
    try { userId = String(localStorage.getItem('currentUserId') || '').trim() } catch {}
  }
  return `${STORY_SWIPE_HINT_SEEN_KEY}:${userId || 'anonymous'}`
}
const hasSeenSwipeHint = () => {
  try { return localStorage.getItem(getSwipeHintStorageKey()) === '1' } catch { return false }
}
const markSwipeHintSeen = () => {
  try { localStorage.setItem(getSwipeHintStorageKey(), '1') } catch {}
}
// 只有「进入 Story 流并重新获取首批数据」才显示提示；向下翻页加载更多不重新显示。
const shouldShowSwipeHintAfterLoad = ref(!hasSeenSwipeHint())
const showSwipeHint = ref(false)

// 首批数据加载完成（loading → ready）时才把提示放出来：
// 仅初始化时走这里；向下翻页加载更多不会改 status。
watch(status, (next, previous) => {
  if (next !== 'ready' || previous === 'ready' || !shouldShowSwipeHintAfterLoad.value) return
  shouldShowSwipeHintAfterLoad.value = false
  showSwipeHint.value = characters.value.length > 0
  if (showSwipeHint.value) markSwipeHintSeen()
})

// 从第一张滑到下一张就不再提示；回到第一张也不重新出现。
watch(windowIndex, (index, previousIndex) => {
  if (previousIndex === 0 && index > 0) showSwipeHint.value = false
})

const activeCharacter = computed(() => characters.value[playIndex.value] || null)
const readInteractionBoolean = (character, keys) => {
  for (const key of keys) {
    const value = character?.[key]
    if (typeof value === 'boolean') return value
    if (value === 1 || value === '1' || value === 'true') return true
    if (value === 0 || value === '0' || value === 'false') return false
  }
  return false
}
const characterIdOf = (character) => String(
  character?.uuid || character?.character_id || character?._id || ''
)
// 点赞 / 收藏状态按角色缓存：Story 流上下滑动会切换 activeCharacter，
// 不能每次切换都从接口字段重新初始化，否则用户滑走再滑回来高亮就丢了。
const interactionStates = reactive(new Map())
const getInteractionState = (character) => {
  const id = characterIdOf(character)
  if (!id) return { liked: false, favorited: false }
  let state = interactionStates.get(id)
  if (!state) {
    const base = applyPendingInteractionIntent({
      characterId: id,
      liked: readInteractionBoolean(character, ['is_like', 'liked', 'isLiked']),
      favorited: readInteractionBoolean(character, ['is_favorite', 'favorited', 'isFavorited'])
    })
    state = { liked: base.liked, favorited: base.favorited }
    interactionStates.set(id, state)
  }
  return state
}
const storyLiked = computed(() => getInteractionState(activeCharacter.value).liked)
const storyFavorited = computed(() => getInteractionState(activeCharacter.value).favorited)
let stopInteractionSubscription = () => {}
const refreshInteractionStates = () => {
  interactionStates.clear()
  getInteractionState(activeCharacter.value)
}
const hydrateStoryInteractions = () => {
  const userId = String(user.value?.user_id || '')
  void ensureInteractionHydrated(userId).then(refreshInteractionStates)
}
onMounted(() => {
  hydrateStoryInteractions()
  stopInteractionSubscription = subscribeInteractionChanges(changedUserId => {
    if (changedUserId === String(user.value?.user_id || '')) refreshInteractionStates()
  })
})
onActivated(hydrateStoryInteractions)
onUnmounted(() => stopInteractionSubscription())
const toggleStoryInteraction = async(type) => {
  const character = activeCharacter.value
  const characterId = characterIdOf(character)
  if (!characterId) return

  const state = getInteractionState(character)
  const isLike = type === 'like'
  const field = isLike ? 'liked' : 'favorited'
  const active = !state[field]
  state[field] = active
  const token = markInteractionIntent(characterId, type, active)

  if (storyInteractionPending[type]) {
    storyInteractionTargets[type] = { characterId, state, field, active, token }
    return
  }

  storyInteractionPending[type] = true
  let current = { characterId, state, field, active, token }
  try {
    while (current) {
      const result = await submitCharacterInteraction({
        type,
        active: current.active,
        characterId: current.characterId
      })
      const target = storyInteractionTargets[type]
      storyInteractionTargets[type] = null

      if (!result.ok) {
        clearInteractionIntent(current.characterId, type, current.token)
        current.state[current.field] = !current.active
        if (target) {
          clearInteractionIntent(target.characterId, type, target.token)
          target.state[target.field] = !current.active
        }
        break
      }

      // 第二次点击已经把状态切回去了，继续发送取消请求。
      if (target && target.characterId === current.characterId && target.active !== current.active) {
        current = target
        continue
      }
      break
    }
  } finally {
    storyInteractionPending[type] = false
  }
}
const reportStory = () => {
  isMoreOpen.value = false
  openReportDialog()
}
const copyText = async(text) => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // 非安全上下文（http 局域网地址）会走到下面的兜底复制。
    }
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(textarea)
    return copied
  } catch {
    return false
  }
}
const shareStoryCharacter = async() => {
  const characterId = String(
    activeCharacter.value?.uuid || activeCharacter.value?.character_id || activeCharacter.value?._id || ''
  )
  if (!characterId) {
    ElMessage.warning(t('common.unexpectedErrorTryLater'))
    return
  }
  // 分享链接固定为「域名 + /character/{uuid}」，不带语言前缀，方便外部分享。
  const shareUrl = new URL(`/character/${encodeURIComponent(characterId)}`, window.location.origin).href
  isMoreOpen.value = false
  const copied = await copyText(shareUrl)
  if (copied) ElMessage.success(t('chat.copySuccess'))
  else ElMessage({ message: shareUrl, duration: 5000, showClose: true })
}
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
const REPORT_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const showReportDialog = ref(false)
const selectedReportTags = ref([])
const reportDescription = ref('')
const reportEmail = ref('')
const reportSubmitting = ref(false)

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
    selectedReportTags.value = selectedReportTags.value.filter((item) => item !== tag)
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
      userId: user.value?.user_id || '',
      character_uuid: activeCharacter.value?.uuid || '',
      title: selectedReportTags.value.map((tag) => t(`chat.report.tags.${tag}`)).join(', '),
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
  } finally {
    reportSubmitting.value = false
  }
}

const genderImg = (value) => {
  const gender = String(value || '').toLowerCase()
  return {
    male: maleIcon,
    female: femaleIcon,
    'non-binary': nonBinaryIcon
  }[gender] || defaultGenderIcon
}
const genderClass = (value) => {
  const gender = String(value || '').toLowerCase()
  return gender === 'male' ? 'is-male' : gender === 'female' ? 'is-female' : gender === 'non-binary' ? 'is-non-binary' : 'is-default'
}
const formatChatCount = (value) => {
  const count = Number(value)
  if (!Number.isFinite(count) || count <= 0) return ''
  if (count >= 1000000) return `${(count / 1000000).toFixed(1).replace(/\.0$/, '')}M`
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}K`
  return String(count)
}
const overviewStyle = computed(() => {
  const source = activeCharacter.value?.cover || activeCharacter.value?.thumbnail_cover || activeCharacter.value?.avatar || ''
  return source ? { '--story-overview-bg': `url("${source}")` } : {}
})
const selectCharacter = (characterId) => {
  selectIndex(characterId)
}
const isInitialMediaIndex = (index) => index === windowIndex.value || index === windowIndex.value + 1
const isNormalMediaIndex = (index) => Math.abs(index - windowIndex.value) <= 2
const avatarLoading = ref(true)
const avatarThumbSrc = ref('')
const avatarFinalSrc = ref('')
const avatarFinalLoaded = ref(false)

const syncAvatarSources = (character) => {
  const thumbnail = String(character?.thumbnail_cover || '')
  const fallback = String(character?.avatar || character?.cover || '')
  avatarThumbSrc.value = thumbnail
  avatarFinalSrc.value = thumbnail ? '' : fallback
  avatarFinalLoaded.value = false
  // 有缩略图时直接展示缩略图，不等待 avatar；没有缩略图才显示兜底资源的 loading。
  avatarLoading.value = !thumbnail && Boolean(fallback)
}
const getAvatarFallback = () => String(
  activeCharacter.value?.avatar || activeCharacter.value?.cover || ''
)
const onAvatarThumbnailLoad = () => {
  const fallback = getAvatarFallback()
  avatarLoading.value = false
  if (fallback && fallback !== avatarThumbSrc.value) {
    avatarFinalSrc.value = fallback
    avatarFinalLoaded.value = false
  }
}
const onAvatarThumbnailError = () => {
  avatarThumbSrc.value = ''
  avatarFinalSrc.value = getAvatarFallback()
  avatarFinalLoaded.value = false
  avatarLoading.value = Boolean(avatarFinalSrc.value)
}
const onAvatarLoad = () => {
  avatarFinalLoaded.value = true
  avatarLoading.value = false
}
const onAvatarError = () => {
  const current = avatarFinalSrc.value
  const fallback = String(activeCharacter.value?.cover || '')
  if (current !== fallback && fallback) {
    avatarFinalSrc.value = fallback
    avatarFinalLoaded.value = false
    avatarLoading.value = true
    return
  }
  avatarFinalLoaded.value = false
  avatarLoading.value = false
}

watch(activeCharacter, syncAvatarSources, { immediate: true })

const preloadedAvatarUrls = new Set()
const preloadAdjacentAvatars = (centerIndex) => {
  const start = Math.max(0, centerIndex - 2)
  const end = Math.min(characters.value.length - 1, centerIndex + 2)
  for (let index = start; index <= end; index += 1) {
    const character = characters.value[index]
    const sources = [character?.thumbnail_cover, character?.avatar, character?.cover]
    for (const source of sources) {
      const url = String(source || '')
      if (!url || preloadedAvatarUrls.has(url)) continue
      preloadedAvatarUrls.add(url)
      const image = new Image()
      image.decoding = 'async'
      image.src = url
    }
  }
}
watch([windowIndex, () => characters.value.length], ([index]) => {
  preloadAdjacentAvatars(index)
}, { immediate: true })

const activePersonality = computed(() => {
  const personality = activeCharacter.value?.personality
  return Array.isArray(personality) ? personality.filter(Boolean) : []
})

// 从故事流进入剧场时保存角色 ID，而不是只保存索引；这样即使滚动吸附尚未完成，
// 返回时也能精确回到用户刚点击的那一个 Story。
const pendingReturnCharacterId = ref('')
const mediaWindowOpen = ref(false)

const openMediaWindow = () => {
  mediaWindowOpen.value = true
}

const rememberStoryPosition = () => {
  rememberCurrentPosition()
  const currentCharacter = characters.value[playIndex.value]
  if (currentCharacter) mainStore.setStoryReturnCharacter(currentCharacter)
}

const isStoryRoute = (routeLike) => ['story', 'story-scene'].includes(String(routeLike?.name || ''))
const isValidStoryFeedReturn = (path) => {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return false
  const resolved = router.resolve(path)
  if (!resolved.matched.length || isStoryRoute(resolved)) return false
  if (resolved.name === 'chat' && resolved.query.storySessionId) return false
  return true
}
const onStoryBack = () => {
  const returnTo = mainStore.consumeStoryFeedReturnTo()
  if (isValidStoryFeedReturn(returnTo)) {
    mainStore.resetStorySceneSessions()
    router.replace(returnTo)
    return
  }
  mainStore.resetStorySceneSessions()
  router.replace({
    name: 'home',
    params: route.params.lang ? { lang: route.params.lang } : {}
  })
}

// Story 流首次从外部页面进入时保存入口；Story 内部切换不覆盖它。
watch(() => route.name, (name, previousName) => {
  if (name !== 'story' || isStoryRoute({ name: previousName })) return
  const previousPath = window.history.state?.back
  if (isValidStoryFeedReturn(previousPath)) mainStore.setStoryFeedReturnTo(previousPath)
  else if (!previousName) mainStore.clearStoryFeedReturnTo()
})

// 路由切换时组件可能还未进入 KeepAlive 的 deactivated 阶段；
// 先在 Story 仍可见时记录一次，避免外部页面回来后丢失最后角色。
watch(() => route.name, (name, previousName) => {
  if (previousName === 'story' && name !== 'story') rememberStoryPosition()
})

const pauseFeedVideos = () => {
  rememberStoryPosition()
  feedRef.value?.querySelectorAll('video').forEach((video) => {
    video.pause()
  })
}
const resumeActiveVideo = () => {
  const item = feedRef.value?.querySelectorAll('.feed-item')[playIndex.value]
  const video = item?.querySelector('video')
  if (!video) return
  video.muted = isMuted.value
  void video.play().catch(() => {
    // 浏览器策略或视频尚未 ready 时，StoryFeedItem 的媒体事件会再次尝试播放。
  })
}
onDeactivated(pauseFeedVideos)
onActivated(async() => {
  // 激活时先等 KeepAlive 完成 DOM 恢复和布局，否则 clientHeight 可能还是 0，
  // restoreCurrentPosition 会无法计算，下一次布局稳定后再恢复。
  await nextTick()
  const restore = (attempt = 0) => {
    if (feedRef.value?.clientHeight) {
      restoreStoryPosition()
      return
    }
    if (attempt < 10) requestAnimationFrame(() => restore(attempt + 1))
  }
  requestAnimationFrame(() => restore())
})

watch(status, (next) => {
  if (next === 'ready' && route.name === 'story') restoreStoryPosition()
})

const restoreStoryPosition = () => {
  // 首批数据还没回来时不能消费返回角色；否则 fetchNext 无法把它插到列表首位。
  const feed = feedRef.value
  if (!characters.value.length || !feed?.clientHeight) return false

  // 外部页面返回时优先按离开前记录的角色 ID 定位，数字索引可能因布局恢复或列表变化失效。
  const pendingCharacterId = pendingReturnCharacterId.value
  pendingReturnCharacterId.value = ''
  const returnedCharacter = mainStore.consumeStoryReturnCharacter()
  const returnedCharacterId = String(returnedCharacter?.uuid || returnedCharacter?._id || '')
  const characterId = pendingCharacterId || returnedCharacterId
  const restored = characterId ? restorePositionForCharacter(characterId) : false
  if (!restored) restoreCurrentPosition()
  onScroll()
  requestAnimationFrame(resumeActiveVideo)
  return true
}

const goToScene = (sessionId) => router.push({
  name: 'story-scene',
  params: route.params.lang ? { lang: route.params.lang } : {},
  query: { sessionId }
})

// 剧场首屏的大图就是角色的 cover（头像是 avatar）。点击时先预热，
// 打开设定弹窗 / 切到剧场时浏览器能直接命中缓存，不用从零握手再等下载。
const preloadStoryMedia = (character) => {
  const sources = [...new Set([character?.cover, character?.avatar].filter(Boolean))]
  sources.forEach((src) => {
    const img = new Image()
    img.decoding = 'async'
    img.src = src
  })
}

// 点「開始你的故事」：桌面端有历史会话就直接恢复、没有才开设定弹窗；
// 手机端一律先跳「进入剧场」简介页，用户点「進入劇場」后再进场
//（有历史会话也由简介页那一步去恢复，不再直接跳过简介）。
const onStart = async(character) => {
  if (!character?.uuid || startingUuid.value) return
  startingUuid.value = character.uuid
  try {
    // 点了「开始你的故事」就等于已经会操作这一屏了，提示不再出现
    showSwipeHint.value = false
    pendingReturnCharacterId.value = String(character.uuid || character._id || '')
    preloadStoryMedia(character)
    logEvent('click_story_start', { character: character.uuid })

    // 进场前先确认昵称/人设：没有就弹「填昵称 / 创建人设」，设置完成后再继续。
    // 必须放在建会话之前 —— 否则会先白调一次 chat 再补资料。
    const canEnter = await ensurePersonaBeforeStory({
      userId: user.value?.user_id,
      character,
      owner: 'feed'
    })
    if (!canEnter) return

    // 从界面 1 开启新一轮故事链，不能沿用上一轮 A/B/C/D 的返回栈
    mainStore.resetStorySceneSessions()
    if (!isDesktop.value) {
      setupCharacter.value = character
      return
    }
    const scope = resolveStoryScope(user.value?.user_id)
    const latest = await findLatestStorySessionByCharacter(scope, character.uuid, character._id)
    if (latest?.sessionId) {
      logEvent('story_resume_from_feed', { character: character.uuid, conversation: latest.conversationId || '' })
      goToScene(latest.sessionId)
      return
    }
    setupCharacter.value = character
  } catch (err) {
    // 读取历史失败时不能当成「没有历史」直接建新会话 —— 那样会凭空多出一个会话。
    console.error('查询剧场历史失败:', err)
    ElMessage({ showClose: true, message: t('story.historyLoadFailed'), type: 'error' })
  } finally {
    startingUuid.value = ''
  }
}

// 补完昵称/人设后，继续刚才被拦下的进入流程
watch(() => setStore.personaNicknameSavedAt, (value, oldValue) => {
  if (!value || value === oldValue) return
  if (setStore.pendingStoryEntryOwner !== 'feed') return
  const pending = setStore.pendingStoryCharacter
  if (!pending) return
  if (String(setStore.pendingStoryCharacterId) !== String(pending.uuid || pending._id || '')) return
  setStore.pendingStoryCharacter = null
  setStore.pendingStoryCharacterId = ''
  setStore.pendingStoryEntryOwner = ''
  // 用户已经离开故事流：不续跳（keep-alive 下这个 watcher 仍然活着）
  if (route.name !== 'story') return
  void onStart(pending)
})
</script>

<style lang="scss" scoped>
  .story-page {
    // 刻意不用 inset: 0：top 和 bottom 同时存在时 fixed 元素按 layout 视口（≈100vh）
    // 解析，移动端地址栏会盖住每屏底部一截。height: 100dvh 才跟着动态视口走。
    box-sizing: border-box;
    min-width: 0;
    min-height: 0;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 100vh;
    height: 100dvh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: var(--story-background-image) center / cover no-repeat;
    color: #fff;

    .story-main-layout {
      gap:10px;
      margin-right: 10px;
      display: flex;
      flex: 1 1 auto;
      min-width: 0;
      min-height: 0;
      box-sizing: border-box;
      // 桌面端内容区上下留白；手机端在下面的 max-width 媒体查询里清零，让媒体铺满
      padding: 2rem 0;
      overflow: hidden;
    }

    .story-overview {
      display: none;
    }

    .story-feed {
      height: 100%;
      overflow-y: scroll;
      overflow-x: hidden;
      scroll-snap-type: y mandatory;
      // 不把滚动冒泡给 <html>，顺带挡掉 Chrome/Android 的下拉刷新
      overscroll-behavior-y: contain;
      // 必须是 pan-y：写成 none 会让浏览器交出自己的纵向滚动，
      // 惯性、回弹、被系统弹窗打断后的恢复就全得手写
      touch-action: pan-y;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      user-select: none;
      -webkit-user-select: none;

      &::-webkit-scrollbar {
        display: none;
      }

      .feed-item {
        position: relative;
        // 等于容器 clientHeight，所以 scrollTop / clientHeight 是精确的整数下标
        height: 100%;
        scroll-snap-align: start;
        // 一次手势只过一个角色（Firefox 不支持，会连跳，先接受）
        scroll-snap-stop: always;
        overflow: hidden;
      }
    }

    .story-tail {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: calc(16 / 16 * 1rem);
      background: #000;

      .story-tail-text {
        font-size: calc(15 / 16 * 1rem);
        color: rgba(255, 255, 255, 0.6);
      }
    }

    .story-state {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 3;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: calc(16 / 16 * 1rem);
      background: #000;

      .story-state-loading {
        width: calc(40 / 16 * 1rem);
        height: calc(40 / 16 * 1rem);
      }

      .story-state-text {
        font-size: calc(15 / 16 * 1rem);
        color: rgba(255, 255, 255, 0.6);
      }
    }

    .story-pill-btn {
      height: calc(40 / 16 * 1rem);
      padding: 0 calc(22 / 16 * 1rem);
      border-radius: 999px;
      border: 1px solid rgba(255, 239, 99, 0.55);
      background: rgba(20, 20, 39, 0.55);
      color: #ffef63;
      font-size: calc(15 / 16 * 1rem);
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.2s ease, border-color 0.2s ease;

      &:hover {
        background: rgba(20, 20, 39, 0.75);
        border-color: #ffef63;
      }
    }

    // 桌面端：Header 占据独立一行，下面才是三栏内容
    .story-topbar {
      position: relative;
      top: auto;
      left: auto;
      right: auto;
      flex: 0 0 auto;
      width: 100%;
      height: calc(64px + env(safe-area-inset-top, 0px));
      box-sizing: border-box;
      z-index: 80;
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: calc(64px + env(safe-area-inset-top, 0px));
      padding: env(safe-area-inset-top, 0px) calc(16 / 16 * 1rem) 0;
      pointer-events: none;
      background: transparent;
    }

    .story-topbar-leading {
      display: flex;
      align-items: center;
      gap: 0.7rem;
      pointer-events: auto;
    }

    .story-topbar-back {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 2.75rem;
      height: 2.75rem;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: rgba(255, 255, 255, 0.92);
      cursor: pointer;
      transition: color 0.2s ease, background-color 0.2s ease;

      svg {
        width: 1.65rem;
        height: 1.65rem;
      }

      &:hover,
      &:focus-visible {
        background: rgba(255, 255, 255, 0.08);
        color: #ffef63;
        outline: none;
      }
    }

    .story-topbar-title {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      color: #fff;
      font-size: clamp(1.1rem, 1.8vw, 1.45rem);
      font-weight: 700;
      letter-spacing: 0.02em;
      text-shadow: 0 0.15rem 0.7rem rgba(0, 0, 0, 0.35);
    }

    .story-topbar-spark {
      color: #c888ff;
      font-size: 1.3em;
      filter: drop-shadow(0 0 0.45rem rgba(195, 117, 255, 0.9));
    }

    .story-more-menu {
      position: absolute;
      top: calc(100% - 0.25rem);
      right: calc(12 / 16 * 1rem);
      z-index: 90;
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      width: 10rem;
      padding: 0.45rem;
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 0.85rem;
      background: rgba(20, 12, 35, 0.94);
      box-shadow: 0 0.8rem 2rem rgba(0, 0, 0, 0.35);
      backdrop-filter: blur(14px);
      pointer-events: auto;
      &:dir(rtl) {
        right: auto;
        left: calc(12 / 16 * 1rem);
      }
    }

    .story-more-menu-item {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      width: 100%;
      min-height: 2.25rem;
      padding: 0 0.65rem;
      border: 0;
      border-radius: 0.55rem;
      background: transparent;
      color: rgba(255, 255, 255, 0.84);
      font: inherit;
      font-size: 0.85rem;
      text-align: left;
      cursor: pointer;

      &.is-active {
        background: rgba(190, 116, 255, 0.18);
        color: #ffef63;

        .story-more-menu-icon svg {
          fill: currentColor;
        }
      }

      &:focus {
        outline: none;
      }

      &:focus-visible {
        outline: 2px solid rgba(255, 239, 99, 0.8);
        outline-offset: -2px;
      }

      @media (hover: hover) {
        &:hover {
          background: rgba(190, 116, 255, 0.18);
          color: #ffef63;
          outline: none;
        }
      }
    }

    .story-more-menu-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 1.1rem;
      width: 1.1rem;
      height: 1.1rem;
      color: currentColor;
      line-height: 1;

      svg {
        display: block;
        width: 1rem;
        height: 1rem;
        fill: currentColor;
        stroke: none;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-width: 0;
      }
    }

    // z-index 80：低于侧栏遮罩(90)和侧栏本体(99)，
    // 顶部控件只负责导航，不参与 feed 的拖拽手势
    .story-icon-btn {
      position: absolute;
      z-index: 80;
      width: calc(40 / 16 * 1rem);
      height: calc(40 / 16 * 1rem);
      padding: 0;
      border-radius: 50%;
      // 描边是为了在明亮画面上也有轮廓：只靠半透明底，遇到白墙这种背景会糊掉
      border: 1px solid rgba(255, 255, 255, 0.25);
      background: rgba(0, 0, 0, 0.5);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      cursor: pointer;
      transition: background-color 0.2s ease;

      &:hover {
        background: rgba(0, 0, 0, 0.65);
      }

      img,
      svg {
        width: 55%;
        height: 55%;
        object-fit: contain;
      }
    }

    .story-menu-btn {
      top: calc(env(safe-area-inset-top, 0px) + 12 / 16 * 1rem);
      left: calc(12 / 16 * 1rem);

      &:dir(rtl) {
        left: auto;
        right: calc(12 / 16 * 1rem);
      }
    }

    .story-more-btn {
      pointer-events: auto;
      top: calc(env(safe-area-inset-top, 0px) + 12 / 16 * 1rem);
      right: calc(12 / 16 * 1rem);

      &:dir(rtl) {
        right: auto;
        left: calc(12 / 16 * 1rem);
      }
    }

    .story-mute-btn {
      top: calc(env(safe-area-inset-top, 0px) + 12 / 16 * 1rem);
      right: calc(12 / 16 * 1rem);

      &:dir(rtl) {
        right: auto;
        left: calc(12 / 16 * 1rem);
      }
    }

    // 手机端：Header 悬浮在媒体上方，角色图片/视频铺满整个屏幕
    @media (max-width: 767.98px) {
      .story-topbar {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        background: linear-gradient(to bottom, rgba(8, 6, 16, 0.55), transparent);
      }

      .story-main-layout {
        padding: 0;
        margin-right: 0;
      }

      .story-feed {
        flex: 1 1 auto;
        width: 100%;
        min-width: 0;
      }
    }
  }

  @media (min-width: 768px) {
    .story-feed {
      width: 30%;
      flex: 0 0 30%;
      height: auto;
      align-self: stretch;
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
      overflow-y: scroll;
      overflow-x: hidden;
      border-radius: 1.2rem;
      background: rgba(5, 5, 9, 0.68);
    }

    .story-page .story-overview {
      position: relative;
      display: flex;
      flex: 1 1 auto;
      width: auto;
      min-width: 0;
      min-height: 0;
      height: 100%;
      box-sizing: border-box;
      flex-direction: column;
      overflow: hidden;
      background: transparent;
      border-left: 0;
    }

    .story-overview-header {
      position: relative;
      z-index: 1;
      flex: 0 0 auto;
      min-width: 0;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: calc(12 / 16 * 1rem);
      padding: calc(22 / 16 * 1rem) calc(28 / 16 * 1rem);
      background: transparent;
    }

      .story-overview-avatar {
        width: calc(56 / 16 * 1rem);
        height: calc(56 / 16 * 1rem);
        flex: 0 0 auto;
        border-radius: 50%;
        object-fit: cover;
        border: 1px solid rgba(255, 255, 255, 0.28);
      }

      .story-overview-avatar-thumb {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 153.85%;
        object-position: top;
        object-fit: cover;
        border: 0;
        clip-path: none;
        transition: opacity 0.35s ease;
      }

      .story-overview-avatar-thumb.is-hidden {
        opacity: 0;
      }

      .story-overview-avatar-final {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-position: center;
        object-fit: cover;
        opacity: 0;
        transition: opacity 0.45s ease;
      }

      .story-overview-avatar-final.is-loaded {
        opacity: 1;
      }

      .story-overview-avatar-wrap {
      position: relative;
      width: calc(56 / 16 * 1rem);
      height: calc(56 / 16 * 1rem);
      flex: 0 0 auto;
      overflow: hidden;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.28);
      background: rgba(255, 255, 255, 0.08);
    }

    .story-overview-avatar-loading {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 1.25rem;
      height: 1.25rem;
      margin: -0.625rem;
      border: 2px solid rgba(255, 255, 255, 0.28);
      border-top-color: #ffef63;
      border-radius: 50%;
      animation: story-overview-avatar-spin 0.8s linear infinite;
    }

    @keyframes story-overview-avatar-spin {
      to { transform: rotate(360deg); }
    }

    .story-overview-heading {
      min-width: 0;

      h1 {
        margin: 0;
        overflow: hidden;
        color: #fff;
        font-size: clamp(1.35rem, 2.2vw, 2rem);
        font-weight: 700;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .story-overview-gender {
        display: inline-block;
        width: 1.6rem;
        height: 1.6rem;
        margin-left: 0.45rem;
        background-color: #d5a5ff;
        background-image: var(--gender-icon-image);
        mask-image: var(--gender-icon-image);
        -webkit-mask-image: var(--gender-icon-image);
        mask-position: center;
        -webkit-mask-position: center;
        mask-repeat: no-repeat;
        -webkit-mask-repeat: no-repeat;
        mask-size: contain;
        -webkit-mask-size: contain;
        vertical-align: middle;
      }

      .story-overview-gender.is-male {
        background-color: #62a9ff;
      }

      .story-overview-gender.is-female {
        background-color: #ff82bd;
      }

      .story-overview-gender.is-non-binary {
        background-color: #68d7a5;
      }

      .story-overview-stats {
        color: rgba(255, 255, 255, 0.76);
        font-weight: 500;
      }

      p {
        margin: 0.25rem 0 0;
        color: rgba(255, 255, 255, 0.58);
        font-size: 0.9rem;
      }
    }

    .story-overview-body {
      position: relative;
      z-index: 1;
      flex: 1 1 auto;
      min-width: 0;
      min-height: 0;
      box-sizing: border-box;
      overflow-y: auto;
      padding: 0 calc(28 / 16 * 1rem) calc(18 / 16 * 1rem);
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }

      .story-overview-tag {
        display: inline-block;
        margin-bottom: 1rem;
        padding: 0.45rem 0.9rem;
        border: 1px solid rgba(255, 255, 255, 0.22);
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        color: rgba(255, 255, 255, 0.9);
      }

      h2 {
        margin: 0 0 1rem;
        color: #fff;
        font-size: clamp(22px, 1.8vw, 32px);
        overflow-wrap: anywhere;
      }
    }

    .story-overview-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.65rem;
      margin-bottom: 1.2rem;

      span {
        padding: 0.55rem 0.85rem;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.07);
        color: rgba(255, 255, 255, 0.92);
      }
    }

    .story-overview-enter {
      position: relative;
      z-index: 1;
      flex: 0 0 auto;
      box-sizing: border-box;
      max-width: 100%;
      width: calc(100% - 56px);
      min-height: calc(52 / 16 * 1rem);
      margin: 3px calc(28 / 16 * 1rem) calc(20 / 16 * 1rem);
      border: 1px solid rgba(255, 239, 99, 0.45);
      border-radius: 999px;
      background: linear-gradient(100deg, rgba(126, 58, 255, 0.92), rgba(178, 68, 255, 0.9));
      // box-shadow: 0 0.7rem 1.8rem rgba(102, 44, 220, 0.28);
      color: #fff;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;

      &:disabled {
        cursor: default;
        opacity: 0.6;
      }
    }

    .story-overview-section {
      box-sizing: border-box;
      min-width: 0;
      margin-top: 1rem;
      padding: 1rem 1.1rem;
      overflow: hidden;
      border: 1px solid rgba(194, 145, 255, 0.38);
      border-radius: 1rem;
      background: linear-gradient(135deg, rgba(103, 61, 178, 0.3), rgba(61, 31, 113, 0.24));
      box-shadow: inset 0 1px rgba(255, 255, 255, 0.08);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);

      &:first-child {
        margin-top: 0;
      }

      h3 {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin: 0 0 0.65rem;
        color: rgba(255, 255, 255, 0.92);
        font-size: 0.95rem;
        font-weight: 600;
        line-height: 1.35;
      }

      p {
        margin: 0;
        color: rgba(255, 255, 255, 0.92);
        font-size: 1rem;
        line-height: 1.7;
        overflow-wrap: anywhere;
        white-space: pre-wrap;
        word-break: break-word;
      }
    }

    .story-overview-icon {
      position: relative;
      display: inline-flex;
      flex: 0 0 1.1rem;
      width: 1.1rem;
      height: 1.1rem;
      align-items: center;
      justify-content: center;
      color: #d8b8ff;
      font-size: 1.15rem;
      line-height: 1;
      text-shadow: 0 0 0.55rem rgba(200, 136, 255, 0.7);
    }

    .story-overview-icon--greeting {
      background-color: #d8b8ff;
      mask-image: url('@/assets/pic/story/opening.png');
      -webkit-mask-image: url('@/assets/pic/story/opening.png');
      mask-position: center;
      -webkit-mask-position: center;
      mask-repeat: no-repeat;
      -webkit-mask-repeat: no-repeat;
      mask-size: contain;
      -webkit-mask-size: contain;
      text-shadow: none;
    }
  }
  @media (min-width: 768px) and (max-width: 1024px) {
    // 平板宽度下给媒体流更充足的横向空间；高度仍保持一屏一张。
    .story-feed {
      flex: 0 0 clamp(360px, 44vw, 460px);
      width: clamp(360px, 44vw, 460px);
    }

    .story-page .story-overview {
      flex: 1 1 auto;
      width: auto;
      min-width: 0;
    }

    .story-overview-header,
    .story-overview-body {
      padding-left: calc(18 / 16 * 1rem);
      padding-right: calc(18 / 16 * 1rem);
    }

    .story-overview-enter {
      width: calc(100% - 36px);
      margin-left: calc(18 / 16 * 1rem);
      margin-right: calc(18 / 16 * 1rem);
    }
  }

  .story-report-mask {
    position: fixed;
    inset: 0;
    z-index: 300;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    background: rgba(0, 0, 0, 0.68);
  }

  .story-report-dialog {
    display: flex;
    flex-direction: column;
    width: min(100%, 31rem);
    max-height: min(90dvh, 44rem);
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 1rem;
    background: #242021;
    color: #fff;
    box-shadow: 0 1.5rem 4rem rgba(0, 0, 0, 0.5);
  }

  .story-report-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.9rem 1.1rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);

    h2 {
      margin: 0;
      font-size: 1.05rem;
      font-weight: 600;
    }
  }

  .story-report-back {
    width: 2rem;
    height: 2rem;
    padding: 0;
    border: 0;
    background: transparent;
    color: #fff;
    font-size: 1.8rem;
    line-height: 1;
    cursor: pointer;
  }

  .story-report-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    padding: 1rem 1.1rem 0.4rem;
  }

  .story-report-label {
    margin-bottom: 0.5rem;
    color: rgba(255, 255, 255, 0.72);
    font-size: 0.82rem;
  }

  .story-report-required {
    margin-left: 0.2rem;
    color: #ff4d4f;
  }
  .story-report-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin-bottom: 1rem;
  }

  .story-report-tag {
    padding: 0.4rem 0.6rem;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 999px;
    background: transparent;
    color: rgba(255, 255, 255, 0.78);
    font: inherit;
    font-size: 0.75rem;
    cursor: pointer;

    &.active {
      border-color: #ffef63;
      background: rgba(255, 239, 99, 0.12);
      color: #ffef63;
    }
  }

  .story-report-description,
  .story-report-email {
    box-sizing: border-box;
    width: 100%;
    margin-bottom: 1rem;
    padding: 0.6rem;
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 0.55rem;
    outline: none;
    background: rgba(0, 0, 0, 0.2);
    color: #fff;
    font: inherit;
  }

  .story-report-description {
    min-height: 6rem;
    resize: vertical;
  }

  .story-report-submit {
    margin: 0 1.1rem 1rem;
    min-height: 2.7rem;
    border: 0;
    border-radius: 0.6rem;
    background: #ffef63;
    color: #242021;
    font: inherit;
    font-weight: 700;
    cursor: pointer;

    &:disabled {
      cursor: default;
      opacity: 0.6;
    }
  }
</style>

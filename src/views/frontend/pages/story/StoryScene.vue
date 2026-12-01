<template>
  <div ref="sceneRootRef" class="story-scene" :style="sceneRootStyle">
    <!-- 桌面端：整幕收在居中的 9:16 竖栏里，两侧用同一张图做模糊背景 -->
    <div v-if="ready && sessionRestored" class="story-scene-frame" :class="{ 'has-settings': settingsOpen }">
      <div class="story-scene-visual" @click="advanceStory">
        <video
          v-if="backgroundVideoActive && backgroundVideoSrc"
          ref="bgVideoRef"
          class="story-scene-bg"
          :src="backgroundVideoSrc"
          :poster="imageSrc"
          muted
          playsinline
          webkit-playsinline
          preload="auto"
          @ended="onBgVideoEnded"
          @error="onBgVideoError"
        ></video>
        <img v-else class="story-scene-bg" :src="imageSrc" alt="" fetchpriority="high" decoding="async" @error="onImgError" />
        <!-- 有角色视频时给一个手动播放入口：剧场默认停在封面图，点一下才播一次 -->
        <button
          v-if="canPlayBackgroundVideo && !backgroundVideoActive"
          class="story-scene-playbg story-scene-playbg--visual pointer"
          type="button"
          :aria-label="$t('aiCreation.playVideo')"
          @click.stop="playBackgroundVideo"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5v14l11-7z" fill="currentColor" />
          </svg>
        </button>
        <button
          class="story-scene-visual-back pointer"
          type="button"
          :aria-label="$t('common.close')"
          @click.stop="onBack"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>

      <div class="story-scene-content" @click="advanceStory">
        <div class="story-scene-top" @click.stop>
        <button class="story-scene-back pointer" type="button" :aria-label="$t('common.close')" @click="onBack">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <div
          class="story-scene-character-link pointer"
          role="link"
          tabindex="0"
          :aria-label="characterName"
          @click.stop="openCharacterProfile"
          @keydown.enter.stop="openCharacterProfile"
        >
          <img class="story-scene-avatar" :src="avatarSrc" alt="" decoding="async" @error="onAvatarError" />

          <div class="story-scene-names">
            <div class="story-scene-name">{{ characterName }}</div>
            <div class="story-scene-status" :class="{ 'is-writing': busy }">{{ statusText }}</div>
          </div>
        </div>

        <!-- 视觉占位：功能待定 -->
        <!-- <button
          class="story-scene-orb pointer"
          type="button"
          :aria-label="$t('story.settingsModel')"
          @click.stop="openStoryModelPanel"
        >
          <svg viewBox="0 0 24 24">
            <path d="M12 2l6 6-6 14L6 8z" fill="none" stroke="currentColor" stroke-width="1.6"
              stroke-linejoin="round" />
            <path d="M6 8h12" fill="none" stroke="currentColor" stroke-width="1.6" />
          </svg>
        </button> -->
        <button
          class="story-scene-settings-menu pointer"
          :class="{ 'is-active': settingsOpen }"
          type="button"
          :aria-label="$t('story.settings')"
          :aria-expanded="settingsOpen"
          @click.stop="onSettingsTap"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h12M4 12h12M4 18h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            <path d="M19 9.5v5M16.5 12h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
        </button>
      </div>

      <div class="story-scene-scroll" ref="storyScrollRef" @scroll.passive="handleStoryScroll">
        <div class="story-scene-spacer"></div>
        <div v-if="initialAutoGenerating" class="story-scene-generating" role="status" aria-live="polite">
          <span>{{ $t('aiCreation.generating') }}</span><span class="story-scene-generating-dots" aria-hidden="true">...</span>
        </div>

      <!-- 点这块文字 → 拉分支选项；拿到后换成下面的选择面板 -->
      <div class="story-scene-caption" ref="storyCaptionRef">
        <div class="story-scene-message-list">
          <!-- 剧场只展示当前这一拍的叙事，不堆叠最近 10 条聊天记录 -->
            <TransitionGroup v-if="!initialAutoGenerating" @leave="onMessageLeave">
              <article
                v-for="event in displayedStoryMessages"
                :key="event.id"
                :data-message-id="event.id"
                class="story-scene-message"
                :class="{ 'is-user': event.role === 'user' }"
              >
                <p class="story-scene-text">
                  <template v-for="(part, textIndex) in splitStoryText(event.content)" :key="`${event.id}-text-${textIndex}`">
                    <span :class="{ 'is-emphasis': part.type === 'emphasis', 'is-bold': part.type === 'bold', 'is-dialogue': part.type === 'dialogue' }">{{ part.text }}</span>
                  </template>
                </p>
                <img
                  v-for="(image, imageIndex) in (event.images || (event.image ? [event.image] : []))"
                  :key="`${event.id}-image-${imageIndex}`"
                  class="story-scene-image pointer"
                  :src="image"
                  alt=""
                  @click.stop="openImagePreview(event, image)"
                  @error="onBeatImageError"
                />
                <div
                  v-if="event.taskImg && event.taskImg !== event.image && !(event.images || []).includes(event.taskImg)"
                  class="story-scene-media"
                  :class="{ 'is-generating': isPendingStoryMedia(event) }"
                >
                  <img
                    class="story-scene-image story-scene-task-image pointer"
                    :src="event.taskImg"
                    alt=""
                    @click.stop="openImagePreview(event, event.taskImg)"
                    @error="onBeatImageError"
                  />
                  <!-- 进度放在图片下方，避免遮住生成中的图片 -->
                  <div
                    v-if="isPendingStoryMedia(event)"
                    class="story-scene-media-progress"
                    role="status"
                    aria-live="polite"
                  >
                    <div class="story-scene-media-progress-text">{{ storyMediaProgress(event) }}%</div>
                    <div class="story-scene-media-progress-bar">
                      <div
                        class="story-scene-media-progress-fill"
                        :style="{ width: `${storyMediaProgress(event)}%` }"
                      ></div>
                    </div>
                  </div>
                </div>
                <!-- 一次生成只会是图片或视频：有图就只显示图，别在下面再挂一个空播放器 -->
                <video
                  v-if="(event.taskVideo || event.video) && !messageImages(event).length"
                  class="story-scene-video"
                  :src="event.taskVideo || event.video"
                  controls
                  playsinline
                  preload="metadata"
                  @click.stop
                ></video>
              </article>
              <article v-if="streamingText" key="__streaming__" class="story-scene-message is-streaming">
                <p class="story-scene-text">
                  <template v-for="(part, textIndex) in splitStoryText(streamingText)" :key="`stream-text-${textIndex}`">
                    <span :class="{ 'is-emphasis': part.type === 'emphasis', 'is-bold': part.type === 'bold', 'is-dialogue': part.type === 'dialogue' }">{{ part.text }}</span>
                  </template>
                </p>
                <img
                  v-for="(image, imageIndex) in streamingImages"
                  :key="`stream-image-${imageIndex}`"
                  class="story-scene-image"
                  :src="image"
                  alt=""
                  @click.stop
                  @error="onBeatImageError"
                />
              </article>
            </TransitionGroup>
        </div>
        <p v-if="choicesError" class="story-scene-hint is-error">{{ choicesError }}</p>
      </div>

      <div v-if="panelOpen" class="story-scene-choices" :class="{ 'is-generating': busy }" @click.stop>
        <div class="story-scene-choices-head">
          <div class="story-scene-choices-title">{{ $t('story.chooseNext') }}</div>
          <div class="story-scene-choices-sub">{{ $t('story.orTypeYourOwn') }}</div>
        </div>

        <button
          v-for="(choice, index) in choices"
          :key="choice.id"
          class="story-scene-choice pointer"
          type="button"
          :disabled="busy"
          @click="onPick(choice)"
        >
          <span class="story-scene-choice-spark" aria-hidden="true">✦</span>
          <span class="story-scene-choice-text">{{ index + 1 }}. {{ choice.text }}</span>
          <span class="story-scene-choice-arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M8 5l8 7-8 7z" fill="currentColor" />
            </svg>
          </span>
        </button>

        <p v-if="choicesError" class="story-scene-hint is-error">{{ choicesError }}</p>

        <div class="story-scene-input">
          <input
            ref="inputRef"
            v-model="customText"
            class="story-scene-input-field"
            type="text"
            :disabled="busy"
            :placeholder="$t('story.inputPlaceholder')"
          />
          <button
            class="story-scene-input-send pointer"
            type="button"
            :disabled="busy"
            :aria-label="$t('story.inputPlaceholder')"
            @click="onPickCustom"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="1.9"
                stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
      </div>
      </div>
      <div class="story-scene-bottom-controls">
        <!-- 自己输入台词的输入条（羽毛笔唤起）：作为普通布局项占据高度，
             输入变多时把上方消息区一起顶上去，而不是压在消息上 -->
        <Transition name="story-typing" @after-leave="onTypingPanelClosed">
          <div v-if="inputOpen" class="story-scene-typing" @click.stop>
            <textarea
              ref="inputRef"
              v-model="customText"
              class="story-scene-typing-field"
              rows="1"
              :placeholder="$t('story.inputPlaceholder')"
              @input="resizeTypingInput"
              @keydown="handleTypingKeydown"
            ></textarea>
            <button
              class="story-scene-typing-send pointer"
              type="button"
              :disabled="busy"
              :aria-label="$t('story.inputPlaceholder')"
              @click="submitCustom"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="1.9"
                  stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </div>
        </Transition>

        <div class="story-scene-toolbar" @click.stop>
          <!-- 新故事（只有开场白）进入剧场时提示第一次怎么继续。
               浮在工具条上方，不随开场白长度和滚动位置被顶出可视区。 -->
          <p v-if="showAdvanceHint" class="story-scene-advance-hint" aria-live="polite">
            <span class="story-scene-advance-hint-arrow" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            {{ $t('story.tapBlankHint') }}
          </p>

          <!-- 1 历史：打开剧场会话历史 -->
          <button class="story-scene-tool pointer" type="button" :aria-label="$t('story.historyTitle')" @click="onHistoryTap">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path :d="TOOL_PATHS.history" fill="none" stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <!-- 2 羽毛笔：只有「閱讀中」能点（生成中 / 选项面板开着时禁用），点开自己输入台词 -->
          <button
            class="story-scene-tool"
            :class="canType ? 'pointer' : 'is-locked'"
            type="button"
            :disabled="!canType"
            :aria-label="$t('story.inputPlaceholder')"
            @click="onFeatherTap"
          >
            <svg viewBox="0 0 24 24">
              <path :d="TOOL_PATHS.feather" fill="none" stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <!-- 3 变出为聊天模式：同一段剧情切到聊天气泡界面 -->
          <button
            class="story-scene-tool"
            :class="canEnterChatMode ? 'pointer' : 'is-locked'"
            type="button"
            :disabled="!canEnterChatMode"
            :aria-label="$t('chat.chats')"
            @click="onChatModeTap"
          >
            <svg viewBox="0 0 24 24">
              <path :d="TOOL_PATHS.chatMode" fill="none" stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <!-- 4 自动播放 / 停止 -->
          <button
            class="story-scene-tool"
            :class="{ 'pointer': canPlay, 'is-locked': !canPlay, 'is-active': autoSpeed > 0 }"
            type="button"
            :disabled="!canPlay"
            :aria-label="autoSpeed ? $t('story.autoStop') : $t('story.autoPlay')"
            @pointerdown.prevent="onPlayTap"
          >
            <svg v-if="autoSpeed" viewBox="0 0 24 24" aria-hidden="true">
              <text x="12" y="16" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">x{{ autoSpeed }}</text>
            </svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true">
              <path :d="TOOL_PATHS.play" fill="none" stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <!-- 手机端：播放按钮锚定在实际底部控件上方，随多行输入条移动。 -->
        <button
          v-if="canPlayBackgroundVideo && !backgroundVideoActive"
          class="story-scene-playbg story-scene-playbg--content pointer"
          type="button"
          :aria-label="$t('aiCreation.playVideo')"
          @click.stop="playBackgroundVideo"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5v14l11-7z" fill="currentColor" />
          </svg>
        </button>
      </div>
      </div>

      <StorySceneSidebar
        v-if="sidebarMounted"
        :inert="!settingsOpen"
        :initial-tab="pendingSidebarTab"
        :character="character"
        :user-id="user?.user_id || ''"
        :story-session-id="ownSessionId"
        :conversation-id="storyConversationId"
        :personas="personas"
        :selected-persona-id="selectedPersonaId"
        :models="models"
        :selected-model="storyModel"
        :selected-model-name="selectedStoryModelName"
        :auto-scene-image="autoSceneImage"
        :custom-background="Boolean(customBackgroundSrc)"
        :busy="busy || settingsBusy"
        :persona-loading="personaLoading"
        :model-loading="modelLoading"
        :uploading="uploading"
        :persona-error="personaError"
        :model-error="modelError"
        :upload-error="uploadError"
        :recreating="recreating"
        @close="settingsOpen = false"
        @open-model="openStoryModelPanel"
        @select-persona="selectPersona"
        @edit-persona="editPersona"
        @select-model="selectModel"
        @create-persona="onCreatePersona"
        @update:auto-scene-image="onToggleAutoSceneImage"
        @upload="uploadBackground"
        @restore="restoreBackground"
        @open-story="openOtherStory"
        @recreate="recreateStory"
      />
    </div>

    <!-- 从右侧栏「其他故事」点进来的角色：没有历史会话时先走「进入剧场」页 -->
    <StorySetupDialog
      v-if="setupCharacter"
      :character="setupCharacter"
      @close="setupCharacter = null"
    />

    <!-- 自动生成场景图开启前的确认（和聊天页右侧栏是同一个弹窗） -->
    <AutoGenImageDialog
      v-model:apply-to-all="applyAutoImageToAll"
      :visible="showAutoImageDialog"
      @confirm="confirmAutoImageDialog"
      @cancel="showAutoImageDialog = false"
    />

    <story-history-panel
      :visible="historyOpen"
      :sessions="historySessions"
      :loading="historyLoading"
      :error="historyError"
      :opening-id="openingSessionId"
      :user-id="user?.user_id || ''"
      :detail-record="historyDetailRecord"
      :detail-loading="historyDetailLoading"
      :detail-error="historyDetailError"
      @close="closeHistory"
      @retry="historyDetailRecord ? loadHistoryDetail(historyDetailItem) : loadHistory()"
      @view="viewHistorySession"
      @resume="resumeHistorySession"
      @back="closeHistoryDetail"
      @delete="deleteHistorySession"
      @edited="onHistoryEventEdited"
    />

    <ModelPanel
      :visible="storyModelPanelOpen"
      :models="models"
      :selected-model="storyModel"
      :current-conversation-tokens="storyMemoryConfig.current_conversation_tokens || 0"
      :memory-min="storyMemoryMin"
      :memory-max="storyMemoryMax"
      :memory-value="storyMemoryLimit"
      :global-enabled="storyGlobalModel.applies"
      :frozen-conversation="storyGlobalModel.disabled"
      :all-characters-model-id="storyGlobalModel.modelId"
      :all-characters-memory-limit="storyGlobalModel.memoryLimit"
      :base-selected-model="storyBaseModelId"
      :base-memory-value="storyBaseMemoryLimit"
      :background="imageSrc"
      :saving="storyModelSaving"
      :loading="modelLoading"
      @close="storyModelPanelOpen = false"
      @save="saveStoryModelPanel"
    />

    <!-- 图片预览：和聊天页共用同一套 lightbox -->
    <vue-easy-lightbox
      :visible="previewVisible"
      :index="previewIndex"
      :imgs="previewImages"
      @hide="previewVisible = false"
      style="background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(5px);"
    />
  </div>
</template>

<script setup>
import IMG_DEFAULT from '@/assets/pic/img_default.png'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useMediaQuery } from '@vueuse/core'
import { parseActionParams } from '@/utils/global'
import { stripOuterResponseQuotes, getResponseQuotePair } from '@/utils/stripOuterResponseQuotes'
import { getCharacterCollection, getModel, queryCharacter, switchChatProfile, uploadImage, userChat } from '@/utils/api'
import { createMediaRefreshGuard, getFailedImageUrl } from '@/utils/mediaUrl'
import {
  DEFAULT_MEMORY_LIMIT,
  isValidMemoryLimit,
  resolveGlobalModelState,
  saveConversationModelSettings,
  syncConversationGlobalModel
} from '@/utils/modelSettings'
import { getStorePath } from '@/utils/storeEntry'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { logEvent } from '@/utils/logger'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { useCharacterInfo } from '@/store/info/index.ts'
import { storeToRefs } from 'pinia'
import { computed, nextTick, onActivated, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter, useRoute } from 'vue-router'
import VueEasyLightbox from 'vue-easy-lightbox'
import { buildStoryChat, flushStoryChatSync } from '@/utils/story/storyChatAdapter'
import { waitForStoryChatRequests } from '@/utils/story/storyChatRequests'
import { rememberStoryChatHandoff } from '@/utils/story/storyChatHandoff'
import { appendCharacterMediaEntry } from '@/utils/aiCreation/characterMediaEntries'
import { saveMediaToAiCreationHistory } from '@/utils/aiCreation/saveMediaToHistory'
import { MEDIA_TYPE } from '@/utils/aiCreation/aiCreationModels'
import StoryHistoryPanel from './StoryHistoryPanel.vue'
import StorySceneSidebar from './StorySceneSidebar.vue'
import StorySetupDialog from './StorySetupDialog.vue'
import AutoGenImageDialog from '@/components/common/AutoGenImageDialog.vue'
import { prefetchOtherStories } from './storyOtherStories'
import ModelPanel from '@/views/frontend/pages/chat/ModelPanel.vue'
import {
  deleteStorySession,
  findLatestStorySessionByCharacter,
  createStorySessionId,
  createStorySessionRecord,
  getStorySession,
  listStorySessions,
  resolveStoryScope,
  subscribeStorySessions,
  updateStoryRecordSnapshot
} from '@/utils/story/storySessionRepository'
import {
  createStorySession,
  STORY_MEDIA_TASK_UPDATED_EVENT,
  updateStorySessionRecord
} from '@/utils/story/storySessionService'
import { readPersonaMap, writePersonaByConversation, bindDefaultPersonaToConversation, readCachedDefaultPersonaId, mergeLocalDefaultIntoPersonaList, sortPersonaList } from '@/utils/chatPersona'

useSetFontSize()

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const mainStore = useMainStore()
const setStore = settingStore()
const characterStore = useCharacterInfo()
const { user } = storeToRefs(mainStore)

// 每个实例只属于一个故事会话：App.vue 用 sessionId 作为 keep-alive key，
// 路由切到别的会话时是新建/复用另一个实例，不会复用这一个。
const ownSessionId = String(route.query.sessionId || '')
// 从「其他故事」切换时，目标记录会在 push 前先放进非持久化 store，
// 新实例可以在 setup 阶段直接 hydrate，避免先显示旧故事或空白帧。
const initialPendingRecord = setStore.storyScenePendingRecord?.sessionId === ownSessionId
  ? setStore.storyScenePendingRecord
  : null
// 当前路由是不是这个实例自己的会话。共享 store（storyScene）只有当前实例能写，
// 被缓存的其它实例不能覆盖正在显示的场景。
const isCurrentScene = () => Boolean(ownSessionId)
  && String(route.query.sessionId || '') === ownSessionId

const scene = computed(() => setStore.storyScene || {})
const character = computed(() => scene.value.character || null)
const ready = computed(() => Boolean(character.value && scene.value.opening?.content))

const characterName = computed(() => character.value?.name || character.value?.original_name || '')

const openCharacterProfile = () => {
  const characterId = String(character.value?.uuid || '').trim()
  if (!characterId) return

  const lang = typeof route.params.lang === 'string' ? route.params.lang : ''
  router.push({
    name: 'character',
    params: {
      ...(lang ? { lang } : {}),
      characterId
    },
    query: {
      returnTo: route.fullPath,
      storySessionId: ownSessionId
    }
  })
}

// 底部那段文字：初始是开场白，之后每次选完分支会被 AI 的新回复替换
const captionText = ref('')
// 流式返回期间先显示已经收到的片段，接口结束后再落到 captionText。
const streamingText = ref('')
const streamingImages = ref([])
// 打字机队列：接口的 chunk 往往是一段一段到达的，直接往界面拼接会一顿一顿。
// 先把字符排进缓冲，再按固定节奏逐字吐出来（和聊天页同一套观感）。
const STREAM_CHAR_INTERVAL = 20
let streamChars = []
let streamTimer = 0
let streamDrainResolvers = []

const settleStreamDrain = () => {
  const resolvers = streamDrainResolvers
  streamDrainResolvers = []
  resolvers.forEach((resolve) => resolve())
}
const stopStreamTimer = () => {
  if (!streamTimer) return
  clearInterval(streamTimer)
  streamTimer = 0
}
const typeNextStreamChar = () => {
  if (!streamChars.length) {
    stopStreamTimer()
    settleStreamDrain()
    return
  }
  // 积压多时一次多吐几个字：既保持逐字观感，又不会比接口慢太多
  const step = streamChars.length > 120 ? 2 : 1
  streamingText.value += streamChars.splice(0, step).join('')
}
const startStreamTyping = () => {
  if (streamTimer) return
  streamTimer = setInterval(typeNextStreamChar, STREAM_CHAR_INTERVAL)
}
const appendStreamingText = (chunk) => {
  const text = String(chunk || '')
  if (!text) return
  streamChars.push(...Array.from(text))
  startStreamTyping()
}
const appendStreamingPayload = (payload) => {
  const images = getStoryResponseImages(payload)
  if (images.length) streamingImages.value = [...new Set([...streamingImages.value, ...images])]
}
const clearStreamingText = () => {
  streamChars = []
  stopStreamTimer()
  settleStreamDrain()
  streamingText.value = ''
  streamingImages.value = []
}
// 请求结束 ≠ 界面已经吐完：等缓冲清空再落最终消息，
// 否则最后一段会被「最终消息」突然替换，看起来像跳了一下。
const waitForStreamingDrain = () => {
  if (!streamChars.length && !streamTimer) return Promise.resolve()
  return new Promise((resolve) => streamDrainResolvers.push(resolve))
}
const storyMessages = ref([])
// 记录完整事件供历史/聊天模式使用，但剧场画面只显示最后一条当前叙事。
const MESSAGE_WINDOW_SIZE = 1
const MESSAGE_LEAVE_MS = 260
const visibleStoryMessages = computed(() => {
  const last = storyMessages.value.at(-1)
  return last ? [last] : []
})
// 只有服务端已经返回可渲染内容（流式打字机 / 图片）时才清掉上一条；
// 请求还在等待时保留旧消息，避免用户看到一段不必要的空白。
const displayedStoryMessages = computed(() => (
  streamingText.value || streamingImages.value.length
    ? []
    : visibleStoryMessages.value
))
// 当前叙事切换时保留旧 id，TransitionGroup 可以平滑移除；完整事件仍在 storyMessages/session 中。
const trimmedMessageIds = new Set()

const appendStoryMessage = (event) => {
  const images = Array.isArray(event?.images)
    ? event.images.filter(Boolean)
    : (event?.image ? [event.image] : [])
  if (!event?.content && !images.length && !event?.taskImg && !event?.taskVideo && !event?.video && !event?.taskId) return
  storyMessages.value.push({
    id: event.id || `${Date.now()}-${storyMessages.value.length}`,
    taskId: event.taskId || '',
    role: event.role || 'assistant',
    content: event.content || '',
    image: images[0] || '',
    images,
    taskImg: event.taskImg || '',
    taskVideo: event.taskVideo || '',
    video: event.video || '',
    progress: Number.isFinite(Number(event.progress)) ? Number(event.progress) : null,
    error: Boolean(event.error)
  })
  // 画面只显示最新一拍，不需要把旧消息标记为离场；完整记录仍保存在 storyMessages/session。
  if (storyMessages.value.length > MESSAGE_WINDOW_SIZE) {
    const trimmed = storyMessages.value[storyMessages.value.length - MESSAGE_WINDOW_SIZE - 1]
    if (trimmed?.id) trimmedMessageIds.add(trimmed.id)
  }
}

// 故事文本里的 *动作* 用黄色显示，和聊天页的动作文字保持一致。
// 支持一条消息中多段动作，也允许流式输出暂时还没收到结束的 *。
const getStoryResponseImages = (response) => {
  const blocks = Array.isArray(response?.greeting_blocks)
    ? response.greeting_blocks
    : (Array.isArray(response?.message?.greeting_blocks) ? response.message.greeting_blocks : [])
  const blockImages = blocks
    .filter(block => block?.type === 'image' && typeof block.url === 'string' && block.url)
    .map(block => block.url)
  return [...new Set([
    ...blockImages,
    response?.image,
    response?.message?.image
  ].filter(Boolean))]
}

// 生成任务下发的图片/视频（和聊天页 syncStoryAssistantReply 同一套字段），
// 剧场也要落进事件，否则这一拍回到聊天模式或重开历史时会丢。
const getStoryResponseTaskId = (response) => String(
  response?.task_id || response?.taskId || response?.id || ''
)
const getStoryResponseTaskImage = (response) => String(
  response?.taskImg || response?.message?.taskImg || ''
)
const getStoryResponseVideo = (response) => ({
  taskVideo: String(response?.taskVideo || response?.message?.taskVideo || ''),
  video: String(response?.video || response?.message?.video || '')
})

const getStoryResponseText = (response) => {
  if (typeof response?.message?.content === 'string') return stripOuterResponseQuotes(response.message.content)
  if (typeof response?.content === 'string') return stripOuterResponseQuotes(response.content)
  return stripOuterResponseQuotes(blocksToText(response?.greeting_blocks || response?.message?.greeting_blocks))
}

const blocksToText = (blocks) => Array.isArray(blocks)
  ? blocks.filter(block => block?.type === 'text' && typeof block.text === 'string').map(block => block.text).join('\n')
  : ''

// 剧场里自动生图返回的图片此前只落在 story session 的 events 里，
// 角色主页「相簿」读的是 char-media:<userId>:<characterId>，所以那边一直看不到。
// 这里和聊天页的 saveAutoGeneratedImage 走同一条链路：本机媒体记录 + AI 创作历史。
const syncGeneratedBeatMedia = (response) => {
  const url = getStoryResponseImages(response)[0] || ''
  const userId = String(user.value?.user_id || '')
  // 用本实例会话自己的角色/会话：请求返回前用户可能已经切到别的故事，
  // 这时共享 scene 已经是别人的，会把这张图记到错误的角色名下。
  const record = sessionRecord.value
  const characterId = String(record?.character?.uuid || '')
  if (!url || !userId || !characterId) return

  // 后端字段是 task_id（下划线）；拿不到任务号时退回图片地址，保证同一张图只写一次。
  const taskId = String(response?.task_id || response?.taskId || response?.ask_id || url)
  const prompt = typeof response?.prompt === 'string' ? response.prompt : ''
  const added = appendCharacterMediaEntry({
    userId,
    characterId,
    taskId,
    resultUrl: url,
    posterUrl: record?.character?.cover || '',
    prompt,
    source: 'story',
    storySessionId: String(record.sessionId || ''),
    conversationId: String(record.conversationId || '')
  })
  if (!added) return

  saveMediaToAiCreationHistory({
    taskId,
    url,
    payload: {
      userId,
      character: characterId,
      conversation: record?.conversationId || '',
      source: 'story',
      description: prompt
    },
    mediaType: MEDIA_TYPE.IMAGE,
    userId
  })
}

const appendStoryResponse = async(response) => {
  const content = getStoryResponseText(response)
  const images = getStoryResponseImages(response)
  const taskImage = getStoryResponseTaskImage(response)
  const taskImg = taskImage && !images.includes(taskImage) ? taskImage : ''
  const taskId = getStoryResponseTaskId(response)
  // 这一拍已经有图（生成图/场景图）时不要再收视频字段：
  // 后端有时会顺带返回 video，剧场会把它渲染成图片下面一个空播放器。
  const { taskVideo, video } = images.length || taskImg
    ? { taskVideo: '', video: '' }
    : getStoryResponseVideo(response)
  if (!content && !images.length && !taskImg && !taskVideo && !video) return false
  const primaryImage = images[0] || taskImg
  captionText.value = content
  beatImage.value = primaryImage
  appendStoryMessage({ role: 'assistant', content, images, taskImg, taskId, taskVideo, video })
  syncGeneratedBeatMedia(response)
  // 必须在落库（异步 IndexedDB 写入）之前收起流式气泡：
  // 否则等落库期间列表里会同时出现「流式气泡」和「最终消息」两条相同内容，
  // 落库完成、流式气泡被移除时列表高度少一条，就会上下跳一下。
  clearStreamingText()
  await appendSessionEvent({
    type: 'assistant-beat',
    role: 'assistant',
    content,
    image: primaryImage,
    images,
    taskImg,
    taskId,
    taskVideo,
    video
  })
  return true
}

const splitStoryText = (text) => {
  const value = String(text || '')
  const parts = []
  let cursor = 0
  let segmentStart = 0
  let type = 'normal'

  const pushSegment = (end) => {
    if (end <= segmentStart) return
    parts.push({ type, text: value.slice(segmentStart, end) })
  }

  while (cursor < value.length) {
    // 双星号和单星号都表示橙色动作/旁白，不再切换到粗体。
    if (value.startsWith('**', cursor)) {
      if (type === 'emphasis') {
        pushSegment(cursor)
        cursor += 2
        segmentStart = cursor
        type = 'normal'
      } else {
        pushSegment(cursor)
        cursor += 2
        segmentStart = cursor
        type = 'emphasis'
      }
      continue
    }

    if (type === 'emphasis' && value[cursor] === '*') {
      pushSegment(cursor)
      cursor += 1
      segmentStart = cursor
      type = 'normal'
      continue
    }

    if (type === 'normal' && value[cursor] === '*') {
      pushSegment(cursor)
      cursor += 1
      segmentStart = cursor
      type = 'emphasis'
      continue
    }

    // 引号本身不显示，但包裹内容保持对白样式。
    if (type === 'normal') {
      const openingQuote = value[cursor]
      const closingQuote = getResponseQuotePair(openingQuote)
      if (closingQuote) {
        const closingIndex = value.indexOf(closingQuote, cursor + 1)
        pushSegment(cursor)
        const dialogueStart = cursor + 1
        if (closingIndex < 0) {
          parts.push({ type: 'dialogue', text: value.slice(dialogueStart) })
          segmentStart = value.length
          break
        }
        parts.push({ type: 'dialogue', text: value.slice(dialogueStart, closingIndex) })
        cursor = closingIndex + closingQuote.length
        segmentStart = cursor
        continue
      }
    }

    cursor += 1
  }

  // 未闭合的星号不输出标记，内容仍按当前格式显示。
  pushSegment(value.length)
  return parts.length ? parts : [{ type: 'normal', text: value }]
}

// 离场：当前叙事切换时默认直接移除。跟随底部时不播动画 —— 动画期间列表高度每帧都在变，
// 视口又要跟着底部补偿，会先下后上地抖一下。只有用户往上翻、不跟随底部时，
// 才播放旧叙事收起动画，让切换更平滑。
const onMessageLeave = (el, done) => {
  const id = el?.dataset?.messageId
  const shouldAnimate = Boolean(id) && trimmedMessageIds.has(id)
  if (id) trimmedMessageIds.delete(id)
  if (!shouldAnimate || storyStickToBottom) {
    done()
    return
  }

  const gap = Number.parseFloat(getComputedStyle(el.parentElement).rowGap) || 0
  const height = el.offsetHeight
  el.style.boxSizing = 'border-box'
  el.style.overflow = 'hidden'
  el.style.pointerEvents = 'none'
  el.style.height = `${height}px`
  el.style.marginBottom = '0px'
  // 先锁住起始高度，等下一帧再改成结束值，否则浏览器会把两步合并成一次跳变
  requestAnimationFrame(() => {
    el.style.transition = [
      `height ${MESSAGE_LEAVE_MS}ms cubic-bezier(0.22, 0.61, 0.36, 1)`,
      `margin-bottom ${MESSAGE_LEAVE_MS}ms cubic-bezier(0.22, 0.61, 0.36, 1)`,
      'opacity 200ms ease',
      `transform ${MESSAGE_LEAVE_MS}ms cubic-bezier(0.22, 0.61, 0.36, 1)`
    ].join(', ')
    el.style.height = '0px'
    el.style.marginBottom = `${-gap}px`
    el.style.opacity = '0'
    el.style.transform = 'translateY(-4px)'
  })
  // 不跟随底部时不需要补偿滚动，动画结束后直接移除即可
  window.setTimeout(done, MESSAGE_LEAVE_MS + 40)
}

const storyScrollRef = ref(null)
const storyCaptionRef = ref(null)
const STORY_SCROLL_BOTTOM_THRESHOLD = 80
let storyStickToBottom = true

const isStoryNearBottom = (element) => {
  if (!element) return true
  return element.scrollHeight - element.scrollTop - element.clientHeight <= STORY_SCROLL_BOTTOM_THRESHOLD
}

// 桌面端和移动端都只滚动内层 .story-scene-scroll（外层固定，顶部栏/工具条不参与滚动）
const handleStoryScroll = (event) => {
  const element = event?.currentTarget
  if (!(element instanceof HTMLElement)) return
  storyStickToBottom = isStoryNearBottom(element)
}

const scrollStoryToBottom = async(force = false) => {
  if (force) storyStickToBottom = true
  if (!storyStickToBottom) return
  await nextTick()
  // 只滚消息区。外层 .story-scene-content 里还有顶部栏和底部工具条，
  // 一旦外层被滚动，顶部栏和工具条会跟着消息一起上下抖动。
  const element = storyScrollRef.value
  if (!element) return
  const maxTop = element.scrollHeight - element.clientHeight
  if (maxTop <= 0) return
  // 已经在底部就别重复写 scrollTop：和浏览器的滚动锚定互相拉扯时会抖。
  if (Math.abs(element.scrollTop - maxTop) < 1) return
  element.scrollTop = maxTop
}
// 逐字吐出时每秒会触发几十次长度变化，滚动合并到每帧一次，别把布局打满
let storyScrollFrame = 0
const scheduleScrollStoryToBottom = () => {
  if (storyScrollFrame) return
  storyScrollFrame = requestAnimationFrame(() => {
    storyScrollFrame = 0
    void scrollStoryToBottom()
  })
}
// 图片/视频异步加载、字体回流都会改变台词区高度；只在用户贴着底部时重新贴底，
// 否则进入会话时内容高度增长会把最新一条顶到屏幕下面，看起来就是「文字下移」。
let storyCaptionObserver = null
watch(storyCaptionRef, (el) => {
  if (typeof ResizeObserver === 'undefined') return
  if (!storyCaptionObserver) {
    storyCaptionObserver = new ResizeObserver(() => scheduleScrollStoryToBottom())
  }
  storyCaptionObserver.disconnect()
  if (el) storyCaptionObserver.observe(el)
}, { flush: 'post' })
watch(
  [() => storyMessages.value.length, () => streamingText.value.length],
  ([, streamingLength], previous) => {
    // 流式气泡被收起（长度变回 0）时不触发滚动：
    // 此时最终消息已经入列，内容高度没变，再滚一次反而会抖一下。
    if (!streamingLength && previous?.[1] > 0) return
    scheduleScrollStoryToBottom()
  }
)
// 当前这一拍附带的配图（不是每拍都有）
const beatImage = ref('')
watch(() => scene.value.opening?.content, (v) => { captionText.value = v || '' }, { immediate: true })

const imageSrc = ref(IMG_DEFAULT)
const avatarSrc = ref(IMG_DEFAULT)
const customBackgroundSrc = ref('')
const settingsOpen = ref(false)
// 打开侧栏时默认停在哪个 tab；从「创建人设」返回时设为 settings
const pendingSidebarTab = ref('resources')
// 侧栏第一次打开后常驻（收起时宽 0 + inert）：这样开合只改宽度，
// 宽度能参与过渡，也不会每次打开都重建、重新拉「其他故事」。
const sidebarMounted = ref(false)
watch(settingsOpen, (open) => {
  if (open) sidebarMounted.value = true
}, { immediate: true })

// 窄屏侧栏是全屏浮层，收起时用位移/透明度藏起来（不再 display:none，display 不参与过渡）。
// 第一次打开时先让它在「收起」状态渲染一帧，下一帧再加 has-settings，滑入动画才有起点；
// 否则首开仍会突然出现。
const setSettingsOpen = (open) => {
  if (!open) {
    settingsOpen.value = false
    return
  }
  if (sidebarMounted.value) {
    settingsOpen.value = true
    return
  }
  sidebarMounted.value = true
  // 双 rAF：先让侧栏以收起态真正绘制一帧，再切到展开态。
  // 只等一个 rAF 时浏览器会把两次样式变更合并到同一次绘制里，过渡不会触发。
  nextTick(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        settingsOpen.value = true
      })
    })
  })
}
// 从右侧栏「其他故事」点进来、还没有历史会话的角色：先显示「进入剧场」页
const setupCharacter = ref(null)
// 右侧栏（「其他故事」+ 设置）是宽屏功能：>1024px 进剧场自动展开，
// 窄屏不自动展开，仍可用右上角的设置按钮手动打开
const isWideScreen = useMediaQuery('(min-width: 1025px)')
const historyOpen = ref(false)
const historySessions = ref([])
const historyLoading = ref(false)
const historyError = ref('')
const openingSessionId = ref('')
const historyScope = ref('')
const sessionRecord = ref(initialPendingRecord)
// 目标记录已在路由 push 前读取：直接用它渲染，避免切换时先出现上一故事的画面
if (initialPendingRecord) {
  setStore.storyScenePendingRecord = null
}
// 会话记录真正装进剧场（消息/开场白都就位）之前先不画 frame：
// 否则会先按共享快照画一帧空消息，再被恢复的记录撑开，进场时看起来就是图片/文字跳一下。
const sessionRestored = ref(false)
const sessionGeneration = ref(0)
// 历史详情：列表里点开某条会话时读取的完整记录（含逐条消息），与「恢复」分开
const historyDetailItem = ref(null)
const historyDetailRecord = ref(null)
const historyDetailLoading = ref(false)
const historyDetailError = ref('')
// 历史列表跟随仓库索引实时更新：故事 A 的回复在切到故事 B 后才落库时，
// 打开着的历史面板也要立刻看到 A 的幕数/预览变化。
let unsubscribeStoryHistory = null
const syncHistorySessions = (sessions) => {
  historySessions.value = [...sessions].sort((a, b) => Number(b.updatedAt) - Number(a.updatedAt))
}
const watchStoryHistory = () => {
  unsubscribeStoryHistory?.()
  const scope = historyScope.value
  unsubscribeStoryHistory = scope ? subscribeStorySessions(scope, syncHistorySessions) : null
}
// 角色图片签名过期时的「同角色只刷新一次」守卫
const mediaRefreshGuard = createMediaRefreshGuard()
// 自动生成场景图：和聊天页共用同一个按会话的开关（全局默认 + 单会话覆盖），
// 两个入口改的是同一个状态；记录里的 settings.autoSceneImage 只作快照/老数据迁移。
// 自动生图的会话键：正常用 conversation；新建故事刚进场、会话 ID 还没同步时
// 回落到故事 sessionId，保证开关本身可用（刷新后能用的场景不会因为时序失效）。
const autoSceneImageKey = computed(() => (
  scene.value.conversation
  || sessionRecord.value?.conversationId
  || (sessionRecord.value?.sessionId ? `story-session:${sessionRecord.value.sessionId}` : '')
))

// 本次进场内用户刚做的选择：直接驱动开关显示。
// store 里按会话存的键在新建故事时可能还没对齐，不能因为读不到就把点击“吞掉”。
const autoSceneImageLocal = ref(null)

const autoSceneImage = computed(() => {
  if (autoSceneImageLocal.value !== null) return autoSceneImageLocal.value
  const key = autoSceneImageKey.value
  // 还没有任何可用键时只读全局默认
  return key
    ? characterStore.isConversationAutoGenEnabled(key)
    : Boolean(characterStore.autoGenGlobalEnabled)
})
const showAutoImageDialog = ref(false)
const applyAutoImageToAll = ref(false)
const storyModel = ref('')
const storyModelPanelOpen = ref(false)
const storyModelSaving = ref(false)
const storyMemoryConfig = ref({ memory_slider: {} })
const storyMemoryLimit = ref(0)
const selectedStoryModel = computed(() => models.value.find((item) => item.client_id === storyModel.value) || {})
const storyMemoryMin = computed(() => Number(storyMemoryConfig.value.memory_slider?.min || selectedStoryModel.value.memory_min || 0))
const storyMemoryMax = computed(() => Number(storyMemoryConfig.value.memory_slider?.max || selectedStoryModel.value.memory_max || 0))
const selectedStoryModelName = computed(() => selectedStoryModel.value.title || selectedStoryModel.value.name || storyModel.value)
const personas = ref([])
const selectedPersonaId = ref('')
const models = ref([])
const personaLoading = ref(false)
const modelLoading = ref(false)
const settingsBusy = ref(false)
const recreating = ref(false)
const uploading = ref(false)
const personaError = ref('')
const modelError = ref('')
const uploadError = ref('')

// 共享的 storyScene 快照可能还停在别的故事上（keep-alive 缓存实例、刚切换过来时）。
// 只有快照属于本实例时，才能拿它的 conversation 去读/写模型设置，
// 否则会把上一个故事的会话当成自己的，模型面板会显示成别人的/全局的模型。
const sceneBelongsToInstance = computed(() => (
  Boolean(ownSessionId) && String(scene.value.sessionId || '') === ownSessionId
))

// 模型/记忆和聊天页同一套解析：跟随全局 > 会话已保存的值 > 滑块下限（兜底 4k）
const storyConversationId = computed(() => (
  String(sessionRecord.value?.conversationId || '')
  || (sceneBelongsToInstance.value ? String(scene.value.conversation || '') : '')
))
const storyGlobalModel = computed(() => resolveGlobalModelState(characterStore, storyConversationId.value))
// 默认模型：优先「精髓 / essence」，其次 id=1，最后列表第一个。
// id=1 在这套模型目录里是「神諭」，不能直接当默认；
// 名称可能被本地化，所以 title / name / client_id 都做一次匹配。
const isEssenceModel = (item) => {
  if (!item) return false
  const text = [item.title, item.name, item.subtitle, item.client_id, item.model]
    .filter((value) => typeof value === 'string')
    .join(' ')
    .toLowerCase()
  return text.includes('精髓') || text.includes('essence')
}
const findDefaultStoryModelId = (list = models.value) => {
  const essence = list.find(isEssenceModel)
  return essence?.client_id
    || list.find((item) => Number(item.id) === 1)?.client_id
    || list[0]?.client_id
    || ''
}
// 会话自己的基础模型：和普通聊天一致，取会话自己的模型；
// 没有设置过才回落到默认（精髓）。
const resolveStoryBaseModelId = (record) => {
  const storedBase = String(characterStore.getConversationBaseModel(storyConversationId.value) || '')
  const explicitBase = [record?.baseModel, storedBase]
    .map((value) => String(value || ''))
    .find(Boolean)
  return explicitBase || findDefaultStoryModelId()
}
const storyBaseModelId = computed(() => resolveStoryBaseModelId(sessionRecord.value))
// 这条故事自己保存过的模型（不套用全局时用）。
// 判定依据：记录里明确标记「不套用全局」，或按会话显式保存的模型与当前全局模型不同。
// 返回空串表示没有自己的设置，应该跟随全局。
// 这样即使 store 里的「已退出全局」标记丢了（例如别处保存套用全局时被清空），
// 也不会把用户自己设的模型退回成全局（套用）模型。
const resolveSavedOwnStoryModel = () => {
  const conversationId = storyConversationId.value || String(sessionRecord.value?.conversationId || '')
  if (!conversationId) return ''
  const record = sessionRecord.value || {}
  const explicitModel = characterStore.isConversationModelExplicit(conversationId)
    ? String(characterStore.conversationModelSnapshots?.[conversationId] || '')
    : ''
  const globalModelId = String(characterStore.allCharactersModelId || '')
  const flag = record?.settings?.storyModelAppliesGlobal
  // 新记录以标记为准；老记录没有标记时，用「显式保存的模型 ≠ 当前全局模型」推断
  const flaggedOwn = flag === false
  const inferredOwn = typeof flag !== 'boolean'
    && Boolean(explicitModel)
    && explicitModel !== globalModelId
  if (!flaggedOwn && !inferredOwn) return ''
  return String(record.baseModel || explicitModel || record.model || '')
}
// 关闭全局后要恢复的「会话自己的记忆上限」，和普通聊天一致：
// 优先记录里保存的 base，其次本地快照，最后才是记录里的有效值。
const storyBaseMemoryLimit = computed(() => (
  Number(sessionRecord.value?.baseMemoryLimit || 0)
  || characterStore.getConversationBaseMemoryLimit(storyConversationId.value)
  || Number(sessionRecord.value?.memoryLimit || 0)
))

// 背景用 cover：它和 webp_cover 是同一张画，但 webp_cover 被压成了 320x487 的低清版
// （实测体积反而是 cover 的 10~60 倍），铺满全屏会明显发虚
const posterSrc = computed(() => {
  const c = character.value || {}
  return c.cover || c.webp_cover || c.thumbnail_cover || c.avatar || IMG_DEFAULT
})
const displayedBackgroundSrc = computed(() => customBackgroundSrc.value || posterSrc.value)
// 角色带 video 时剧场保留一个手动播放入口：
// 默认只显示封面图，点右下角的播放按钮才播一次，播完回到封面。
// 和设置页里自定义桌布互斥（有自定义背景时不提供播放入口）。
const backgroundVideoFailed = ref(false)
const backgroundVideoSrc = computed(() => {
  if (customBackgroundSrc.value || backgroundVideoFailed.value) return ''
  return String(character.value?.video || '')
})
// 剧场默认只显示封面图，视频要用户点右下角的播放按钮才播一次
const backgroundVideoActive = ref(false)
const bgVideoRef = ref(null)
const canPlayBackgroundVideo = computed(() => Boolean(backgroundVideoSrc.value))
watch(
  () => [character.value?.uuid, character.value?.video],
  () => {
    backgroundVideoFailed.value = false
    backgroundVideoActive.value = false
  }
)
const playBackgroundVideo = async() => {
  if (!canPlayBackgroundVideo.value) return
  backgroundVideoActive.value = true
  await nextTick()
  const video = bgVideoRef.value
  if (!video) {
    backgroundVideoActive.value = false
    return
  }
  try {
    video.muted = true
    await video.play()
  } catch {
    // 浏览器拦截播放或视频不可用时回到封面图，用户可以再点一次
    backgroundVideoActive.value = false
  }
}
const onBgVideoEnded = () => { backgroundVideoActive.value = false }
const onBgVideoError = () => {
  backgroundVideoFailed.value = true
  backgroundVideoActive.value = false
}
const avatarSrcRaw = computed(() => {
  const c = character.value || {}
  return c.avatar || c.cover || IMG_DEFAULT
})

// 兜底图只走安全字段：photos[] 每项带 paid/price，退到 ultra_hd 会把付费锁图放出来
watch(displayedBackgroundSrc, (v) => { imageSrc.value = v || IMG_DEFAULT }, { immediate: true })
watch(avatarSrcRaw, (v) => { avatarSrc.value = v || IMG_DEFAULT }, { immediate: true })
// 激活恢复期间（还没从仓库读回最新记录）不能落库：
// 共享的 storyScene 快照一变，autoSceneImage 就会跟着变并触发下面的 watcher，
// 此时 sessionRecord 还停在离开剧场那一刻，会把聊天模式刚写回的新模型/记忆
// 用旧值覆盖掉（表现为「回来后又变回改之前的模型」）。
let sceneHydrating = false

watch([autoSceneImage, customBackgroundSrc], () => {
  if (sceneHydrating) return
  persistSession()
})
watch(() => route.query.sessionId, async(value) => {
  const sessionId = String(value || '')
  // 被 keep-alive 缓存的非当前实例也会收到全局路由变化。它们不能去加载别的故事：
  // 否则自己的 sessionRecord 会被替换成别人的，切回来时显示成另一条会话，
  // 正在流式返回的回复还会按错误的 sessionId 写进别人的记录。
  if (!ownSessionId || sessionId !== ownSessionId) {
    // 离开本实例时只收起它自己的浮层，避免切回来时对话框还弹着
    setupCharacter.value = null
    showAutoImageDialog.value = false
    return
  }
  if (!sessionId || sessionId === sessionRecord.value?.sessionId) return
  // 新会话已经落到路由上了，「进入剧场」页的使命结束（桌面端自动进场时它不会自己关）
  setupCharacter.value = null
  showAutoImageDialog.value = false
  const generation = ++sessionGeneration.value
  stopAuto()
  try {
    const pending = setStore.storyScenePendingRecord
    if (pending?.sessionId === sessionId) {
      setStore.storyScenePendingRecord = null
      applySessionRecord(pending)
      await loadModels({ initialize: true })
      return
    }
    const record = await getStorySession(historyScope.value, sessionId)
    // 迟到响应不能覆盖更新的会话
    if (generation !== sessionGeneration.value) return
    if (record) applySessionRecord(record)
    else goToStoryFeed()
  } catch (err) {
    console.error('切换故事会话失败:', err)
  }
})

const onImgError = (event) => {
  // 自定义桌布挂了 → 退回角色原图（此时 posterSrc 是另一个地址，会触发重新加载）
  if (customBackgroundSrc.value) {
    imageSrc.value = posterSrc.value || IMG_DEFAULT
    return
  }
  // 角色封面是短时效签名地址，过期后必然 403：换一次新地址，别直接停在占位图
  refreshCharacterMedia(getFailedImageUrl(event)).then((refreshed) => {
    if (!refreshed) imageSrc.value = IMG_DEFAULT
  })
}

const onAvatarError = (event) => {
  refreshCharacterMedia(getFailedImageUrl(event)).then((refreshed) => {
    if (!refreshed) avatarSrc.value = IMG_DEFAULT
  })
}
// 配图挂了就直接不显示，别留个裂图占位
const onBeatImageError = (event) => {
  const failed = event?.currentTarget?.src
  if (failed && failed === beatImage.value) beatImage.value = ''
}

// 图片预览：和聊天页一样点图打开 lightbox，多张图可以左右切换
const previewVisible = ref(false)
const previewImages = ref([])
const previewIndex = ref(0)
const messageImages = (event) => {
  const images = Array.isArray(event?.images) && event.images.length
    ? event.images
    : (event?.image ? [event.image] : [])
  return [...new Set([...images, event?.taskImg].filter(Boolean))]
}

// 图片 / 视频还在生成（聊天页的 taskId 轮询还没拿到结果）：显示进度。
// 只有「媒体卡片」才显示：带有生成中占位图（taskImg），或这一拍本身就是纯媒体事件。
// 纯文本回复（哪怕后端同时返回了 task_id）不显示，避免文字气泡下面挂一个 0%。
const storyMediaProgress = (event) => Math.max(0, Math.min(99, Number(event?.progress) || 0))
const isPendingStoryMedia = (event) => {
  const progress = Number(event?.progress)
  return Boolean(
    event?.taskId
    && (event?.taskImg || !String(event?.content || '').trim())
    && !event?.error
    && !event?.taskVideo
    && !event?.video
    && Number.isFinite(progress)
    && progress < 100
  )
}

// 聊天页轮询到新进度 / 完成结果时，就地把剧场里对应那一拍更新掉，
// 不用整条会话重新渲染（否则会重置滚动和自动播放状态）。
const applyStoryMediaTaskPatch = (detail) => {
  const sessionId = String(detail?.sessionId || '')
  const taskId = String(detail?.taskId || '')
  if (!sessionId || sessionId !== ownSessionId || !taskId) return
  const patch = detail?.patch || {}
  const target = storyMessages.value.find(message => String(message?.taskId || '') === taskId)
  if (!target) return
  if (Object.prototype.hasOwnProperty.call(patch, 'taskImg')) target.taskImg = patch.taskImg || ''
  if (Object.prototype.hasOwnProperty.call(patch, 'taskVideo')) target.taskVideo = patch.taskVideo || ''
  if (Object.prototype.hasOwnProperty.call(patch, 'progress')) target.progress = Number(patch.progress)
  if (Object.prototype.hasOwnProperty.call(patch, 'error')) target.error = Boolean(patch.error)
  // 完成时把新图同步到「当前正在显示的」这一拍的配图，
  // 避免出现「进度消失但配图还是旧的」。后台旧拍不碰，免得覆盖当前画面。
  const visible = visibleStoryMessages.value[0]
  if (visible && String(visible?.taskId || '') === taskId && target.taskImg && !target.error) {
    beatImage.value = target.taskImg
  }
}
const handleStoryMediaTaskUpdated = (event) => applyStoryMediaTaskPatch(event?.detail)
const openImagePreview = (event, url) => {
  const images = messageImages(event)
  if (!images.length) return
  previewImages.value = images
  previewIndex.value = Math.max(0, images.indexOf(url))
  previewVisible.value = true
}

// 角色的 cover/avatar 是服务端下发的远程地址（常见为带 exp/sig 的短时效签名地址），
// 过期后图片 403。加载失败时重新请求角色信息换一套新地址，并写回当前会话快照 ——
// 否则这个会话每次打开都是黑图。不按域名做白名单：角色图域名以后可能变，
// 用「同角色只刷新一次」的守卫控制住请求量即可。
const refreshCharacterMedia = async(failedUrl) => {
  // 用本实例会话自己的角色，不用共享的 scene.character：
  // 被缓存的实例读到的可能是别的故事的角色，会串图。
  const current = sessionRecord.value?.character || character.value || {}
  const uuid = current.uuid
  const userId = user.value?.user_id
  // 失败的就是占位图本身时不再刷新，否则会打转
  if (!uuid || !userId || !failedUrl || failedUrl === IMG_DEFAULT) return false
  if (!mediaRefreshGuard.shouldRefresh(uuid)) return false

  try {
    const res = await queryCharacter({ userId, characterId: [uuid] })
    const info = Array.isArray(res) ? res[0] : null
    if (!info) return false

    const fresh = {
      ...current,
      cover: info.cover || current.cover,
      webp_cover: info.webp_cover || current.webp_cover,
      thumbnail_cover: info.thumbnail_cover || current.thumbnail_cover,
      avatar: info.avatar || current.avatar
    }
    // 同时更新「当前渲染」和「本地快照」：快照里的旧地址下次打开还会失败。
    // 只有当前显示的会话才能改共享 store，否则会把别人的场景改掉。
    if (isCurrentScene()) {
      setStore.storyScene = { ...(setStore.storyScene || {}), character: fresh }
    }
    if (sessionRecord.value) persistSession({ character: fresh }, { touchUpdatedAt: false })
    return true
  } catch (err) {
    console.error('刷新角色图片地址失败:', err)
    return false
  }
}

const backdropStyle = computed(() => ({ '--story-scene-poster': `url("${imageSrc.value}")` }))

// 移动端 Safari 弹键盘时不会改布局视口（100dvh 不变），固定在底部的输入条会被键盘盖住。
// 监听 visualViewport：输入框聚焦且键盘确实弹起时，把整幕缩到可视区域的高度，
// 键盘收起 / 失焦后恢复 CSS 的 100dvh。
const sceneRootRef = ref(null)
const keyboardInset = ref(0)
const keyboardViewportTop = ref(0)
const keyboardViewportHeight = ref(0)
const sceneRootStyle = computed(() => {
  const style = { ...backdropStyle.value }
  if (keyboardInset.value > 0) {
    style.top = `${keyboardViewportTop.value}px`
    style.height = `${keyboardViewportHeight.value}px`
  }
  return style
})

const isStoryInputFocused = () => {
  const el = document.activeElement
  if (!el || !sceneRootRef.value?.contains(el)) return false
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA'
}

let keyboardFrame = 0
const syncKeyboardViewport = () => {
  keyboardFrame = 0
  const viewport = window.visualViewport
  if (!viewport) return
  const inset = Math.round(window.innerHeight - viewport.height - viewport.offsetTop)
  // 键盘至少占两三百像素；Safari 顶部/底部工具栏收放只有几十像素，用阈值排除，
  // 避免正常滚动时整幕跟着抖。
  if (isStoryInputFocused() && inset > 60) {
    keyboardInset.value = inset
    keyboardViewportTop.value = Math.max(0, Math.round(viewport.offsetTop))
    keyboardViewportHeight.value = Math.round(viewport.height)
  } else {
    keyboardInset.value = 0
  }
}
const scheduleKeyboardSync = () => {
  if (keyboardFrame) cancelAnimationFrame(keyboardFrame)
  keyboardFrame = requestAnimationFrame(syncKeyboardViewport)
}
const bindKeyboardViewport = () => {
  const viewport = window.visualViewport
  viewport?.addEventListener('resize', scheduleKeyboardSync)
  viewport?.addEventListener('scroll', scheduleKeyboardSync)
  window.addEventListener('focusin', scheduleKeyboardSync)
  window.addEventListener('focusout', scheduleKeyboardSync)
}
const unbindKeyboardViewport = () => {
  const viewport = window.visualViewport
  viewport?.removeEventListener('resize', scheduleKeyboardSync)
  viewport?.removeEventListener('scroll', scheduleKeyboardSync)
  window.removeEventListener('focusin', scheduleKeyboardSync)
  window.removeEventListener('focusout', scheduleKeyboardSync)
  if (keyboardFrame) cancelAnimationFrame(keyboardFrame)
  keyboardFrame = 0
  keyboardInset.value = 0
}

const onSettingsTap = () => {
  inputOpen.value = false
  if (autoSpeed.value) stopAuto()
  const open = !settingsOpen.value
  setSettingsOpen(open)
  if (open) loadSettingsData()
}

// 历史图标：直接展示「当前这个会话」的对话记录（不是先给列表）。
// 现阶段一个角色只有一个会话，列表没有意义；返回键留给以后多会话分支用。
const onHistoryTap = async() => {
  inputOpen.value = false
  // 不关右侧边栏：历史记录只是覆盖在上面，关掉后侧栏还是原来的状态
  if (autoSpeed.value) stopAuto()
  historyOpen.value = true
  historyDetailError.value = ''
  const current = sessionRecord.value
  // 列表的幕数/预览来自仓库索引，每次打开都要重读；先等这一局的保存队列落完，
  // 否则刚聊出来的内容还在队列里，打开面板看到的还是旧幕数（要退出去再进来才更新）。
  const refreshList = flushSessionPersistence().then(loadHistory)
  if (!current) {
    await refreshList
    return
  }
  historyDetailItem.value = { sessionId: current.sessionId }
  await Promise.all([refreshList, loadHistoryDetail(historyDetailItem.value)])
}

const loadHistory = async() => {
  historyLoading.value = true
  historyError.value = ''
  try {
    historySessions.value = await listStorySessions(historyScope.value)
  } catch (err) {
    console.error('加载故事历史失败:', err)
    historyError.value = t('story.historyLoadFailed')
  } finally {
    historyLoading.value = false
  }
}

const deleteHistorySession = async(item) => {
  try {
    await ElMessageBox.confirm(t('story.historyDeleteConfirm'), t('story.historyDelete'), {
      confirmButtonText: t('common.ok'),
      cancelButtonText: t('common.cancel'),
      type: 'warning'
    })

    const currentSessionId = String(route.query.sessionId || ownSessionId || '')
    const isCurrentSession = String(item.sessionId) === currentSessionId
    // 删除前先记下列表里的「下一行」：仓库索引更新会同步刷新 historySessions，
    // 删除后再找位置就已经没有这一条了。
    const listIndex = historySessions.value.findIndex((entry) => entry.sessionId === item.sessionId)
    const nextSession = isCurrentSession && listIndex >= 0
      ? (historySessions.value[listIndex + 1] || null)
      : null

    await deleteStorySession(historyScope.value, item.sessionId)
    historySessions.value = historySessions.value.filter((entry) => entry.sessionId !== item.sessionId)

    // 删掉的正是当前正在看的这一条：记录已经不存在了，继续留在剧场只会一直画着
    // 已删除的故事，而且下一次落库还会把它写回来。
    if (isCurrentSession) {
      closeHistory()
      stopAuto()
      clearStreamingText()
      sessionGeneration.value += 1
      sessionRecord.value = null
      // 先把已删除的会话从 A→B→C 返回链里摘掉，避免之后又返回到它
      mainStore.popStorySceneSession(currentSessionId)
      if (nextSession?.sessionId) {
        // 接着看历史列表里顶到这一行的下一个故事
        goToScene(nextSession.sessionId)
      } else {
        // 没有下一条时沿用进入剧场的来源：从 Chats 列表进入就回 Chats，
        // 从 Story 流进入才回 Story 流。
        onBack()
      }
    }
  } catch {
    // cancel or deletion failure leaves the history list unchanged
  }
}

// 老会话的自动生图状态只存在故事快照里：本地 store 还没有这个会话的选择时补写一次，
// 之后剧场和聊天模式都以 store 为准（两边的开关是同一个）。
const seedStoryAutoImage = (record) => {
  const conversationId = record?.conversationId
  if (!conversationId || !record?.settings?.autoSceneImage) return
  if (characterStore.hasConversationAutoGenState(conversationId)) return
  characterStore.setConversationAutoGen(conversationId, true)
}

// 全局 store 里的 storyScene 只有一份，却被 keep-alive 缓存的多个会话实例共用。
// 画面上的背景/角色/名字、以及接口用的 conversation 都从这里读，
// 所以「当前实例」激活时必须把自己这条会话写回去；否则切回来还停在上一个故事上
// （典型现象：返回 A 后背景和侧栏还是 B，消息却是 A 的，下一拍还会发到 B 的会话）。
const writeSceneSnapshot = (record) => {
  if (!record) return
  const openingEvent = record.events?.find((event) => event.type === 'opening')
  setStore.storyScene = {
    ...(setStore.storyScene || {}),
    character: record.character,
    conversation: record.conversationId,
    topic: record.topic || [],
    opening: openingEvent ? { content: openingEvent.content || '', image: openingEvent.image || '' } : { content: record.ui?.captionText || '' },
    sessionId: record.sessionId,
    model: record.model,
    settings: record.settings,
    persona: record.persona
  }
}

// 昵称/人设校验已经前移到剧场入口（story.vue / StorySetupDialog），
// 进场后不再弹窗，避免「先建会话、自动调一次 chat」之后才补资料。

const applySessionRecord = (record) => {
  // onActivated 可能会在首次自动请求期间重新 hydrate 同一条会话；
  // 不能因此把生成中的遮罩提前关掉，否则开场白会重新露出来。
  if (sessionRecord.value?.sessionId !== record?.sessionId) initialAutoGenerating.value = false
  autoSceneImageLocal.value = null
  // 故事自己保存的「是否套用全局模型」：story 记录里没有这个标记的是老记录，
  // 保持原有行为；有标记时按记录恢复会话的套用状态，
  // 否则 store 里的标记丢失后会退回全局（套用）模型，看起来像改的模型没保存。
  const storyAppliesGlobal = record?.settings?.storyModelAppliesGlobal
  if (record?.conversationId && typeof storyAppliesGlobal === 'boolean') {
    if (storyAppliesGlobal) characterStore.clearConversationGlobalModelDisabled(record.conversationId)
    else characterStore.setConversationGlobalModelDisabled(record.conversationId, true)
  } else if (record?.conversationId) {
    // 老记录没有标记：用「按会话显式保存的模型 ≠ 当前全局模型」推断为不套用
    const explicitSavedModel = characterStore.isConversationModelExplicit(record.conversationId)
      ? String(characterStore.conversationModelSnapshots?.[record.conversationId] || '')
      : ''
    const globalModelId = String(characterStore.allCharactersModelId || '')
    if (explicitSavedModel && explicitSavedModel !== globalModelId) {
      characterStore.setConversationGlobalModelDisabled(record.conversationId, true)
    }
  }
  // 用户显式保存过的模型/记忆是权威值：故事记录可能被别的入口
  // （聊天模式 / 旧快照落库）覆盖成修改前的值。
  // 这里以 store 里的显式保存为准修正记录，并回写一次，
  // 避免「切换故事回来后又变回改之前的模型」。
  let needsModelRepair = false
  if (record?.conversationId) {
    const conversationId = record.conversationId
    if (record.model && characterStore.isConversationModelExplicit(conversationId)) {
      // 直接读按会话保存的快照，不用 getConversationBaseModel：
      // 后者会优先读 chatArr 里那份旧的故事会话 item，反而拿不到用户最后一次保存的值。
      const savedModel = String(characterStore.conversationModelSnapshots?.[conversationId] || '')
      if (savedModel && savedModel !== String(record.model)) {
        record = { ...record, model: savedModel, baseModel: savedModel }
        needsModelRepair = true
      }
    }
    if (characterStore.isConversationMemoryExplicit(conversationId)) {
      const savedMemory = Number(characterStore.getConversationBaseMemoryLimit(conversationId) || 0)
      if (isValidMemoryLimit(savedMemory)
        && Number(record.baseMemoryLimit || record.memoryLimit || 0) !== savedMemory) {
        record = { ...record, memoryLimit: savedMemory, baseMemoryLimit: savedMemory }
        needsModelRepair = true
      }
    }
  }
  sessionRecord.value = record
  if (record.conversationId) {
    if (record.model) characterStore.setConversationModel(record.model, record.conversationId, false)
    const baseMemoryLimit = Number(record.baseMemoryLimit || record.memoryLimit || 0)
    if (isValidMemoryLimit(baseMemoryLimit)) {
      characterStore.setConversationMemoryLimit(baseMemoryLimit, record.conversationId, false)
    }
  }
  writeSceneSnapshot(record)
  const openingEvent = record.events?.find((event) => event.type === 'opening')
  captionText.value = record.ui?.captionText || openingEvent?.content || ''
  const restoredMessages = (record.events || [])
    .filter(event => event?.type !== 'choices' && (
      event?.content || event?.image || event?.images?.length || event?.taskImg || event?.taskVideo || event?.video
    ))
    .map(event => ({
      id: event.id,
      taskId: event.taskId || '',
      role: event.role || 'assistant',
      content: event.content || '',
      image: event.image || '',
      images: Array.isArray(event.images)
        ? event.images.filter(Boolean)
        : (event.image ? [event.image] : []),
      taskImg: event.taskImg || '',
      taskVideo: event.taskVideo || '',
      video: event.video || '',
      progress: Number.isFinite(Number(event.progress)) ? Number(event.progress) : null,
      error: Boolean(event.error)
    }))
  // ready 在没有 opening 事件时会退回 ui.captionText；消息列表也要做同样的兜底，
  // 否则旧记录会出现「场景已就绪、消息区却是空的」。
  if (!restoredMessages.length && record.ui?.captionText) {
    restoredMessages.push({
      id: `${record.sessionId || 'session'}:caption`,
      role: 'assistant',
      content: record.ui.captionText,
      image: record.ui?.beatImage || openingEvent?.image || '',
      images: record.ui?.images || (record.ui?.beatImage ? [record.ui.beatImage] : [])
    })
  }
  storyMessages.value = restoredMessages
  // 整列替换（切会话 / 恢复历史）不播离场动画，清掉待离场标记
  trimmedMessageIds.clear()
  // 老记录可能没有 ui.beatImage，退回开场事件带的图，保证图片不丢
  beatImage.value = record.ui?.beatImage || openingEvent?.image || ''
  choices.value = Array.isArray(record.ui?.choices) ? record.ui.choices : []
  panelOpen.value = Boolean(record.ui?.panelOpen)
  inputOpen.value = false
  customText.value = ''
  storyModel.value = record.model || ''
  seedStoryAutoImage(record)
  customBackgroundSrc.value = record.settings?.customBackgroundSrc || ''
  selectedPersonaId.value = readPersonaMap()[record.conversationId] || record.persona?.id || ''
  // 先让 frame 带着完整消息渲染出来，再在同一个微任务里贴底；
  // 中间不会出现「先画空消息区、再被内容撑开」的那一帧。
  sessionRestored.value = true
  void scrollStoryToBottom(true)
  // 用 store 里的显式设置修正过记录时，回写一次，后续从聊天模式重建才不会拿到旧模型
  if (needsModelRepair) {
    void persistSession({
      model: record.model || '',
      baseModel: record.model || '',
      memoryLimit: Number(record.baseMemoryLimit || record.memoryLimit || 0),
      baseMemoryLimit: Number(record.baseMemoryLimit || record.memoryLimit || 0)
    }, { touchUpdatedAt: false })
  }
  // 全新会话只有开场白：进场后自动调用一次 chat 推进第一拍
  void maybeAutoStartNewStory(record)
}

const goToScene = (sessionId) => router.replace({
  name: 'story-scene',
  params: route.params.lang ? { lang: route.params.lang } : {},
  query: { ...route.query, sessionId }
})

// 从当前故事的「其他故事」进入另一个已存在的剧场会话时，复用当前剧场历史项，
// 这样返回到 Story 流时不会在浏览器历史里留下 A → B → C 的废弃场景记录。
const pushOtherStoryScene = (sessionId, record = null) => {
  if (record?.sessionId === sessionId) setStore.storyScenePendingRecord = record
  return router.replace({
    name: 'story-scene',
    params: route.params.lang ? { lang: route.params.lang } : {},
    query: { ...route.query, sessionId }
  })
}

// 聊天模式的临时会话（chatArr 里的 isStorySession）曾经是最后一份可见数据。
// 如果 Story 仓库里的 events 因为旧版本的快照覆盖丢了，进入聊天模式前先把临时会话里
// 多出来的消息补回仓库，避免又被 buildStoryChat 用缺事件的记录覆盖掉。
const recoverStoryEventsFromChatCache = (record) => {
  if (!record?.sessionId) return record
  const cached = characterStore.chatArr.find((item) => item?.isStorySession
    && String(item.storySessionId || '') === String(record.sessionId))
  const messages = Array.isArray(cached?.messages) ? cached.messages : []
  if (!messages.length) return record

  const events = Array.isArray(record.events) ? record.events : []
  const knownIds = new Set(events.map((event) => event?.id).filter(Boolean))
  const knownTexts = new Set(events
    .filter((event) => event?.content)
    .map((event) => `${event.role || 'assistant'}:${String(event.content).trim()}`))
  const eventMediaKeys = (event) => [
    ...(Array.isArray(event?.images) ? event.images : []),
    event?.image,
    event?.taskImg,
    event?.taskVideo,
    event?.video
  ].filter(Boolean).map(String)
  const knownMedia = new Set(events.flatMap(eventMediaKeys))
  const recovered = []

  messages.forEach((message, index) => {
    const role = message?.type ? 'user' : 'assistant'
    const content = String(message?.content || message?.message?.content || '').trim()
    const image = String(message?.image || message?.message?.image || '')
    const taskImg = String(message?.taskImg || '')
    const taskVideo = String(message?.taskVideo || '')
    const video = String(message?.video || '')
    const giftImg = String(message?.giftImg || '')
    const mediaKeys = [
      ...(Array.isArray(message?.images) ? message.images : []),
      image,
      taskImg,
      taskVideo,
      video,
      giftImg
    ].filter(Boolean).map(String)
    if (!content && !mediaKeys.length) return
    const id = String(message?.storyEventId || message?.id || message?.message?.id || '')
    const recoveredId = id || `recovered:${record.sessionId}:${index}:${Date.now()}`
    const textKey = `${role}:${content}`
    if ((id && knownIds.has(id))
      || (content && knownTexts.has(textKey))
      || mediaKeys.some((key) => knownMedia.has(key))) return
    knownIds.add(recoveredId)
    if (content) knownTexts.add(textKey)
    mediaKeys.forEach((key) => knownMedia.add(key))
    recovered.push({
      id: recoveredId,
      ts: Number(message?.ts) || Date.now(),
      type: role === 'user' ? 'user-custom' : 'assistant-beat',
      role,
      source: 'chat-mode-recovered',
      content,
      image,
      images: Array.isArray(message?.images) ? message.images.filter(Boolean) : (image ? [image] : []),
      taskImg,
      taskVideo,
      video,
      giftImg,
      giftName: String(message?.giftName || ''),
      giftCount: Number(message?.giftCount) || 1,
      giftId: message?.giftId || '',
      choices: []
    })
  })

  if (!recovered.length) return record
  const merged = [...events, ...recovered].sort((a, b) => (Number(a?.ts) || 0) - (Number(b?.ts) || 0))
  return { ...record, events: merged }
}

const recreateStory = async() => {
  if (recreating.value || !character.value?.uuid || !user.value?.user_id) return
  recreating.value = true
  stopAuto()
  try {
    const previousSessionId = String(sessionRecord.value?.sessionId || ownSessionId || '')
    // 先等待聊天模式的事件写回，再从仓库重新读取旧 Story。
    // 返回剧场后旧实例可能还握着进入聊天前的旧快照，必须先 hydrate 最新事件，
    // 否则下面的 flushSessionPersistence 会用旧快照覆盖刚刚聊的几句话。
    await waitForStoryChatRequests(previousSessionId)
    await flushStoryChatSync(previousSessionId, user.value?.user_id)
    await syncSessionFromRepository({ force: true })
    const recoveredRecord = recoverStoryEventsFromChatCache(sessionRecord.value)
    if (recoveredRecord !== sessionRecord.value) {
      await persistSession({ events: recoveredRecord.events }, { replaceEvents: true })
    }
    await flushSessionPersistence()
    const defaultPersonaId = readCachedDefaultPersonaId()
    const response = await userChat({
      storymode: true,
      userId: user.value.user_id,
      character: character.value.uuid,
      model: storyModel.value || sessionRecord.value?.model || '',
      auto_gen: autoSceneImage.value
    }, { silent: true, forceNonStream: true })
    if (parseActionParams(response?.action).type === 'store') {
      goToStoreFromAction()
      return
    }
    const sessionId = createStorySessionId()
    const opening = response?.message || null
    const record = createStorySessionRecord({
      scope: historyScope.value || resolveStoryScope(user.value.user_id),
      userId: user.value.user_id,
      sessionId,
      character: character.value,
      conversationId: response?.conversation || '',
      model: storyModel.value || sessionRecord.value?.model || '',
      baseModel: storyModel.value || sessionRecord.value?.baseModel || '',
      baseMemoryLimit: storyMemoryLimit.value || sessionRecord.value?.baseMemoryLimit || 0,
      memoryLimit: storyMemoryLimit.value || sessionRecord.value?.memoryLimit || 0,
      persona: defaultPersonaId ? { id: defaultPersonaId } : null,
      topic: Array.isArray(response?.topic) ? response.topic : [],
      settings: {
        autoSceneImage: autoSceneImage.value,
        // 新会话默认跟随当前的全局设置
        storyModelAppliesGlobal: resolveGlobalModelState(characterStore, response?.conversation || '').applies
      },
      opening: opening ? { ...opening, image: response?.image || opening.image || '' } : {
        content: '',
        image: response?.image || ''
      }
    })
    await createStorySession(record.scope, record)
    bindDefaultPersonaToConversation(response?.conversation || '', defaultPersonaId)
    setStore.storyScenePendingRecord = record
    rememberStoryChatHandoff(sessionId)
    goToScene(sessionId)
  } catch (error) {
    console.error('重新创建故事失败:', error)
    ElMessage.error(t('story.createFailed'))
  } finally {
    recreating.value = false
  }
}

// 只查看：读取完整记录给面板展示逐条消息，不动当前剧场、不改路由
const viewHistorySession = async(item) => {
  historyDetailItem.value = item
  await loadHistoryDetail(item)
}

const loadHistoryDetail = async(item) => {
  if (!item?.sessionId) return
  historyDetailLoading.value = true
  historyDetailError.value = ''
  historyDetailRecord.value = null
  try {
    const record = await getStorySession(historyScope.value, item.sessionId)
    if (!record) throw new Error('story session missing')
    historyDetailRecord.value = record
  } catch (err) {
    console.error('读取故事详情失败:', err)
    historyDetailError.value = t('story.historyRestoreFailed')
  } finally {
    historyDetailLoading.value = false
  }
}

// 历史面板里改了一条用户台词：更新详情记录；如果改的是当前这一局，
// 同时同步内存里的 sessionRecord / storyMessages，否则下一次保存会把旧文本写回仓库。
const onHistoryEventEdited = ({ eventId, content }) => {
  const record = historyDetailRecord.value
  if (!record || !eventId) return
  // 实时追加的用户消息没有带 event id（appendStoryMessage 自生成 id），
  // 先记下旧文本，同步内存消息时按「同角色的旧文本」兜底匹配。
  const previousContent = String((record.events || []).find((event) => event?.id === eventId)?.content || '')
  const patchEvents = (events) => (events || []).map((event) =>
    event?.id === eventId ? { ...event, content } : event
  )
  historyDetailRecord.value = { ...record, events: patchEvents(record.events) }

  const current = sessionRecord.value
  if (current && current.sessionId === record.sessionId) {
    sessionRecord.value = { ...current, events: patchEvents(current.events) }
    const message = storyMessages.value.find((item) => item.id === eventId)
      || [...storyMessages.value].reverse().find((item) => item.role === 'user' && item.content === previousContent)
    if (message) message.content = content
  }
  // 历史列表的预览/时间由 storySessionRepository 的索引订阅自动刷新
}

const closeHistoryDetail = () => {
  historyDetailItem.value = null
  historyDetailRecord.value = null
  historyDetailError.value = ''
  // 从历史图标直接进详情时没有列表可回，返回键就等于关掉面板
  if (!historySessions.value.length) historyOpen.value = false
}

const closeHistory = () => {
  historyOpen.value = false
  closeHistoryDetail()
}

// 恢复：把这条会话装载进剧场并同步路由
const resumeHistorySession = async(item) => {
  const sessionId = item?.sessionId || historyDetailRecord.value?.sessionId
  if (!sessionId || openingSessionId.value) return
  openingSessionId.value = sessionId
  sessionGeneration.value += 1
  stopAuto()
  try {
    const record = await getStorySession(historyScope.value, sessionId)
    if (!record) throw new Error('story session missing')
    await flushSessionPersistence()
    // 目标会话有自己的 keep-alive 实例，由它按路由自己 hydrate。
    // 不能把目标记录 apply 到当前实例上：当前实例是另一个会话的缓存，
    // 改掉它的 sessionRecord 后，返回时它会用错 sessionId 判断返回目标，
    // 返回键就会原地不动。只更新共享快照，保证切换瞬间画面已经是目标故事。
    if (record.sessionId === ownSessionId) applySessionRecord(record)
    else writeSceneSnapshot(record)
    closeHistory()
    goToScene(sessionId)
  } catch (err) {
    console.error('恢复故事历史失败:', err)
    historyDetailError.value = t('story.historyRestoreFailed')
  } finally {
    openingSessionId.value = ''
  }
}

// 右侧栏「其他故事」点击：和故事流里点「開始你的故事」走同一条路径 ——
// 这个角色有历史会话就直接回到那条会话，没有就先打开「进入剧场」页。
const openOtherStory = async(character) => {
  const uuid = character?.uuid || character?._id
  if (!uuid) return
  // 自动播放会推进服务端剧情，点开别的故事前必须先停
  stopAuto()
  const scope = historyScope.value || resolveStoryScope(user.value?.user_id)
  try {
    // 切走之前先把当前会话落盘，避免最后几拍丢掉
    await flushSessionPersistence()
    const latest = await findLatestStorySessionByCharacter(scope, uuid, character?._id)
    if (latest?.sessionId) {
      pushOtherStoryScene(latest.sessionId, latest)
      return
    }
  } catch (err) {
    // 读历史失败不能当成「没有历史」直接建会话，退回到让用户自己确认的进场页
    console.error('查询角色故事会话失败:', err)
  }
  setupCharacter.value = character?.uuid ? character : { ...character, uuid }
}

const goToStoreFromAction = () => {
  const lang = typeof route.params.lang === 'string' ? `/${route.params.lang}` : ''
  router.push(`${lang}${getStorePath()}`)
}

const handleStoryChatAction = async(action) => {
  const parsed = parseActionParams(action)
  if (parsed.type !== 'store') return false
  await mainStore.updateUser()
  goToStoreFromAction()
  return true
}

const applyChatResponseAction = async(res) => {
  if (!res?.action) return false
  return handleStoryChatAction(res.action)
}

const restoreBackground = () => {
  customBackgroundSrc.value = ''
  uploadError.value = ''
  persistSession()
}

// 本地草稿：所有事件/UI 改动先同步写到这里，再排队落库。
// 之前 persistSession 和 appendSessionEvent 各自读一次 sessionRecord 快照再保存，
// 两个并发调用会用一个旧快照覆盖另一个 —— 用户事件和 AI 回复互相丢。改成单一草稿 + 串行队列。
let saveChain = Promise.resolve()
// 保存任务保留一份未吞异常的 Promise，供离开页面前的 flush 感知最后一次保存失败。
let lastSave = Promise.resolve()

// 剧场和聊天模式各有一条保存队列，且都按「整条记录」写入。
// 剧场实例手里的 events 可能停在进入聊天模式之前；如果直接整条覆盖，
// 聊天模式刚追加的几句话就会被旧快照抹掉。这里把仓库里多出来的事件并回来，
// 只有明确的删除（撤回失败消息等）才允许整体替换。
const mergeStoryEvents = (draftEvents, storedEvents) => {
  const draft = Array.isArray(draftEvents) ? draftEvents : []
  const draftIds = new Set(draft.map((event) => event?.id).filter(Boolean))
  const extras = (Array.isArray(storedEvents) ? storedEvents : [])
    .filter((event) => event?.id && !draftIds.has(event.id))
  if (!extras.length) return draft
  return [...draft, ...extras].sort((a, b) => (Number(a?.ts) || 0) - (Number(b?.ts) || 0))
}

const persistSession = (patch = {}, { touchUpdatedAt = true, replaceEvents = false } = {}) => {
  const current = sessionRecord.value
  if (!current || !historyScope.value) return Promise.resolve()
  // 被 keep-alive 缓存的非当前实例只能读，不能再把自己的旧快照写回仓库：
  // 它的 sessionRecord 可能停在离开剧场那一刻，写入会把之后在别处产生的事件覆盖掉。
  if (!isCurrentScene()) return Promise.resolve()
  // 这次保存是否显式改了模型/记忆。没有显式改时，落库前用仓库里的最新值兜底：
  // 聊天模式改完模型后，本实例的内存快照可能还是旧的（还没重新读到仓库），
  // 一次普通的事件保存就会把旧模型写回去。
  const patchHasModel = Object.prototype.hasOwnProperty.call(patch, 'model')
  const patchHasBaseModel = Object.prototype.hasOwnProperty.call(patch, 'baseModel')
  const patchHasMemory = Object.prototype.hasOwnProperty.call(patch, 'memoryLimit')
    || Object.prototype.hasOwnProperty.call(patch, 'baseMemoryLimit')
  // 和普通聊天一致：记录里保存会话自己的记忆上限（base），而不是全局套用后的
  // 有效值。关闭「套用」时恢复的就是这里存的值。
  const baseMemoryLimit = Number(patch.baseMemoryLimit || current.baseMemoryLimit || current.memoryLimit || 0)
    || characterStore.getConversationBaseMemoryLimit(storyConversationId.value)
    || storyMemoryLimit.value
  const next = updateStoryRecordSnapshot(current, {
    ...patch,
    model: storyModel.value,
    // 记录里保存会话自己的记忆上限（base），不是全局套用后的有效值：
    // 否则关闭「套用」时恢复不回原本的 4k / 会话设置。
    memoryLimit: baseMemoryLimit,
    baseMemoryLimit,
    settings: {
      ...(current.settings || {}),
      ...(patch.settings || {}),
      autoSceneImage: autoSceneImage.value,
      customBackgroundSrc: customBackgroundSrc.value
    },
    ui: {
      ...(current.ui || {}),
      captionText: captionText.value,
      beatImage: beatImage.value,
      images: Array.isArray(current.ui?.images) ? current.ui.images : [],
      choices: choices.value,
      panelOpen: panelOpen.value,
      inputOpen: false,
      autoSpeed: autoSpeed.value
    }
  })
  // 先更新内存草稿：下一次 appendSessionEvent 基于最新 events，不会覆盖这次事件
  sessionRecord.value = next
  const savedSessionId = next.sessionId
  // raw 保留失败信息给当前调用方；saveChain 只保留已处理的尾部，保证后续保存和
  // 未 await 的调用不会被一次失败打断。这个结构与 storySessionRepository 的队列语义一致。
  const raw = saveChain.then(async() => {
    let toSave = next
    if (!replaceEvents) {
      // 读取仓库最新记录，把聊天模式等其它入口追加的事件并回来
      const stored = await getStorySession(historyScope.value, next.sessionId)
      const mergedEvents = mergeStoryEvents(next.events, stored?.events)
      if (mergedEvents !== next.events) {
        toSave = { ...next, events: mergedEvents }
      }
      // 没有显式改模型/记忆时，以仓库里的最新值为准：
      // 本实例内存里的这份可能已经落后于聊天模式的写回，
      // 直接用它会把人刚改好的模型/记忆覆盖回旧值。
      if (stored) {
        toSave = {
          ...toSave,
          model: patchHasModel ? toSave.model : (stored.model || toSave.model),
          baseModel: patchHasBaseModel ? toSave.baseModel : (stored.baseModel || toSave.baseModel),
          memoryLimit: patchHasMemory ? toSave.memoryLimit : (stored.memoryLimit || toSave.memoryLimit),
          baseMemoryLimit: patchHasMemory ? toSave.baseMemoryLimit : (stored.baseMemoryLimit || toSave.baseMemoryLimit)
        }
      }
    }
    const saved = await updateStorySessionRecord({
      scope: historyScope.value,
      sessionId: savedSessionId,
      touchUpdatedAt,
      update: (stored) => {
        const mergedEvents = replaceEvents
          ? toSave.events
          : mergeStoryEvents(toSave.events, stored?.events)
        return updateStoryRecordSnapshot(stored, {
          ...toSave,
          events: mergedEvents,
          // 没有显式修改模型/记忆时，以统一服务层读到的最新值为准，
          // 避免缓存中的旧 StoryScene 快照覆盖聊天页刚保存的设置。
          model: patchHasModel ? toSave.model : (stored.model || toSave.model),
          baseModel: patchHasBaseModel ? toSave.baseModel : (stored.baseModel || toSave.baseModel),
          memoryLimit: patchHasMemory ? toSave.memoryLimit : (stored.memoryLimit || toSave.memoryLimit),
          baseMemoryLimit: patchHasMemory ? toSave.baseMemoryLimit : (stored.baseMemoryLimit || toSave.baseMemoryLimit)
        })
      }
    })
    // 只有仍指向当前会话时才把服务端返回的 revision 写回，避免旧保存覆盖新会话
    if (sessionRecord.value?.sessionId === savedSessionId) sessionRecord.value = saved
    return saved
  })
  lastSave = raw
  saveChain = raw.catch(() => undefined)
  return raw
}

// 离开页面前等落库完成，同时显式记录最后一次保存失败。
const flushSessionPersistence = () => lastSave.catch((err) => {
  console.error('保存故事历史失败(flush):', err)
  return undefined
})

const appendSessionEvent = (event) => {
  const current = sessionRecord.value
  if (!current) return Promise.resolve(null)
  const entry = {
    id: `${current.sessionId}:${Date.now()}:${Math.random()}`,
    ts: Date.now(),
    image: '',
    choices: [],
    ...event
  }
  // 返回本条事件（含 id），失败时由调用方仍可按 id 精确补偿；普通乐观保存失败
  // 只记录日志并保留当前草稿，避免自动播放等 fire-and-forget 调用产生未处理 rejection。
  return persistSession({
    events: [...(current.events || []), entry]
  }).then(() => entry).catch((err) => {
    console.error('保存故事历史失败:', err)
    return entry
  })
}

// 精确回滚一条事件：按 id 过滤当前草稿，不能用 slice(0, -1)，因为期间可能已追加别的事件。
const removeSessionEvent = (eventId) => {
  const current = sessionRecord.value
  if (!current || !eventId) return Promise.resolve()
  const events = current.events || []
  const remaining = events.filter((item) => item?.id !== eventId)
  if (remaining.length === events.length) return Promise.resolve()
  return persistSession({ events: remaining }, { replaceEvents: true }).catch((err) => {
    console.error('回滚用户事件失败:', err)
    return undefined
  })
}

const uploadBackground = async(file) => {
  if (!file || uploading.value) return
  if (!/^image\/(png|jpe?g|webp)$/i.test(file.type) || file.size > 5 * 1024 * 1024) {
    uploadError.value = t('story.settingsUploadInvalid')
    return
  }
  uploading.value = true
  uploadError.value = ''
  try {
    const formData = new FormData()
    formData.append('image', file)
    const res = await uploadImage(formData)
    if (!res?.url) throw new Error('upload url missing')
    customBackgroundSrc.value = res.url
    await persistSession()
  } catch (err) {
    console.error('上传故事桌布失败:', err)
    uploadError.value = t('story.settingsUploadFailed')
  } finally {
    uploading.value = false
  }
}

const loadModels = async({ force = false, initialize = false } = {}) => {
  if ((!force && models.value.length) || modelLoading.value) return
  // 快照还没切到本实例（刚进场、共享 scene 仍是上一个故事）时不能读模型：
  // 否则会话 ID 对不上，面板会把全局/上一个故事的模型当成这条故事的。
  if (!sceneBelongsToInstance.value) return
  const conversationId = scene.value.conversation || ''
  if (!conversationId) return
  modelLoading.value = true
  modelError.value = ''
  try {
    // 这条故事自己保存过的模型优先：它是用户明确选过的，不能被全局套用覆盖。
    // 先于 globalState 计算，这样 globalState.applies 也会是 false（不再按全局模型展示）。
    const savedOwnModel = resolveSavedOwnStoryModel()
    if (savedOwnModel) characterStore.setConversationGlobalModelDisabled(conversationId, true)
    // 记忆上限和聊天页同一套优先级：跟随全局 > 会话已保存 > 默认值
    const savedMemoryLimit = characterStore.getConversationBaseMemoryLimit(conversationId)
    const globalState = resolveGlobalModelState(characterStore, conversationId)
    const requestMemoryLimit = globalState.applies
      ? globalState.memoryLimit
      : (isValidMemoryLimit(savedMemoryLimit) ? savedMemoryLimit : DEFAULT_MEMORY_LIMIT)

    const result = await getModel({
      conversationId,
      memoryLimit: requestMemoryLimit
    })
    const catalog = Array.isArray(result) ? { models: result } : result
    storyMemoryConfig.value = catalog || { memory_slider: {} }
    models.value = Array.isArray(catalog?.models)
      ? [...catalog.models].sort((a, b) => Number(a.id) - Number(b.id))
      : []

    // 会话还没存过记忆时，用滑块下限补一个默认值（和聊天页一致，不算用户显式设置）
    if (!isValidMemoryLimit(savedMemoryLimit)) {
      const fallbackLimit = Number(catalog?.memory_slider?.min) || DEFAULT_MEMORY_LIMIT
      characterStore.setConversationMemoryLimit(fallbackLimit, conversationId, false)
    }

    const serverModelId = catalog?.current_conversation_model_id
    const validIds = new Set(models.value.map((item) => String(item.client_id ?? '')).filter(Boolean))
    // 和聊天页同一套默认值：会话自己的基础模型 > 后端当前模型 > 默认（精髓）> 列表第一个
    // 用 baseModel 而不是当前生效的 storyModel：当前生效值可能只是还没保存的全局套用结果；
    // baseModel 存的是最近一次保存时写回故事自己的模型（「套用全局」保存的那次也算）。
    const localModelId = String(resolveStoryBaseModelId(sessionRecord.value) || '')
    const defaultModelId = findDefaultStoryModelId(models.value)
    // 跟随全局时用全局模型，否则沿用会话自己的 / 后端默认
    const globalModelId = globalState.applies && validIds.has(globalState.modelId) ? globalState.modelId : ''
    const nextModelId = (validIds.has(savedOwnModel) ? savedOwnModel : '')
      || globalModelId
      || (validIds.has(localModelId) ? localModelId : '')
      || (validIds.has(String(serverModelId ?? '')) ? serverModelId : '')
      || defaultModelId

    // 首次进入或本地模型已失效（模型下线/换端）时回落到有效模型，
    // 否则面板会出现「一个都没选中」。
    if ((initialize || !validIds.has(String(storyModel.value ?? ''))) && nextModelId) {
      storyModel.value = nextModelId
      if (sessionRecord.value) await persistSession({ model: nextModelId }, { touchUpdatedAt: false })
    }
    // 有自己的保存值时始终显示自己的模型；只有完全跟随全局时才显示全局模型
    if (savedOwnModel && validIds.has(savedOwnModel)) storyModel.value = savedOwnModel
    else if (globalModelId) storyModel.value = globalModelId

    storyMemoryLimit.value = characterStore.getConversationMemoryLimit(conversationId)
    // 记录里存的是「会话自己的」记忆上限，不是全局套用后的值：
    // 关闭套用时面板要能恢复成原本的 4k / 会话设置。
    const baseMemoryLimit = characterStore.getConversationBaseMemoryLimit(conversationId)
    if (sessionRecord.value && isValidMemoryLimit(baseMemoryLimit)) {
      void persistSession({ memoryLimit: baseMemoryLimit }, { touchUpdatedAt: false })
    }
  } catch (err) {
    console.error('获取故事模型失败:', err)
    modelError.value = t('story.settingsModelFailed')
  } finally {
    modelLoading.value = false
  }
}

const loadPersonas = async({ force = false } = {}) => {
  if (!force && (personas.value.length || personaLoading.value)) return
  const userId = user.value?.user_id
  const conversation = storyConversationId.value
  if (!userId || !conversation) return
  personaLoading.value = true
  personaError.value = ''
  try {
    const result = await getCharacterCollection({ userId, type: 3, page: 1 })
    // 与普通聊天（chat-right-sidebar 的 fetchPersonaList）使用同一套固定排序：
    // 预设人设第一，其余按最近修改 / 创建时间 / uuid，彻底不受接口返回顺序影响，
    // 避免切换人设后不同 Story 的列表顺序不一致。
    personas.value = sortPersonaList(
      mergeLocalDefaultIntoPersonaList(Array.isArray(result?.data) ? result.data : [])
    )
    const saved = readPersonaMap()[conversation]
    // Story 和普通聊天使用同一个 conversation；本地会话映射是两边最新选择的共同来源。
    // Story session 里的 persona 只是快照，不能覆盖普通聊天刚写入的选择。
    const current = personas.value.find((item) => item.uuid === saved)
      || personas.value.find((item) => item.uuid === selectedPersonaId.value)
      || personas.value.find((item) => item.is_default)
      || personas.value[0]
    selectedPersonaId.value = current?.uuid || ''
    if (current && !saved) writePersonaByConversation(conversation, current.uuid)
    if (current && current.uuid !== sessionRecord.value?.persona?.id) {
      void persistSession({ persona: { id: current.uuid, name: current.name || current.original_name || '' } }, { touchUpdatedAt: false })
    }
  } catch (err) {
    console.error('获取故事人设失败:', err)
    personaError.value = t('story.settingsPersonaFailed')
  } finally {
    personaLoading.value = false
  }
}

// 从剧场设置里「创建人设」：跳创建页，创建完回到当前剧场，
// 回来时强制刷新一次人设列表（否则还会显示旧的缓存）。
// 从剧场设置里「创建人设」：跳创建页，创建完回到当前剧场，
// 回来时重新打开设置页并强制刷新一次人设列表（否则还会显示旧的缓存）。
const onCreatePersona = () => {
  // 跳走时这个实例会被 StorySceneCache 卸载，不能用组件内变量记状态
  setStore.storySettingsResumeSessionId = ownSessionId
  router.push({
    path: '/create-center',
    query: { action: 'persona', returnTo: route.fullPath }
  })
}

const editPersona = (persona) => {
  if (!persona?.uuid) return
  setStore.storySettingsResumeSessionId = ownSessionId
  characterStore.curClone = { ...persona, entity_type: 'profile' }
  router.push({
    path: '/create-center',
    query: { action: 'edit', returnTo: route.fullPath }
  })
}

const loadSettingsData = async() => {
  if (!sceneBelongsToInstance.value) return
  if (!storyModel.value) {
    await loadModels({ initialize: true })
  }
  loadModels()
  loadPersonas()
}

// 宽屏进剧场时提前拉好右侧栏「其他故事」第一页：
// 面板几乎和场景同时挂载，不预取就会先闪一下「加载中」。
watch(
  () => [user.value?.user_id, isWideScreen.value],
  ([userId, wide]) => {
    if (wide) prefetchOtherStories(userId || '')
  },
  { immediate: true }
)

// 进入剧场后右侧栏默认展开（仅宽屏）。用户手动关掉后不再自动弹回。
// 必须以「共享快照已经切到本实例」为前提：缓存实例也会收到 ready 的变化，
// 提前展开会拿上一个故事的会话去加载模型。
let sidePanelAutoOpened = false
watch([ready, isWideScreen, sceneBelongsToInstance], ([isReady, wide, isOwn]) => {
  if (!isReady || !wide || sidePanelAutoOpened || !isOwn) return
  sidePanelAutoOpened = true
  setSettingsOpen(true)
  loadSettingsData()
}, { immediate: true })

const openStoryModelPanel = async() => {
  if (!sceneBelongsToInstance.value) return
  await loadModels({ force: true })
  storyModelPanelOpen.value = true
}

// 跟随全局的会话：生成前把全局模型/记忆同步到服务端（和聊天页一致）。
// 失败只记录日志，不打断这一拍生成。
const syncStoryModelSettings = async() => {
  const conversationId = String(sessionRecord.value?.conversationId || '')
  if (!conversationId) return
  try {
    await syncConversationGlobalModel(characterStore, conversationId)
  } catch (err) {
    console.error('同步故事模型设置失败:', err)
  }
}

// 自动生成场景图：和聊天页右侧栏同一套交互 —— 开启前先确认，可选套用到所有角色；
// 开关本身就是 store 里按会话的自动生图状态，两个入口共用。

// 新建故事时 conversation 和 sessionId 两套标识可能交替就绪，读和写用到不同的键
// 就会出现“点了没反应”。这里把状态同时写到所有候选键，读哪个都能立即生效。
const storyAutoGenKeys = () => [...new Set([
  scene.value.conversation,
  sessionRecord.value?.conversationId,
  sessionRecord.value?.sessionId ? `story-session:${sessionRecord.value.sessionId}` : ''
].map((value) => String(value || '')).filter(Boolean))]

const setStoryAutoGenState = (enabled) => {
  const keys = storyAutoGenKeys()
  if (!keys.length) return
  keys.forEach((key) => {
    if (enabled) characterStore.setConversationAutoGen(key, true)
    else characterStore.markConversationAutoGenDisabled(key)
  })
}

const onToggleAutoSceneImage = (enabled) => {
  if (enabled) {
    // 默认勾选「套用至所有角色」，用户可取消
    applyAutoImageToAll.value = true
    showAutoImageDialog.value = true
    return
  }
  autoSceneImageLocal.value = false
  setStoryAutoGenState(false)
}

const confirmAutoImageDialog = () => {
  showAutoImageDialog.value = false
  autoSceneImageLocal.value = true
  if (applyAutoImageToAll.value) {
    characterStore.enableAutoGenForAll()
    return
  }
  setStoryAutoGenState(true)
}

const saveStoryModelPanel = async({ modelId, memoryLimit, globalEnabled }) => {
  // 用本实例自己的会话 ID，不能直接读共享快照（可能还停在上一个故事上）
  const conversationId = storyConversationId.value
  if (!conversationId || !sceneBelongsToInstance.value || storyModelSaving.value) return
  storyModelSaving.value = true
  modelError.value = ''
  try {
    // 和聊天页共用同一套保存逻辑：全局开关决定 applyToAll + 其他会话的恢复
    const saved = await saveConversationModelSettings(characterStore, {
      conversationId,
      modelId,
      memoryLimit: Number(memoryLimit) || storyMemoryLimit.value,
      useGlobal: Boolean(globalEnabled)
    })
    if (!saved) return
    storyModel.value = String(modelId || '').trim()
    storyMemoryLimit.value = Number(memoryLimit) || storyMemoryLimit.value
    characterStore.setConversationModel(storyModel.value, conversationId)
    characterStore.setConversationMemoryLimit(storyMemoryLimit.value, conversationId)
    await persistSession({
      model: storyModel.value,
      memoryLimit: storyMemoryLimit.value,
      // 保存即视为这个故事「自己的」模型/记忆，全局套用时也照样写回：
      // 下次进入这个故事、或之后关闭「套用全局」，面板显示的就是这次保存的值，
      // 而不是套用之前那份旧设置。
      baseModel: storyModel.value,
      baseMemoryLimit: storyMemoryLimit.value,
      // 记住这次保存是否套用全局：下次进入这个故事时据此恢复套用状态，
      // 避免 store 里的按会话标记丢失后退回全局模型。
      settings: { storyModelAppliesGlobal: Boolean(globalEnabled) }
    })
    storyModelPanelOpen.value = false
  } catch (err) {
    console.error('保存故事模型设置失败:', err)
    modelError.value = err?.message || t('story.settingsModelFailed')
    ElMessage.error(modelError.value)
  } finally {
    storyModelSaving.value = false
  }
}

const selectModel = (model) => {
  if (!model?.client_id || busy.value || settingsBusy.value) return
  // 旧的内联模型列表已不再直接保存；模型统一在 ModelPanel 点击保存时提交。
  modelError.value = ''
}

const selectPersona = async(persona) => {
  const conversation = storyConversationId.value
  if (!persona?.uuid || !conversation || persona.uuid === selectedPersonaId.value || busy.value || settingsBusy.value) return
  settingsBusy.value = true
  personaError.value = ''
  try {
    await ElMessageBox.confirm(t('persona.switchConfirm'), t('persona.switchTitle'), {
      confirmButtonText: t('common.ok'),
      cancelButtonText: t('common.cancel'),
      type: 'warning'
    })
    const result = await switchChatProfile({ profileId: persona.uuid, conversationId: conversation })
    if (!result?.success && result?.success !== undefined) throw new Error('persona switch failed')
    selectedPersonaId.value = persona.uuid
    writePersonaByConversation(conversation, persona.uuid)
    await persistSession({ persona: { id: persona.uuid, name: persona.name || persona.original_name || '' } })
  } catch (err) {
    if (err === 'cancel' || err === 'close') {
      settingsBusy.value = false
      return
    }
    console.error('切换故事人设失败:', err)
    personaError.value = t('story.settingsPersonaFailed')
  } finally {
    settingsBusy.value = false
  }
}

const choices = ref([])
const panelOpen = ref(false)
const loadingChoices = ref(false)
const sending = ref(false)
const choicesError = ref('')
const customText = ref('')
const inputRef = ref(null)
// 羽毛笔唤起的「自己输入台词」弹层
const inputOpen = ref(false)

// 拉选项和发选项都算在生成，顶栏都显示「撰寫中」
const busy = computed(() => loadingChoices.value || sending.value)

// 故事里的钻石由后端在 userChat 里直接扣（一次回复 2 颗、自动生图 50 颗），
// 前端不再每拍刷 userinfo：余额统一在进入探索页时同步，
// 钻石不足时后端会返回 action 引导购买 / 订阅。

// 工具条第 4 个（变出为聊天模式）：生成中先禁用，避免半途切走丢掉这一拍
const canEnterChatMode = computed(() => Boolean(sessionRecord.value?.conversationId) && !busy.value)

// 只有「閱讀中」才允许自己写台词：生成中不行，选项面板开着也不行（那个面板自己有输入框）
const canType = computed(() => !busy.value && !panelOpen.value)

// 顶栏状态三态：生成中是「撰寫中」（高亮黄），选项面板是「分支選擇」，其余是「閱讀中」
const statusText = computed(() => {
  if (busy.value) return t('story.writing')
  if (panelOpen.value) return t('story.branchStatus')
  return t('story.reading')
})

// 新故事只有开场白时，进入剧场提示一次「点击空白区域继续回复」。
// 只给第一次用 story 的用户看：仓库里除当前会话外还有其他故事就不再提示。
const advanceHintDismissed = ref(false)
// 新故事进场后会先自动推进第一拍；提示要等这次 chat 结束（成功或失败）后再显示，
// 避免刚进场闪一下就被 busy / 进度条件藏掉。
const firstAutoBeatDone = ref(false)
// 只有「新故事进场自动推进第一拍」期间才把开场白换成生成中提示。
// 其它情况（手动继续、选分支、重新生成）都保持当前剧情可见，按原来的 loading / 流式样式展示，
// 不要用生成中提示把已有剧情盖掉。
const initialAutoGenerating = ref(false)
const storyHistoryChecked = ref(false)
const hasOtherStorySessions = ref(true)
const checkStoryHistoryPresence = async() => {
  const scope = historyScope.value
  if (!scope) return
  try {
    const sessions = await listStorySessions(scope)
    hasOtherStorySessions.value = sessions.some((session) => session.sessionId !== ownSessionId)
  } catch (err) {
    console.error('读取故事列表失败:', err)
    hasOtherStorySessions.value = true
  } finally {
    storyHistoryChecked.value = true
  }
}
const showAdvanceHint = computed(() => storyHistoryChecked.value
  && !hasOtherStorySessions.value
  && Boolean(sessionRecord.value)
  && !advanceHintDismissed.value
  && firstAutoBeatDone.value
  && !busy.value
  && !panelOpen.value
  && !inputOpen.value
  && !autoSpeed.value)

const goToStoryFeed = () => router.replace({
  name: 'story',
  params: route.params.lang ? { lang: route.params.lang } : {}
})

const syncSessionFromRepository = async({ force = false } = {}) => {
  const scope = historyScope.value
  // 实例自己的 sessionId 才是权威：缓存实例的 sessionRecord 可能是别的会话
  // （从历史恢复时被写进来的），拿它查记录会同步错故事。
  const sessionId = ownSessionId || String(route.query.sessionId || '')
  if (!scope || !sessionId) return
  const latest = await getStorySession(scope, sessionId)
  if (!latest) return
  // 仓库是唯一数据源：剧场回到前台、进入聊天模式前都直接按 sessionId 重新读，
  // 不再用 revision 判断“看起来一样就跳过”。revision 相同不代表 events 相同：
  // 两条保存队列并发时，旧快照可能刚好把 revision 推到同一个值。
  const current = sessionRecord.value
  if (!force && current?.sessionId === sessionId && latest.revision <= (current.revision || 0)) return
  applySessionRecord(latest)
}

// 界面 2 被 keep-alive 缓存：从普通聊天编辑 / 继续生成 / 生成图片后回来，
// 重新读一次 Story session，和聊天页共用同一份数据。
onActivated(async() => {
  sceneHydrating = true
  try {
    autoSceneImageLocal.value = null
    // 只把自己这条会话写回共享快照：从会话 A 恢复历史 B 时旧实例的
    // sessionRecord 可能已经是 B，再写回去会让返回 A 后还显示 B。
    if (sessionRecord.value?.sessionId === ownSessionId) writeSceneSnapshot(sessionRecord.value)
    // 共享的 storyScene 可能还停在上一个被访问的故事上，先把本实例的会话写回去，
    // 再按 sessionId 从仓库重新读取（仓库是唯一数据源，不再用 revision 判断跳过）。
    await syncSessionFromRepository({ force: true })
    // 旧版本被快照覆盖丢过 events 时，从聊天模式的临时会话里补回还能看到的那些消息。
    const recoveredRecord = recoverStoryEventsFromChatCache(sessionRecord.value)
    if (recoveredRecord !== sessionRecord.value) {
      await persistSession({ events: recoveredRecord.events }, { replaceEvents: true })
    }
    // 进入 Story 会话时才同步全局模型；保存全局设置不再提前遍历所有 Story。
    void syncStoryModelSettings()
    // 期间可能建过别的故事，重新确认一次是否还是「首次使用」
    void checkStoryHistoryPresence()
    // 从「创建人设」页回来：回到设置页的 Settings tab，并强制刷新人设列表
    const resumeSettingsSessionId = String(setStore.storySettingsResumeSessionId || '')
    if (resumeSettingsSessionId && resumeSettingsSessionId === ownSessionId) {
      setStore.storySettingsResumeSessionId = ''
      pendingSidebarTab.value = 'settings'
      setSettingsOpen(true)
      loadSettingsData()
      void loadPersonas({ force: true })
    }
  } finally {
    sceneHydrating = false
  }
})

// route 上的 sessionId 是唯一权威：刷新/深链都从这里恢复
onMounted(async() => {
  window.addEventListener(STORY_MEDIA_TASK_UPDATED_EVENT, handleStoryMediaTaskUpdated)
  bindKeyboardViewport()
  historyScope.value = resolveStoryScope(user.value?.user_id)
  watchStoryHistory()
  void checkStoryHistoryPresence()
  const generation = ++sessionGeneration.value
  const routeSessionId = String(route.query.sessionId || '')
  if (routeSessionId) {
    if (initialPendingRecord?.sessionId === routeSessionId) {
      // 目标记录是在路由切换前读取好的：直接恢复，不再等待 IndexedDB，避免先闪旧故事/空白。
      applySessionRecord(initialPendingRecord)
      await loadModels({ initialize: true })
      loadHistory()
      return
    }
    const pending = setStore.storyScenePendingRecord
    if (pending?.sessionId === routeSessionId) {
      setStore.storyScenePendingRecord = null
      applySessionRecord(pending)
      await loadModels({ initialize: true })
      loadHistory()
      return
    }
    const record = await getStorySession(historyScope.value, routeSessionId)
    if (generation !== sessionGeneration.value) return
    if (record) {
      applySessionRecord(record)
      await loadModels({ initialize: true })
      loadHistory()
      return
    }
    // 记录已不存在（被删/索引损坏）：不要渲染上一个内存会话，直接回故事流
    goToStoryFeed()
    return
  }
  // 兼容旧 handoff：内存里有会话就按它 hydrate，并把 URL 补成带 sessionId 的规范形式
  if (ready.value && scene.value.sessionId) {
    const record = await getStorySession(historyScope.value, scene.value.sessionId)
    if (generation !== sessionGeneration.value) return
    if (record) {
      applySessionRecord(record)
      await loadModels({ initialize: true })
      goToScene(record.sessionId)
      loadHistory()
      return
    }
  }
  goToStoryFeed()
})

const onBack = () => {
  flushSessionPersistence()

  // 从「其他故事」进入的会话保留 A → B → C 的返回链：
  // B 返回 A，A 再返回才回 Story 视频流。
  // 当前会话以路由为准：缓存实例里的 sessionRecord 理论上可能不是自己
  // （旧版本从历史恢复会写错），用它算出「上一个会话」会变成当前页，replace 原地不动。
  const currentSessionId = String(route.query.sessionId || ownSessionId || sessionRecord.value?.sessionId || '')
  const previousSessionId = mainStore.popStorySceneSession(currentSessionId)
  if (previousSessionId) {
    router.replace({
      name: 'story-scene',
      params: route.params.lang ? { lang: route.params.lang } : {},
      query: { ...route.query, sessionId: previousSessionId }
    })
    return
  }

  // 没有上一个剧场会话时，才离开界面 2。
  // 从聊天入口进入的场景仍回原聊天；从 Story 流进入的场景回 Story 流。
  // 从路由优先读取入口：keep-alive / 异步切换期间共享 store 可能还没来得及同步，
  // 但 route.query.returnTo 仍是这次进入剧场的准确来源。
  const returnTo = typeof route.query.returnTo === 'string'
    ? route.query.returnTo
    : mainStore.storySceneReturnTo
  mainStore.clearStorySceneReturnTo()
  const isInternalReturnPath = Boolean(
    returnTo
      && returnTo.startsWith('/')
      && !returnTo.startsWith('//')
      && router.resolve(returnTo).matched.length
  )
  if (isInternalReturnPath) {
    router.replace(returnTo)
    return
  }

  // Story 流通过 router.push 进入剧场，直接 back 可以回到原来的缓存页面。
  // 之前用 replace 会把当前剧场替换成新的 Story 记录，导致 Story 流里留下
  // 两条相同历史，用户再次点击 Story 的返回按钮时需要点两次。
  // 直接打开/刷新剧场时没有可靠的 Story 历史，则使用 Story 作为安全兜底。
  const historyBack = typeof window !== 'undefined' ? window.history.state?.back : ''
  const previousRoute = historyBack ? router.resolve(historyBack) : null
  if (previousRoute?.name === 'story') {
    if (character.value?.uuid) mainStore.setStoryReturnCharacter(character.value)
    router.back()
    return
  }

  // 首次进入故事后返回视频流时，保留刚才正在聊天的角色作为首屏，
  // 不要让随机刷新把用户直接带到另一个角色。
  if (character.value?.uuid) mainStore.setStoryReturnCharacter(character.value)
  router.replace({
    name: 'story',
    params: route.params.lang ? { lang: route.params.lang } : {}
  })
}

// 在途的「推进一拍」请求。用来让并发调用复用同一个请求，见下面 fetchNextBeat 的说明。
let beatInflight = null

// 后端 SSE event:error 的 message 是英文技术串，直接透出对用户没有意义：
// 已知错误（目前是 "empty assistant response"）映射成本地化文案；
// 未覆盖的错误保留原文，并在后面补一句本地化的「请再试一次」。
const resolveChatErrorMessage = (err) => {
  // 非流式请求的错误通常是 HTTP 4xx/5xx，后端 message 在 response.data 里；
  // 流式模式下由 SSE 解析器抛成 Error.message，这里两个位置都取。
  const responseMessage = err?.response?.data?.message
  const raw = String(typeof responseMessage === 'string' ? responseMessage : err?.message || '').trim()
  if (!raw) return t('story.choicesFailed')
  if (/empty assistant response/i.test(raw)) return t('story.emptyReply')
  return `${raw} ${t('story.retryHint')}`
}

// 拉下一拍。返回接口响应；失败返回 null 并写好内联错误。
const fetchNextBeat = async() => {
  const conversation = scene.value.conversation
  if (!conversation) return null

  clearStreamingText()

  // 复用在途请求，避免同一拍被推进两次。
  // 这个接口是 userChat({ continue: true })，**会推进服务端剧情**，不是幂等查询 ——
  // 重复发起会让故事多走一拍。而自动播放确实可能并发唤起 runAuto：比如播放中连点倍速
  // （startAuto 会再起一个循环），前一个循环的请求此时还在途。
  //
  // 这里不用「有在途就返回 null」：runAuto 拿到 null 会走 `if (!res) stopAuto()`，
  // 于是切换倍速会被误判成失败、把自动播放关掉。改成让后来者拿到同一个 promise，
  // 两边都拿到这一拍的结果 —— 服务端只推进一次，节奏也不会断。
  if (beatInflight) return beatInflight

  loadingChoices.value = true
  choicesError.value = ''
  beatInflight = (async() => {
    try {
      if (!storyModel.value) {
        await loadModels({ initialize: true })
      }
      await syncStoryModelSettings()
      const response = await userChat(
        {
          storymode: true,
          userId: user.value?.user_id,
          conversation,
          model: storyModel.value,
          auto_gen: autoSceneImage.value,
          continue: true
        },
        {
          silent: true,
          // 剧场不走流式：不请求 X-Response-Type: stream，整段返回后再落消息。
          // 后端流式模式偶发 event:error（如 "empty assistant response"），
          // 而剧场是一拍一拍推进的，不需要逐字吐；普通聊天仍保持流式。
          forceNonStream: true,
          onChunk: (chunk, payload) => {
            appendStreamingText(chunk)
            appendStreamingPayload(payload)
          }
        }
      )
      await waitForStreamingDrain()
      if (await applyChatResponseAction(response)) {
        stopAuto()
        clearStreamingText()
        return null
      }
      return response
    } catch (err) {
      console.error('推进故事失败:', err)
      choicesError.value = resolveChatErrorMessage(err)
      clearStreamingText()
      return null
    } finally {
      // 不再在这里清流式气泡：最终消息由 applyBeat 追加，先清会出现
      // 「旧气泡消失、新气泡还没入列」的一帧，列表高度先缩后涨，看起来在抖。
      loadingChoices.value = false
      beatInflight = null
    }
  })()

  return beatInflight
}

// 渲染一拍。返回 true = 剧情往前推了一段可以继续；false = 该停下来（给选项了 / 出错）。
// 同一次接口响应可能被自动播放循环和手动点击同时拿到（两者共用 beatInflight 的在途 promise），
// 用 WeakSet 保证每个响应只渲染/落库一次 —— 否则历史里会出现两条一样的 AI 消息。
const appliedBeats = new WeakSet()

const applyBeat = async(res) => {
  if (!res || typeof res !== 'object' || appliedBeats.has(res)) {
    return Boolean(res?.message?.content) && !res?.choices?.length
  }
  appliedBeats.add(res)

  const list = Array.isArray(res?.choices) ? res.choices : []
  const conversation = scene.value.conversation || ''

  if (list.length) {
    choices.value = list
    panelOpen.value = true
    inputOpen.value = false
    logEvent('story_choices_open', { conversation })
    // 先收起流式气泡再落库，避免落库期间多渲染一条、完成后高度变少导致列表跳动
    clearStreamingText()
    // 事件 + UI 一次落库，避免并发保存互相覆盖
    await appendSessionEvent({ type: 'choices', role: 'assistant', content: '', choices: list })
    return false
  }
  const { taskVideo, video } = getStoryResponseVideo(res)
  const responseText = getStoryResponseText(res)
  if (responseText || getStoryResponseImages(res).length || res?.greeting_blocks?.length
    || getStoryResponseTaskImage(res) || taskVideo || video) {
    await appendStoryResponse(res)
    // 最终消息已经入列，再收起流式气泡，避免中间出现一帧空列表
    clearStreamingText()
    return true
  }
  clearStreamingText()
  choicesError.value = t('story.choicesFailed')
  return false
}

// --- 新故事进场自动推进第一拍 ---
// 从故事流进入的全新会话只有开场白，这里自动调用一次 userChat(continue)，
// 让剧情直接往前推进一段，而不是停在静态开场白上等用户点击。
// 每条会话只自动触发一次；失败后仍可点空白区域手动重试。
const autoStartedStorySessions = new Set()
const maybeAutoStartNewStory = async(record) => {
  const sessionId = String(record?.sessionId || '')
  if (!sessionId || autoStartedStorySessions.has(sessionId)) return
  // 被缓存的后台实例不能替别的会话发请求
  if (!isCurrentScene() || !record?.conversationId) return
  const events = Array.isArray(record.events) ? record.events : []
  // 已经有剧情进度的会话（包括停在选项上的）不能自动推进，否则会白白多走一拍。
  const hasProgress = events.some((event) => event?.type === 'user-choice'
    || event?.type === 'user-custom'
    || event?.type === 'assistant-beat'
    || event?.type === 'choices')
  if (hasProgress) return
  autoStartedStorySessions.add(sessionId)
  // 首次自动调用期间隐藏开场白，改为显示统一的生成中提示框。
  initialAutoGenerating.value = true
  // 等开场白先渲染出来，再进入「撰寫中」，避免进场瞬间闪一下空白
  await nextTick()
  // 复用 onMounted 里那次 loadModels：它还在路上时直接发请求会带上空模型。
  for (let i = 0; i < 40 && modelLoading.value; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
  if (busy.value || panelOpen.value) {
    // 已经有别的生成 / 面板在进行：不抢这一拍，但必须把提示收起，否则生成中会一直挂着
    initialAutoGenerating.value = false
    firstAutoBeatDone.value = true
    return
  }
  try {
    const res = await fetchNextBeat()
    if (res) await applyBeat(res)
  } catch (error) {
    console.error('自动推进首拍失败:', error)
  } finally {
    // 首拍结束（成功或失败）后再允许显示「点空白继续」提示
    initialAutoGenerating.value = false
    firstAutoBeatDone.value = true
  }
}

// 点底部文字 → 手动推进一拍
const advanceStory = async() => {
  // 自动播放中：点空白继续调用 chat，保留当前倍速；如果当前一拍还在阅读等待，
  // 先跳过等待。上一轮自动循环因异常/空响应结束时，则直接手动拉下一拍，成功后恢复循环。
  if (autoSpeed.value) {
    if (busy.value || panelOpen.value) return
    advanceHintDismissed.value = true
    if (skipAutoWait()) return
    if (autoLoopRunning) return
    const token = autoToken
    const res = await fetchNextBeat()
    if (token !== autoToken || !res) return
    const canContinue = await applyBeat(res)
    if (canContinue && token === autoToken && autoSpeed.value && !autoLoopRunning) {
      void runAuto(token)
    }
    return
  }
  if (busy.value || panelOpen.value) return
  advanceHintDismissed.value = true
  const res = await fetchNextBeat()
  if (res) await applyBeat(res)
}

// --- 自动播放（工具条右侧的 ▶）---
const autoSpeed = ref(0) // 0 关；1 / 2 = 倍速
// 撰寫中 / 分支面板开着时不能开始自动播放；已经开始播放时仍允许点停。
const canPlay = computed(() => Boolean(autoSpeed.value) || (!busy.value && !panelOpen.value))
let autoToken = 0
let autoTimer = 0
let autoLoopRunning = false
// 当前这一拍阅读等待的「提前结束」回调：点空白时调用它，直接进入下一拍
let autoWake = null

// 按「阅读单位」估算停留时间：1x 每单位 0.24 秒，2x 每单位 0.12 秒。
// 不能直接用 string.length：中文/日文/韩文是一字一义，英文是多个字母组成一个词，
// 同样长度的文本英文需要的阅读时间会明显偏长。这里把中日韩字符按字计数，
// 其他语言（英/俄/阿拉伯等）按单词计数，让不同语言的自动播放节奏接近。
const CJK_CHAR_RE = /[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uAC00-\uD7AF]/
const CJK_CHAR_GLOBAL_RE = new RegExp(CJK_CHAR_RE.source, 'g')
const WORD_RE = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu

const readingUnitCount = (text) => {
  const source = String(text || '')
  const cjkCount = (source.match(CJK_CHAR_GLOBAL_RE) || []).length
  // 去掉中日韩字符后，剩下的按单词数计（标点不计）
  const words = (source.replace(CJK_CHAR_GLOBAL_RE, ' ').match(WORD_RE) || []).length
  return cjkCount + words
}

const readingMs = (text, speed) => {
  const unitCount = readingUnitCount(text)
  return Math.max(120, Math.round(unitCount * 240 / (speed || 1)))
}

const sleep = (ms) => new Promise((resolve) => {
  const finish = () => {
    clearTimeout(autoTimer)
    autoTimer = 0
    autoWake = null
    resolve()
  }
  autoTimer = setTimeout(finish, ms)
  autoWake = finish
})

// 自动播放中点空白：结束当前这一拍的阅读等待，循环随即去取下一拍；倍速不变。
const skipAutoWait = () => {
  if (!autoSpeed.value || !autoWake) return false
  const wake = autoWake
  autoWake = null
  wake()
  return true
}

const stopAuto = () => {
  autoToken += 1
  autoSpeed.value = 0
  autoLoopRunning = false
  clearTimeout(autoTimer)
  autoTimer = 0
  // 释放还在等待的睡眠，循环会在 token 检查处退出，避免 promise 永远悬着
  const wake = autoWake
  autoWake = null
  if (wake) wake()
}

const runAuto = async(token) => {
  autoLoopRunning = true
  try {
    while (token === autoToken && autoSpeed.value) {
      const res = await fetchNextBeat()
      // 请求失败 / 没有可继续的内容时不要在这里关掉倍速；保持用户选择，
      // 用户仍可点击空白再次调用 chat，下一次成功回复后自动模式继续。
      if (!res) return

      // 关键：continue:true 已经在服务端推进了一拍，响应到手就必须渲染出来。
      // 不能因为「用户刚点了停止」（autoToken 变了）就把响应丢掉 ——
      // 那样服务端剧情前进了、页面上却什么都没变，等于凭空丢一拍。
      // token 只用来决定「这一拍渲染完之后还要不要继续循环」。
      const canContinue = await applyBeat(res)
      if (token !== autoToken) return
      // 给了选项说明轮到用户决策了；倍速仍保持开启，用户可以手动选择分支。
      if (!canContinue) return

      await sleep(readingMs(captionText.value, autoSpeed.value))
      if (token !== autoToken) return
    }
  } finally {
    // 旧倍速循环在切换速度后可能晚一步结束，不能把新循环的运行标记清掉。
    if (token === autoToken) autoLoopRunning = false
  }
}

const startAuto = (speed) => {
  inputOpen.value = false
  autoToken += 1
  autoSpeed.value = speed
  logEvent('story_auto_start', { conversation: scene.value.conversation || '', speed })
  runAuto(autoToken)
}

// 和 App 一致：同一个按钮循环 1x → 2x → 暂停，不再弹倍速选择菜单。
const onPlayTap = () => {
  inputOpen.value = false
  if (autoSpeed.value === 1) {
    startAuto(2)
    return
  }
  if (autoSpeed.value === 2) {
    stopAuto()
    logEvent('story_auto_stop', { conversation: scene.value.conversation || '' })
    return
  }
  // 撰寫中 / 分支面板开着时不响应，避免生成过程中再启动自动播放
  if (!canPlay.value) return
  startAuto(1)
}

onBeforeUnmount(() => {
  window.removeEventListener(STORY_MEDIA_TASK_UPDATED_EVENT, handleStoryMediaTaskUpdated)
  unbindKeyboardViewport()
  storyCaptionObserver?.disconnect()
  storyCaptionObserver = null
  stopAuto()
  unsubscribeStoryHistory?.()
  unsubscribeStoryHistory = null
  // 停掉打字机，并放行还在等 drain 的请求，避免卸载后 promise 永远悬着
  clearStreamingText()
  if (storyScrollFrame) {
    cancelAnimationFrame(storyScrollFrame)
    storyScrollFrame = 0
  }
  inputOpen.value = false
  settingsOpen.value = false
  // 离开前把排队中的保存跑完，别让 fire-and-forget 保存被卸载打断
  flushSessionPersistence()
})

// 选中的那一句作为用户的 message 发出去，返回的新 message.content 顶掉底部文字。
// 用户事件在这里统一记录一次（带 source 区分预设选项/面板输入/工具条输入），
// 避免各调用点各写一次、并保证「用户事件 → AI 回复」的写入顺序。
const sendChoice = async(raw, { source = 'choice', choiceId = '' } = {}) => {
  const text = String(raw || '').trim()
  if (!text || busy.value) return

  const conversation = scene.value.conversation
  if (!conversation) return

  sending.value = true
  choicesError.value = ''

  let userEventId = ''
  try {
    const userEvent = await appendSessionEvent({
      type: source === 'choice' ? 'user-choice' : 'user-custom',
      role: 'user',
      content: text,
      choiceId,
      source
    })
    userEventId = userEvent?.id || ''
    appendStoryMessage({
      role: 'user',
      content: text
    })

    if (!storyModel.value) {
      await loadModels({ initialize: true })
    }
    await syncStoryModelSettings()
    // 上一轮若还在吐字，先清空，别把两段拼接在一起
    clearStreamingText()
    const res = await userChat(
      {
        storymode: true,
        userId: user.value?.user_id,
        conversation,
        model: storyModel.value,
        auto_gen: autoSceneImage.value,
        message: { content: text, ts: Date.now() }
      },
      {
        silent: true,
        // 同 fetchNextBeat：剧场不请求流式返回，整段拿到后再渲染
        forceNonStream: true,
        onChunk: (chunk) => appendStreamingText(chunk)
      }
    )

    await waitForStreamingDrain()
    const responseImages = getStoryResponseImages(res)
    const responseText = getStoryResponseText(res)
    const responseTaskImage = getStoryResponseTaskImage(res)
    const taskImg = responseTaskImage && !responseImages.includes(responseTaskImage) ? responseTaskImage : ''
    const taskId = getStoryResponseTaskId(res)
    // 和 appendStoryResponse 一样：这一拍有图就不收视频字段，避免图片下面多出空播放器。
    const { taskVideo, video } = responseImages.length || taskImg
      ? { taskVideo: '', video: '' }
      : getStoryResponseVideo(res)
    const primaryImage = responseImages[0] || taskImg
    if (responseText) captionText.value = responseText
    appendStoryMessage({
      role: 'assistant',
      content: responseText,
      images: responseImages,
      taskImg,
      taskId,
      taskVideo,
      video
    })
    syncGeneratedBeatMedia(res)
    clearStreamingText()
    // 收起面板并清掉这一轮选项；下次点底部文字会重新拉一轮
    panelOpen.value = false
    choices.value = []
    customText.value = ''
    await appendSessionEvent({
      type: 'assistant-beat',
      role: 'assistant',
      content: responseText,
      image: primaryImage,
      images: responseImages,
      taskImg,
      taskId,
      taskVideo,
      video
    })
    logEvent('story_choice_sent', { conversation })
  } catch (err) {
    console.error('发送分支选择失败:', err)
    // 发送失败：按事件 id 精确回滚刚乐观写入的用户事件，避免留下孤儿事件或重试重复。
    await removeSessionEvent(userEventId)
    // 面板留着，用户可以直接重选
    choicesError.value = t('story.sendFailed')
  } finally {
    sending.value = false
  }
}

const onPick = (choice) => {
  // 「寫下自己的」那一项不是一句台词，点它只把焦点交给输入框
  if (choice?.id === 'choice_custom') {
    nextTick(() => inputRef.value?.focus())
    return
  }
  logEvent('story_choice_pick', {
    choice: choice?.id || '',
    conversation: scene.value.conversation || ''
  })
  sendChoice(choice?.text, { source: 'choice', choiceId: choice?.id || '' })
}

const onPickCustom = () => {
  if (!customText.value.trim()) {
    inputRef.value?.focus()
    return
  }
  logEvent('story_choice_pick', {
    choice: 'choice_custom',
    conversation: scene.value.conversation || ''
  })
  sendChoice(customText.value, { source: 'panel' })
}

// --- 工具条第二个图标（羽毛笔）：自己写一句台词 ---
const onFeatherTap = () => {
  if (!canType.value) return
  // 自动播放中点它 = 接管，先把自动停掉再开输入
  if (autoSpeed.value) stopAuto()
  inputOpen.value = !inputOpen.value
  if (inputOpen.value) {
    // 输入条展开会让消息区可视高度变矮，如果之前已经贴底，这里仍要维持贴底，
    // 否则后续发送时不会再自动滚动，文字会停在可视区下方。
    storyStickToBottom = true
    nextTick(() => {
      inputRef.value?.focus()
      resizeTypingInput()
      void scrollStoryToBottom(true)
    })
  }
}

// 输入条收起（淡出动画结束、真正让出高度）后重新贴底：
// 否则消息区突然变高，最新一条会被顶到可视区下方，看起来像文字往下掉。
const onTypingPanelClosed = () => {
  storyStickToBottom = true
  void scrollStoryToBottom(true)
}

// 输入条随内容增高；超过上限（约 5 行）后高度固定，内容在内部滚动
const resizeTypingInput = () => {
  const input = inputRef.value
  if (!input || input.tagName !== 'TEXTAREA') return
  input.style.height = 'auto'
  const maxHeight = Number.parseFloat(getComputedStyle(input).maxHeight) || 112
  input.style.height = `${Math.min(input.scrollHeight, maxHeight)}px`
  input.scrollTop = input.scrollHeight
  // 输入条长高 / 缩回会改变上方消息区高度，保持贴底，避免底部内容被截掉
  void scrollStoryToBottom()
}

// Enter 发送；Shift + Enter 换行
const handleTypingKeydown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault()
    submitCustom()
  }
}

const submitCustom = () => {
  const text = customText.value.trim()
  if (!text) {
    inputRef.value?.focus()
    return
  }
  logEvent('story_choice_pick', {
    choice: 'toolbar_input',
    conversation: scene.value.conversation || ''
  })
  // 发送后不收起输入条：收起会让消息区可视高度变大，刚出现的用户文字会整体往下挪。
  // 这里只清空内容并保持焦点，消息区的布局在发送瞬间保持不变。
  customText.value = ''
  storyStickToBottom = true
  void scrollStoryToBottom(true)
  nextTick(() => {
    inputRef.value?.focus()
    resizeTypingInput()
  })
  // 工具条输入之前没有记事件，历史详情里会缺这条用户消息
  sendChoice(text, { source: 'toolbar' })
}

// --- 工具条第四个图标（变出为聊天模式）：同一段剧情换成聊天页的气泡界面 ---
const onChatModeTap = async() => {
  if (!canEnterChatMode.value) return
  stopAuto()
  inputOpen.value = false
  settingsOpen.value = false
  // 先把排队中的剧场状态落库，聊天模式读到的是最新剧情
  await flushSessionPersistence()
  // 聊天模式此前追加的事件也可能还在队列里；等它写完再从仓库重新读，
  // 这样「剧场 → 聊天」两个界面用的是同一份数据，而不是剧场实例手里的旧快照。
  await waitForStoryChatRequests(ownSessionId)
  await flushStoryChatSync(ownSessionId, user.value?.user_id)
  await syncSessionFromRepository({ force: true })
  const recoveredRecord = recoverStoryEventsFromChatCache(sessionRecord.value)
  if (recoveredRecord !== sessionRecord.value) {
    await persistSession({ events: recoveredRecord.events }, { replaceEvents: true })
  }
  const record = sessionRecord.value
  seedStoryAutoImage(record)
  const storyChat = buildStoryChat(record)
  if (!storyChat?.init.conversation) return
  // 把当前自动生图开关写到聊天页的会话条目上，两个入口读同一个值
  storyChat.auto_gen = characterStore.isConversationAutoGenEnabled(storyChat.init.conversation)
  const hasChatReturn = Boolean(mainStore.storySceneReturnTo)
  characterStore.activateStoryChat(storyChat, { moveToFirst: hasChatReturn })
  // 刷新 Story 聊天时不依赖 info store 里的临时会话快照，按用户保存当前故事 id，
  // 由聊天页直接从 storySessionRepository 读取原始 events。
  rememberStoryChatHandoff(record.sessionId)
  logEvent('story_enter_chat_mode', {
    conversation: storyChat.init.conversation,
    session: record?.sessionId || ''
  })
  // 进入聊天模式时由聊天页临时挂载当前会话。
  // 如果当前剧场是从手机聊天列表进入的，要把原入口带给聊天模式；
  // 否则普通聊天返回剧场后，剧场第二次返回会误落到 Story 流。
  const storySceneReturnTo = String(mainStore.storySceneReturnTo || '')
  router.push({
    name: 'chat',
    params: route.params.lang ? { lang: route.params.lang } : {},
    query: {
      storySessionId: record.sessionId,
      ...(storySceneReturnTo ? { returnTo: storySceneReturnTo } : {})
    }
  })
}

// 剩下这三个还是视觉占位；羽毛笔和 play 单独渲染
const TOOL_PATHS = {
  history: 'M12 7v5l3 2M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4',
  feather: 'M19 5c-4 0-9 3-11 9l-3 6 6-3c6-2 9-7 9-11zM9 14l5-5',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4',
  chatMode: 'M13 5h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-6M11 12H3m4-4-4 4 4 4',
  play: 'M7 5l12 7-12 7z'
}
</script>

<style lang="scss" scoped>
  .story-scene {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 100vh;
    height: 100dvh;
    overflow: hidden;
    background: #000;
    color: #fff;
    display: flex;
    justify-content: center;

    // 宽屏下的背景：左侧被角色图盖住，右侧聊天区半透明后透出来。
    // 只做轻度模糊（保留画面细节，别糊成一片色块），再压暗保证文字对比。
    @media (min-width: 768px) {
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: center / cover no-repeat var(--story-scene-poster, none);
        filter: blur(10px) brightness(0.62) saturate(1.05);
        transform: scale(1.06);
      }
    }
  }

  .story-scene-frame {
    position: relative;
    width: 100%;
    height: 100%;
    max-width: min(100%, 100dvh * 9 / 16);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  // 窄屏不是三列布局：侧栏收起时直接不占位
  //（宽屏下收起只是宽度 0，宽度要参与开合过渡）
  @media (max-width: 767px) {
    // 窄屏侧栏是全屏浮层：铺满全屏盖住剧场，而不是和正文挤成上下两半。
    // 不要用 display:none 切换：display 不参与过渡，开合会「突然闪出来 / 消失」。
    // 收起态用位移 + 透明度藏到屏幕外，和打开态之间做平滑过渡。
    .story-scene-frame > .story-scene-sidebar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 60;
      display: flex;
      width: 100%;
      height: 100vh;
      height: 100dvh;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transform: translateX(100%);
      transition:
        transform 300ms cubic-bezier(0.22, 0.61, 0.36, 1),
        opacity 200ms ease,
        visibility 0s linear 300ms;
    }

    .story-scene-frame.has-settings > .story-scene-sidebar {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transform: translateX(0);
      transition:
        transform 300ms cubic-bezier(0.22, 0.61, 0.36, 1),
        opacity 180ms ease,
        visibility 0s;
    }

    // RTL 从左侧滑入
    .story-scene-frame:dir(rtl) > .story-scene-sidebar {
      transform: translateX(-100%);
    }

    .story-scene-frame.has-settings:dir(rtl) > .story-scene-sidebar {
      transform: translateX(0);
    }
  }

  .story-scene-visual {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
  }

  .story-scene-content {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .story-scene-bottom-controls {
    position: relative;
    flex: 0 0 auto;
  }

  .story-scene-scroll {
    position: relative;
    // flex-basis 必须是 0：iOS Safari 用 auto 时会把元素撑到内容高度而不是在内部滚动
    flex: 1 1 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: none;
    // iOS Safari：声明这层自己处理纵向手势，避免父级的 overflow 层把滑动吞掉
    touch-action: pan-y;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
    // 自己接管底部跟随，关掉浏览器滚动锚定，避免两套滚动补偿互相打架导致抖动
    overflow-anchor: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  @media (min-width: 768px) {
    .story-scene {
      justify-content: stretch;
    }

    .story-scene-frame {
      display: flex;
      flex-direction: row;
      width: 100%;
      max-width: none;
    }

    // 左侧画面：右侧栏开合时只改 flex-basis，图片跟着容器平滑缩放。
    // 不用 grid-template-columns 过渡：Safari 不支持，宽度过渡各端都稳。
    .story-scene-visual {
      position: relative;
      inset: auto;
      z-index: auto;
      flex: 0 0 33.3333%;
      width: auto;
      transition: flex-basis 320ms cubic-bezier(0.22, 0.61, 0.36, 1);
    }

    .story-scene-frame.has-settings .story-scene-visual {
      flex-basis: 30%;
    }

    // 右侧栏收起时宽度为 0（不用 display:none，宽度才能参与过渡）
    .story-scene-frame > .story-scene-sidebar {
      flex: 0 0 auto;
      width: 0;
      min-width: 0;
      overflow: hidden;
      transition: width 320ms cubic-bezier(0.22, 0.61, 0.36, 1);
    }

    .story-scene-frame.has-settings > .story-scene-sidebar {
      width: max(17rem, 20%);
    }

    .story-scene-visual,
    .story-scene-content,
    .story-settings.is-inline {
      min-width: 0;
      min-height: 0;
      height: 100%;
    }

    .story-scene-visual-back {
      position: absolute;
      top: calc(env(safe-area-inset-top, 0px) + 1.25rem);
      inset-inline-start: 1.5rem;
      z-index: 3;
      display: flex;
      width: 2.5rem;
      height: 2.5rem;
      align-items: center;
      justify-content: center;
      padding: 0;
      border: 1px solid rgba(255, 255, 255, 0.28);
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.42);
      color: #fff;
      backdrop-filter: blur(8px);
      cursor: pointer;

      svg {
        width: 70%;
        height: 70%;
      }
    }

    .story-scene-content {
      z-index: auto;
      flex: 1 1 auto;
      width: auto;
      height: 100%;
      min-height: 0;
      // 外层固定不滚：顶部栏和底部工具条都在里面，外层一旦滚动它们会跟着抖。
      // 消息滚动统一交给内层 .story-scene-scroll。
      overflow: hidden;
      overflow-anchor: none;
      // 半透明：让背后模糊的角色图透出来，和聊天页一样不是一块死黑
      background: rgba(10, 9, 15, 0.65);
      border-inline-start: 1px solid rgba(255, 255, 255, 0.01);
    }

    .story-scene-content .story-scene-top {
      background: linear-gradient(to bottom, rgba(0, 0, 0, 0.55), transparent);
    }

    .story-scene-content .story-scene-top .story-scene-back {
      display: none;
    }

    .story-scene-content .story-scene-caption,
    .story-scene-content .story-scene-choices {
      margin-left: calc(22 / 16 * 1rem);
      margin-right: calc(22 / 16 * 1rem);
    }

    .story-scene-content .story-scene-caption {
      bottom: auto;
    }
  }

  .story-scene-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 20%;
  }

  // 背景视频播放入口：桌面放在左侧画面右下角，手机放在内容层右下角
  .story-scene-playbg {
    position: absolute;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    padding: 0;
    border: 0;
    background: transparent;
    color: rgba(255, 255, 255, 0.58);
    cursor: pointer;
    opacity: 0.72;
    transition: color 0.2s ease, opacity 0.2s ease, transform 0.2s ease;

    svg {
      width: 1.15rem;
      height: 1.15rem;
      margin-left: 2px;
      filter: drop-shadow(0 0.1rem 0.2rem rgba(0, 0, 0, 0.65));
    }

    &:hover,
    &:focus-visible {
      background: transparent;
      color: #ffef63;
      opacity: 1;
      outline: none;
    }

    &:active {
      transform: scale(0.92);
    }
  }

  .story-scene-playbg--visual {
    // right: calc(18 / 16 * 1rem);
    // bottom: calc(18 / 16 * 1rem);
    right:0.1rem;
    bottom:0.1rem;
  }

  .story-scene-playbg--content {
    display: none;
  }

  @media (max-width: 767px) {
    // 手机端背景图是整屏底层，按钮放在视觉层里会被内容层挡住
    .story-scene-playbg--visual {
      display: none;
    }

    .story-scene-playbg--content {
      display: flex;
      right: calc(18 / 16 * 1rem);
      // 锚定真实底部控件上方，随输入条高度变化，不再使用固定偏移。
      bottom: calc(100% + 12 / 16 * 1rem);
    }
  }

  .story-scene-visual::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(to bottom, rgba(0, 0, 0, 0.08), rgba(0, 0, 0, 0.72));
    pointer-events: none;
  }

  .story-scene-visual-back {
    display: none;
  }

  @media (min-width: 768px) {
    .story-scene-visual-back {
      display: flex;
    }
  }

  .story-scene-top {
    position: relative;
    z-index: 2;
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: calc(10 / 16 * 1rem);
    padding: calc(env(safe-area-inset-top, 0px) + 12 / 16 * 1rem) calc(14 / 16 * 1rem) calc(12 / 16 * 1rem);
    background: linear-gradient(to bottom, rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0));

    .story-scene-back {
      flex: 0 0 auto;
      width: calc(32 / 16 * 1rem);
      height: calc(32 / 16 * 1rem);
      padding: 0;
      border: 0;
      background: transparent;
      color: #fff;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;

      svg {
        width: 100%;
        height: 100%;
      }
    }

    .story-scene-avatar {
      flex: 0 0 auto;
      width: calc(40 / 16 * 1rem);
      height: calc(40 / 16 * 1rem);
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid rgba(255, 255, 255, 0.4);
      transition: border-color 0.2s ease, transform 0.2s ease;
    }

    .story-scene-character-link {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      align-items: center;
      gap: calc(10 / 16 * 1rem);
      cursor: pointer;
      transition: opacity 0.2s ease;

      &:hover {
        opacity: 0.86;

        .story-scene-avatar {
          // border-color: #ffef63;
          transform: scale(1.06);
        }

        .story-scene-name {
          color: #ffef63;
        }
      }

      &:focus-visible {
        outline: 2px solid #ffef63;
        outline-offset: 4px;
        border-radius: 8px;
      }
    }

  .story-scene-names {
      flex: 1 1 auto;
      min-width: 0;

      .story-scene-name {
        font-size: calc(16 / 16 * 1rem);
        font-weight: 600;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .story-scene-status {
        margin-top: calc(2 / 16 * 1rem);
        font-size: calc(12 / 16 * 1rem);
        color: rgba(255, 255, 255, 0.7);
        transition: color 0.2s ease;

        // 生成中：和菜单高亮同一个黄色
        &.is-writing {
          color: #ffef63;
        }
      }
    }

    .story-scene-orb {
      flex: 0 0 auto;
      width: calc(36 / 16 * 1rem);
      height: calc(36 / 16 * 1rem);
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.35);
      background: rgba(255, 255, 255, 0.12);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;

      svg {
        width: 58%;
        height: 58%;
      }
    }

    .story-scene-settings-menu {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      width: calc(36 / 16 * 1rem);
      height: calc(36 / 16 * 1rem);
      padding: 0;
      border: 1px solid rgba(255, 255, 255, 0.28);
      border-radius: 0.7rem;
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
      backdrop-filter: blur(8px);
      cursor: pointer;

      &.is-active {
        border-color: rgba(255, 239, 99, 0.8);
        background: rgba(255, 239, 99, 0.16);
        color: #ffef63;
      }

      &:focus-visible {
        outline: 2px solid #ffef63;
        outline-offset: 2px;
      }

      svg {
        width: 76%;
        height: 76%;
      }
    }
  }

  .story-scene-spacer {
    flex: 1 1 auto;
    min-height: 0;
  }

  .story-scene-generating {
    position: absolute;
    top: 50%;
    right: 0;
    left: 0;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: center;
    transform: translateY(-50%);
    color: #fff;
    font-size: calc(16 / 16 * 1rem);
    font-weight: 400;
    pointer-events: none;
  }

  .story-scene-generating-dots {
    width: 1.5em;
    overflow: hidden;
    text-align: left;
    animation: story-scene-generating-dots 1.2s steps(4, end) infinite;
  }

  @keyframes story-scene-generating-dots {
    0%, 25% { width: 0; }
    50% { width: 0.5em; }
    75% { width: 1em; }
    100% { width: 1.5em; }
  }

  .story-scene-caption {
    bottom: 0;
    position: relative;
    z-index: 2;
    flex: 0 0 auto;
    padding: calc(18 / 16 * 1rem) calc(18 / 16 * 1rem) calc(16 / 16 * 1rem);
    // 消息区本身透明，只让每条消息气泡有底色，背后的角色图/模糊层能透出来
    background: transparent;
    // 当前叙事放在画面中下方，不贴着底部工具条
    margin-bottom: clamp(3.5rem, 10vh, 8rem);
    cursor: pointer;
    // 书写框开合时消息区上下滑动；顶栏不在这个容器里，不会被带动
    transition: transform 280ms cubic-bezier(0.22, 0.61, 0.36, 1);

    .story-scene-message-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .story-scene-message {
      padding: 0.75rem 0.9rem;
      border-radius: 0.75rem;
      background: rgba(255, 255, 255, 0.06);

      &.is-user {
        background: rgba(120, 106, 200, 0.18);
      }

      &.is-streaming {
        opacity: 0.96;
        position: relative;

        // 流式光标贴在气泡右下角，用绝对定位：不参与换行排版，
        // 否则光标落到行尾时会把气泡撑高一行，下一个字回来又缩回，看起来一直在抖。
        .story-scene-text::after {
          content: '';
          position: absolute;
          right: 0.6rem;
          bottom: 0.45rem;
          width: 2px;
          height: 1em;
          pointer-events: none;
          background: currentColor;
          animation: story-stream-caret 0.9s steps(1) infinite;
        }
      }
    }
    .story-scene-text {
      margin: 0;
      font-size: calc(16 / 16 * 1rem);
      line-height: 1.75;
      color: #fff;
      white-space: pre-wrap;
      overflow-wrap: anywhere;

      // *動作*：和會話聊天頁的動作文字一致使用橙黃色；星號作為格式標記不輸出
      .is-emphasis {
        color: #df8461;
      }

      .is-dialogue {
        color: #fff;
      }

      .is-bold {
        font-weight: 700;
      }
    }

    // 这一拍的配图：靠左，压在正文下方
    .story-scene-image,
    .story-scene-video {
      display: block;
      margin: calc(12 / 16 * 1rem) auto 0 0;
      max-width: 46%;
      max-height: 34dvh;
      border-radius: calc(12 / 16 * 1rem);
      object-fit: contain;
      cursor: default;
    }

    // 生成中的图片卡片：和普通聊天一致，进度透明浮层盖在图片上
    .story-scene-media {
      position: relative;
      display: inline-block;
      margin-top: calc(12 / 16 * 1rem);
      max-width: 46%;
      border-radius: calc(12 / 16 * 1rem);
      overflow: hidden;
      vertical-align: top;
    }

    // 生成完成后按普通图片显示，不再套 9:16 黑底卡片
    .story-scene-media .story-scene-task-image {
      margin: 0;
      max-width: 100%;
    }

    // 生成中才切到固定比例的图片卡片，与 chat-content 的 .ai_task 一致
    .story-scene-media.is-generating {
      width: 46%;
      aspect-ratio: 176 / 256;
      background: #000;
    }

    .story-scene-media.is-generating .story-scene-task-image {
      width: 100%;
      height: 100%;
      max-width: none;
      max-height: none;
      object-fit: cover;
      object-position: center top;
    }

    .story-scene-media.is-generating .story-scene-media-progress {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: calc(10 / 16 * 1rem);
      border-radius: inherit;
      background: transparent;
      line-height: 1.2;
    }

    .story-scene-media-progress {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .story-scene-media-progress-text {
      margin-top: calc(40 / 16 * 1rem);
      margin-bottom: calc(8 / 16 * 1rem);
      color: #fff;
      font-size: calc(22 / 16 * 1rem);
      font-weight: 700;
    }

    .story-scene-media-progress-bar {
      width: 80%;
      height: calc(8 / 16 * 1rem);
      overflow: hidden;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.3);
    }

    .story-scene-media-progress-fill {
      height: 100%;
      border-radius: inherit;
      background: #9d74fe;
      transition: width 0.3s ease;
    }

    @keyframes story-advance-hint-in {
      from {
        opacity: 0;
        transform: translateY(calc(6 / 16 * 1rem));
      }

      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .story-scene-hint {
      margin: calc(8 / 16 * 1rem) 0 0;
      font-size: calc(13 / 16 * 1rem);
      color: rgba(255, 255, 255, 0.6);

      &.is-error {
        color: #ff8a8a;
      }
    }

    .story-scene-generating {
      position: absolute;
      top: 50%;
      right: 0;
      left: 0;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: center;
      transform: translateY(-50%);
      gap: 0;
      background: transparent;
      color: #fff;
      font-size: calc(16 / 16 * 1rem);
      font-weight: 400;
      pointer-events: none;
    }

    .story-scene-generating-dots {
      width: 1.5em;
      overflow: hidden;
      text-align: left;
      animation: story-scene-generating-dots 1.2s steps(4, end) infinite;
    }

    @keyframes story-scene-generating-dots {
      0%, 25% { width: 0; }
      50% { width: 0.5em; }
      75% { width: 1em; }
      100% { width: 1.5em; }
    }
  }

  // 分支选择面板：占掉文字的槽位，把它顶上去
  .story-scene-choices {
    position: relative;
    z-index: 2;
    flex: 0 0 auto;
    margin: 0 calc(14 / 16 * 1rem) calc(10 / 16 * 1rem);
    padding: calc(16 / 16 * 1rem);
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: calc(20 / 16 * 1rem);
    background: rgba(18, 16, 26, 0.78);
    backdrop-filter: blur(10px);

    .story-scene-choices-head {
      margin-bottom: calc(12 / 16 * 1rem);

      .story-scene-choices-title {
        font-size: calc(20 / 16 * 1rem);
        font-weight: 700;
        color: #fff;
      }

      .story-scene-choices-sub {
        margin-top: calc(4 / 16 * 1rem);
        font-size: calc(13 / 16 * 1rem);
        color: rgba(255, 255, 255, 0.6);
      }
    }

    .story-scene-choice {
      width: 100%;
      display: flex;
      align-items: center;
      gap: calc(10 / 16 * 1rem);
      padding: calc(12 / 16 * 1rem) calc(12 / 16 * 1rem);
      margin-bottom: calc(8 / 16 * 1rem);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: calc(12 / 16 * 1rem);
      background: rgba(255, 255, 255, 0.06);
      text-align: start;
      cursor: pointer;
      transition: background-color 0.2s ease, border-color 0.2s ease;

      &:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 239, 99, 0.5);
      }

      &:disabled {
        opacity: 0.45;
        cursor: default;
      }

      .story-scene-choice-spark {
        flex: 0 0 auto;
        font-size: calc(12 / 16 * 1rem);
        line-height: 1;
        color: #ffef63;
      }

      .story-scene-choice-text {
        flex: 1 1 auto;
        min-width: 0;
        font-size: calc(15 / 16 * 1rem);
        line-height: 1.5;
        color: #fff;
      }

      .story-scene-choice-arrow {
        line-height: 1;
        flex: 0 0 auto;
        width: calc(16 / 16 * 1rem);
        height: calc(16 / 16 * 1rem);
        color: rgba(255, 255, 255, 0.75);

        svg {
          width: 100%;
          height: 100%;
        }
      }
    }

    .story-scene-hint {
      margin: 0 0 calc(10 / 16 * 1rem);
      font-size: calc(13 / 16 * 1rem);
      color: rgba(255, 255, 255, 0.6);

      &.is-error {
        color: #ff8a8a;
      }
    }

    .story-scene-input {
      display: flex;
      align-items: center;
      gap: calc(8 / 16 * 1rem);
      margin-top: calc(4 / 16 * 1rem);

      .story-scene-input-field {
        flex: 1 1 auto;
        min-width: 0;
        height: calc(40 / 16 * 1rem);
        padding: 0 calc(12 / 16 * 1rem);
        border: 0;
        background: transparent;
        color: #fff;
        font-size: calc(15 / 16 * 1rem);
        outline: none;

        &::placeholder {
          color: rgba(255, 255, 255, 0.45);
        }
      }

      .story-scene-input-send {
        flex: 0 0 auto;
        width: calc(34 / 16 * 1rem);
        height: calc(34 / 16 * 1rem);
        padding: 0;
        border: 1px solid rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.1);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;

        svg {
          width: 55%;
          height: 55%;
        }

        &:disabled {
          opacity: 0.45;
          cursor: default;
        }
      }
    }
  }

  // 羽毛笔唤起的输入条：作为消息区与工具条之间的独立布局项，
  // 高度随内容增长，由 flex 把上方消息区一起顶上去。
  .story-scene-typing {
    position: relative;
    // 低于工具条：倍速菜单从工具条向上弹出时会盖在输入条上方，仍然可点
    z-index: 1;
    flex: 0 0 auto;
    margin: 0 calc(14 / 16 * 1rem) calc(8 / 16 * 1rem);
    display: flex;
    align-items: flex-end;
    gap: calc(8 / 16 * 1rem);
    padding: calc(8 / 16 * 1rem) calc(12 / 16 * 1rem);
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: calc(14 / 16 * 1rem);
    background: rgba(18, 16, 26, 0.94);
    backdrop-filter: blur(8px);
    // 跟随输入框预留区做淡入淡出，避免直接跳出来
    opacity: 1;
    transform: translateY(0);

    &.story-typing-enter-active,
    &.story-typing-leave-active {
      transition: opacity 220ms ease, transform 280ms cubic-bezier(0.22, 0.61, 0.36, 1);
    }

    &.story-typing-enter-from,
    &.story-typing-leave-to {
      opacity: 0;
      transform: translateY(0.6rem);
    }

    &.story-typing-enter-to,
    &.story-typing-leave-from {
      opacity: 1;
      transform: translateY(0);
    }

    .story-scene-typing-field {
      box-sizing: border-box;
      flex: 1 1 auto;
      min-width: 0;
      min-height: calc(38 / 16 * 1rem);
      max-height: calc(112 / 16 * 1rem);
      padding: calc(8 / 16 * 1rem) 0;
      border: 0;
      background: transparent;
      color: #fff;
      font: inherit;
      font-size: calc(15 / 16 * 1rem);
      line-height: 1.5;
      resize: none;
      overflow-y: auto;
      outline: none;
      // 滚动条隐藏，但到上限后仍可继续滚动查看全部内容
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }

      &::placeholder {
        color: rgba(255, 255, 255, 0.45);
      }
    }

    .story-scene-typing-send {
      flex: 0 0 auto;
      width: calc(34 / 16 * 1rem);
      height: calc(34 / 16 * 1rem);
      padding: 0;
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;

      svg {
        width: 55%;
        height: 55%;
      }

      &:disabled {
        opacity: 0.45;
        cursor: default;
      }
    }
  }

  .story-scene-toolbar {
    position: relative;
    // 高于输入条：弹在上方的倍速菜单不会被输入条挡住
    z-index: 3;
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: calc(12 / 16 * 1rem) calc(22 / 16 * 1rem)
      calc(env(safe-area-inset-bottom, 0px) + 14 / 16 * 1rem);
    // 和消息区一致：不铺整条深色底，图标用自身投影保证在亮色画面上也看得清
    background: transparent;

    // 首次进入的提示框：浮在工具条上方，不占消息流高度，开场白再长也不会被顶出可视区
    .story-scene-advance-hint {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 100%;
      z-index: 1;
      // 只是提示，点击要穿透到下面的「点空白处推进」
      pointer-events: none;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: calc(6 / 16 * 1rem);
      width: fit-content;
      max-width: calc(100% - calc(32 / 16 * 1rem));
      margin: 0 auto calc(10 / 16 * 1rem);
      padding: calc(7 / 16 * 1rem) calc(14 / 16 * 1rem);
      border: 1px solid rgba(255, 239, 99, 0.45);
      border-radius: 999px;
      background: rgba(18, 16, 26, 0.9);
      backdrop-filter: blur(8px);
      color: #ffef63;
      font-size: calc(13 / 16 * 1rem);
      line-height: 1.4;
      text-align: center;
      animation: story-advance-hint-in 320ms ease both;

      svg {
        display: block;
        width: 1rem;
        height: 1rem;
      }
    }

    .story-scene-tool {
      width: calc(34 / 16 * 1rem);
      height: calc(34 / 16 * 1rem);
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: rgba(255, 255, 255, 0.85);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: default;
      transition: color 0.2s ease, background-color 0.2s ease;

      svg {
        width: 100%;
        height: 100%;
        // 工具条不再铺底色，靠投影让图标在亮色画面上也有轮廓
        filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.5));
        transition: transform 0.22s ease;
      }

      // 可点的两个：羽毛笔、播放/停止
      &.pointer {
        cursor: pointer;
      }

      // 悬浮：图标微放大、变成高亮黄，并露出一层淡底；按下时轻微回缩
      @media (hover: hover) {
        &.pointer:hover {
          background: rgba(255, 255, 255, 0.08);
          color: #ffef63;

          svg {
            transform: scale(1.12);
          }
        }

        &.pointer:active svg {
          transform: scale(0.94);
        }
      }

      // 生成中 / 选项面板开着时，羽毛笔禁用
      &.is-locked {
        opacity: 0.35;
        cursor: default;
      }

      &.is-active {
        color: #ffef63;
      }
    }
  }

  // 流式吐字时文末的光标
  @keyframes story-stream-caret {
    0%, 49% { opacity: 1; }
    50%, 100% { opacity: 0; }
  }

  // 手机端字号兜底：useSetFontSize 把根字号压到 10px 上下，
  // 上面 calc(16 / 16 * 1rem) 写法的正文实际只有 10px 出头，读起来很吃力。
  // 这里只覆盖字号（间距/布局继续用 rem），桌面端保持原来的随视口缩放。
  @media (max-width: 767px) {
    .story-scene-top {
      .story-scene-name { font-size: 16px; }
      .story-scene-status { font-size: 12px; }
    }

    .story-scene-caption {
      .story-scene-text {
        font-size: 17px;
        line-height: 1.7;
      }

      .story-scene-hint { font-size: 13px; }
      .story-scene-generating { font-size: 14px; }

      // 气泡原来只有 6% 白底，压在角色图上几乎看不出边界；
      // 手机端换成更实的深色底（降低透明度），保证白字可读。
      .story-scene-message {
        background: rgba(10, 9, 15, 0.62);

        &.is-user {
          background: rgba(74, 58, 140, 0.7);
        }
      }
    }

    .story-scene-choices {
      .story-scene-choices-title { font-size: 20px; }
      .story-scene-choices-sub { font-size: 13px; }
      .story-scene-hint { font-size: 13px; }
      .story-scene-choice-spark { font-size: 12px; }
      .story-scene-choice-text { font-size: 16px; }
      .story-scene-input-field { font-size: 15px; }
    }

    .story-scene-typing .story-scene-typing-field { font-size: 15px; }

    .story-scene-toolbar {
      .story-scene-advance-hint { font-size: 13px; }
    }
  }
</style>

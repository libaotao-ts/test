<template>
  <div ref="sidebarRootRef" class="chat-right-sidebar-wrapper">
    <!-- Right sidebar -->
    <div class="sidebar-body">
    <section class="sidebar-character-header" v-if="displayCharacter.uuid">
      <div class="character-summary">
        <figure class="avatar avatar-xl character-avatar">
          <img :src="displayCharacter.avatar || displayCharacter.cover" :alt="t('chat.imageAlt')" @error="handleMediaError" />
        </figure>
        <div class="character-summary-copy">
          <div class="character-name-row">
            <h1>
              <span ref="characterNameRef" class="character-name-text"><span ref="characterNameTextRef">{{ characterNameText }}</span><img class="character-gender-icon" :src="genderImg(displayCharacter.gender)" alt="" /></span>
            </h1>
            <button type="button" class="profile-link" @click="gotoRole">
              {{ $t('chat.profile') }} <span aria-hidden="true">›</span>
            </button>
          </div>
          <div v-if="characterMetaText" class="character-meta">{{ characterMetaText }}</div>
        </div>
      </div>

      <p
        ref="characterIntroRef"
        class="character-intro"
        :class="{ expanded: characterIntroExpanded, 'is-collapsible': characterIntroOverflow }"
        :role="characterIntroOverflow ? 'button' : undefined"
        :tabindex="characterIntroOverflow ? 0 : undefined"
        :aria-expanded="characterIntroOverflow ? characterIntroExpanded : undefined"
        @click="toggleCharacterIntro"
        @keydown.enter.prevent="toggleCharacterIntro"
      >
        <span class="character-intro-label">{{ $t('chat.intro') }}：</span>{{ displayCharacter.bio }}
        <button
          v-if="characterIntroOverflow"
          type="button"
          class="character-intro-expand-button"
          :aria-label="$t(characterIntroExpanded ? 'persona.showLess' : 'persona.showMore')"
          :aria-expanded="characterIntroExpanded"
          @click.stop="toggleCharacterIntro"
        >
          <span class="character-intro-expand-chevron" aria-hidden="true">⌄</span>
        </button>
      </p>
      <div v-if="displayCharacter.personality?.length" class="character-tags">
        <span v-for="(item, index) in displayCharacter.personality" :key="index" class="character-tag">
          {{ item }}
        </span>
      </div>
    </section>
    <!-- 自动生成图片弹框 -->
    <Teleport to="body">
      <div v-if="showAutoGemDialog" class="auto-gem-dialog-mask" @click.self="cancelAutoGemDialog">
        <div class="auto-gem-dialog" role="dialog" aria-modal="true">
          <p class="auto-gem-dialog-text">{{ $t('chat.sceneToImageDescription') }}</p>
          <label class="auto-gem-all-characters">
            <input v-model="applyAutoGemToAll" type="checkbox" />
            <span>{{ $t('chat.applyToAllCharacters') }}</span>
          </label>
          <button type="button" class="auto-gem-confirm" @click="confirmAutoGemDialog">
            {{ $t('chat.enableAutoImage') }}
          </button>
        </div>
        <button type="button" class="auto-gem-dialog-close" :aria-label="$t('common.close')" @click="cancelAutoGemDialog">×</button>
      </div>
    </Teleport>
    <Teleport to="body">
      <div v-if="showReportDialog" class="report-dialog-mask" @click.self="closeReportDialog">
        <section
          class="report-dialog"
          role="dialog"
          aria-modal="true"
          :aria-label="$t('chat.report.button')"
        >
          <header class="report-dialog-header">
            <button
              type="button"
              class="report-dialog-back"
              :aria-label="$t('common.back')"
              @click="closeReportDialog"
            >
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">
                <path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
            <h2>{{ $t('chat.report.button') }}</h2>
          </header>

          <div class="report-dialog-body">
            <section class="report-panel">
              <div class="report-panel-title">
                <span class="report-panel-title-icon" aria-hidden="true">✦</span>
                <span>{{ $t('chat.report.contentLabel') }}</span>
                <span class="report-required" aria-hidden="true">*</span>
              </div>
              <div class="report-tag-list">
                <button
                  v-for="tag in reportTags"
                  :key="tag"
                  type="button"
                  class="report-tag"
                  :class="{ active: selectedReportTags.includes(tag) }"
                  :aria-pressed="selectedReportTags.includes(tag)"
                  @click="toggleReportTag(tag)"
                >
                  {{ $t(`chat.report.tags.${tag}`) }}
                </button>
              </div>
            </section>

            <section class="report-panel">
              <div class="report-panel-title">
                <span class="report-panel-title-icon" aria-hidden="true">✦</span>
                <span>{{ $t('chat.report.descriptionLabel') }}</span>
                <span class="report-required" aria-hidden="true">*</span>
              </div>
              <textarea
                v-model="reportDescription"
                class="report-description"
                :placeholder="$t('chat.report.descriptionPlaceholder')"
              ></textarea>
            </section>

            <section class="report-panel">
              <div class="report-panel-title">
                <span class="report-panel-title-icon" aria-hidden="true">✦</span>
                <span>{{ $t('chat.report.emailLabel') }}</span>
              </div>
              <input
                v-model="reportEmail"
                class="report-email"
                type="email"
                :placeholder="$t('chat.report.emailPlaceholder')"
              />
            </section>
          </div>

          <button
            type="button"
            class="report-submit-btn"
            :disabled="reportSubmitting"
            @click="submitReportForm"
          >
            {{ reportSubmitting ? $t('chat.report.submitting') : $t('chat.report.button') }}
          </button>
        </section>
      </div>
    </Teleport>
    <div class="right-sidebar-head share-media" v-if="displayCharacter.uuid">
      <div class="about-media-tabs">
        <nav class="functional-tabs" aria-label="Chat sidebar sections">
          <div class="nav nav-tabs" id="nav-tab">
            <a
              class="nav-item nav-link"
              :class="{ active: activeTab === 'persona' }"
              @click.prevent="selectTab('persona')"
              href="#your-persona"
            >
              {{ $t('chat.chatPersona') }}
            </a>
            <a
              class="nav-item nav-link"
              :class="{ active: activeTab === 'official' }"
              @click.prevent="selectTab('official')"
              href="#official-tab"
            >
              {{ $t('chat.official') }}
            </a>
            <a
              class="nav-item nav-link"
              :class="{ active: activeTab === 'gallary' }"
              @click.prevent="selectTab('gallary')"
              href="#gallary-image"
            >
              {{ $t('chat.gallery') }}
            </a>
            <a
              class="nav-item nav-link"
              :class="{ active: activeTab === 'video' }"
              @click.prevent="selectTab('video')"
              href="#video-tab"
            >
              {{ $t('chat.video') }}
            </a>
          </div>
        </nav>

        <div class="tab-content" id="nav-tabContent">
          <div
            class="tab-pane fade show"
            :class="{ active: activeTab === 'official' }"
            id="official-tab"
          >
            <div v-if="officialDescriptionText" class="official-description">
              {{ officialDescriptionText }}
            </div>
            <div v-if="officialPhotos.length" class="gallary-image official-photo-grid">
              <div
                v-if="isUnlockAllBtn"
                class="unlock pointer"
                @click="clickUnlockAll"
                role="button"
                :aria-label="$t('unlock.unlockPhotos')"
              >
                <span class="unlock-badge" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="4" y="10.5" width="16" height="10" rx="2.5"></rect>
                    <path d="M8 10.5V7.8A4 4 0 0 1 16 7.8v2.7"></path>
                  </svg>
                </span>
                <span class="unlock-text">{{ $t('unlock.unlockPhotos') }}</span>
                <span class="unlock-action">{{ $t('unlock.unlockAllButton') }}</span>
              </div>
              <div class="gallary-container">
                <div
                  v-for="(i, index) in officialPhotos"
                  :key="i.sku"
                  class="item pointer"
                  @click="clickPhoto(i, true, index)"
                >
                  <div v-if="!i.large" class="mask"><UnlockBadge class="unlock-badge-box" /></div>
                  <img v-if="i.large" v-lazyload.noreload="i.large" alt="" @error="handleMediaError" />
                  <img v-else v-lazyload.noreload="i.blur" alt="" @error="handleMediaError" />
                  <div v-if="i.large" class="make-it-move pointer" @click.stop="makeItMove(i)">
                    <img src="@/assets/pic/move_img.png" alt="">
                    <span>{{ $t('chat.makeItMove') }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            class="tab-pane fade show"
            :class="{ active: activeTab === 'gallary' }"
            id="gallary-image"
          >
            <div class="gallary-image">
              <div class="gallary-container">
                <div
                  v-for="(i, index) in galleryImages"
                  :key="i.task_id || ('gallery-' + index)"
                  class="item pointer"
                  @click="clickGalleryImage(i, index)"
                >
                  <div class="delete-btn pointer" @click.stop="deletePhoto(i)">×</div>
                  <img v-lazyload.noreload="i.large" alt="" @error="handleMediaError" />
                  <div v-if="i.paid === false" class="gallery-paid-overlay pointer" @click.stop="router.push(getStorePath())">
                    <UnlockBadge class="gallery-paid-unlock-badge" />
                    <span>{{ $t('chat.getPro') }}</span>
                  </div>
                  <div class="make-it-move pointer" @click.stop="makeItMove(i)">
                    <img src="@/assets/pic/move_img.png" alt="">
                    <span>{{ $t('chat.makeItMove') }}</span>
                  </div>
                </div>
                <div v-if="!galleryImages.length && !isMediaLoading" class="video-empty">
                  {{ $t('chat.noImage') }}
                </div>
              </div>
            </div>
          </div>

          <div
            class="tab-pane fade show"
            :class="{ active: activeTab === 'video' }"
            id="video-tab"
          >
            <div class="video-container">
              <div
                v-for="(v, index) in galleryVideos"
                :key="v.task_id || ('video-' + index)"
                class="item pointer"
                @click="openVideoPreview(v)"
              >
                <div class="delete-btn pointer" @click.stop="deleteGenerated(v)">×</div>
                <!-- 卡片只做封面：点击整块打开全屏预览，避免 150px 的小播放器在手机上没法看 -->
                <video
                  :src="v.video"
                  :poster="v.cover || ''"
                  muted
                  playsinline
                  preload="metadata"
                  @loadedmetadata="seekVideoCoverFrame($event.currentTarget, Boolean(v.cover))"
                ></video>
                <span class="video-play-badge" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z"></path>
                  </svg>
                </span>
              </div>
              <div v-if="!galleryVideos.length && !isMediaLoading" class="video-empty">{{ $t('chat.noVideo') }}</div>
            </div>
          </div>

          <div class="tab-pane fade show" :class="{ active: activeTab === 'persona' }" id="your-persona">
            <div v-if="!isPersonaLoaded" class="persona-loading">
              <el-icon class="generating-spin"><Loading /></el-icon>
              <span>{{ $t('common.loading') }}</span>
            </div>
            <div v-else-if="!hasPersona" class="persona-empty">
              <div class="empty-icon">✦</div>
              <div class="empty-text">{{ $t('persona.noPersona') }}</div>
              <div class="create-persona-btn pointer" @click="goCreatePersona">{{ $t('persona.goCreate') }}</div>
            </div>
            <div v-else-if="currentPersona" class="persona-current">
              <div class="persona-current-card">
                <div class="persona-card-main">
                  <div class="persona-avatar">
                    <img :src="currentPersona.avatar || currentPersona.cover" alt="" @error="handlePersonaMediaError" />
                  </div>
                  <div class="persona-card-copy">
                    <div class="persona-name-row">
                      <div class="persona-name">{{ currentPersona.name }}</div>
                      <button type="button" class="persona-edit-button" :aria-label="$t('persona.edit')" @click="goEditPersona">
                        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                        </svg>
                      </button>
                    </div>
                    <div
                      v-if="currentPersona.bio"
                      ref="personaBioRef"
                      class="persona-bio"
                      :class="{ expanded: personaBioExpanded }"
                    >
                      {{ currentPersona.bio }}
                      <button
                        v-if="personaBioOverflow"
                        type="button"
                        class="persona-expand-button"
                        :aria-label="$t(personaBioExpanded ? 'persona.showLess' : 'persona.showMore')"
                        :aria-expanded="personaBioExpanded"
                        @click="togglePersonaBio"
                      >
                        <span>{{ personaBioExpanded ? $t('persona.showLess') : $t('persona.showMore') }}</span>
                        <span class="persona-expand-chevron" aria-hidden="true">⌄</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div
                  v-if="Array.isArray(currentPersona.personality) && currentPersona.personality.length"
                  class="persona-tags"
                >
                  <div v-for="(tag, idx) in currentPersona.personality" :key="idx" class="tag">{{ tag }}</div>
                </div>
                <div class="persona-divider"></div>
                <div class="persona-others">
                  <div class="others-title">{{ $t('persona.switchTitle') }}</div>
                  <div class="persona-switch-row">
                    <button type="button" class="other-item create-other-item pointer" @click="goCreatePersona">
                      <span aria-hidden="true">＋</span>
                      <small>{{ $t('persona.goCreate') }}</small>
                    </button>
                    <div
                      ref="personaOthersListRef"
                      class="others-list"
                      :class="{ 'is-dragging': personaOthersDragging }"
                      @pointerdown="startPersonaOthersDrag"
                    >
                      <button
                        v-for="p in personaSwitcherList"
                        :key="p.uuid"
                        type="button"
                        class="other-item pointer"
                        :class="{ active: p.uuid === currentPersona?.uuid }"
                        @click="handlePersonaClick(p, $event)"
                        :title="p.name"
                      >
                        <img :src="p.avatar || p.cover" alt="" draggable="false" @error="handlePersonaMediaError" />
                        <small>{{ p.name }}</small>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 偏好设置 / 通用操作只属于聊天人设栏，图片分类栏下不展示 -->
    <template v-if="activeTab === 'persona'">
      <section class="sidebar-preferences">
        <h2>{{ $t('chat.preferences') }}</h2>
        <div class="auto-gem-toggle-row">
          <span class="auto-gem-toggle-label">{{ $t('chat.sceneToImageAuto') }}</span>
          <button
            type="button"
            class="auto-gem-toggle"
            :class="{ active: autoGemEnabled }"
            :aria-pressed="autoGemEnabled"
            :aria-label="$t('chat.sceneToImageAuto')"
            @click="toggleAutoGem"
          >
            <span class="auto-gem-toggle-thumb"></span>
          </button>
        </div>
      </section>

      <section class="sidebar-actions">
        <h2>{{ $t('chat.generalActions') }}</h2>
        <div class="sidebar-action-grid">
          <button type="button" class="character-sidebar-action" :aria-label="$t('chat.report.button')" @click="openReportDialog">
            <svg class="character-sidebar-action-icon" viewBox="0 0 1024 1024" aria-hidden="true" focusable="false"><path d="M512 0C229.235 0 0 229.23 0 512s229.235 512 512 512c282.77 0 512-229.23 512-512S794.77 0 512 0z m0 972.8C257.505 972.8 51.2 766.495 51.2 512S257.505 51.2 512 51.2 972.8 257.505 972.8 512 766.495 972.8 512 972.8z m24.35-316.897c0 10.485-11.19 18.982-24.997 18.982-13.806 0-25-8.497-25-18.982V200.349c0-10.483 11.194-18.982 25-18.982 13.807 0 24.997 8.499 24.997 18.982v455.554z m0 106.483c0 10.484-11.19 18.981-25 18.981-13.809 0-25-8.497-25-18.981 0-10.483 11.191-18.981 25-18.981 13.809-0.001 25 8.497 25 18.981z" fill="currentColor"></path></svg>
            <span>{{ $t('chat.report.button') }}</span>
          </button>
          <button type="button" class="character-sidebar-action" :aria-label="$t('role.shareCharacter')" @click="shareCharacter">
            <svg class="character-sidebar-action-icon" viewBox="0 0 1233 1024" aria-hidden="true" focusable="false"><path d="M106.73 963.912a21.561 21.561 0 0 1-7.037-0.795 49.478 49.478 0 0 1-42.101-54.584C81.763 681.57 162.108 513.958 295.449 409.214A624.886 624.886 0 0 1 656.49 283.647l29.619-1.532V120.688c0-63.947 58.5-77.962 89.65-46.812l364.162 370.404a90.218 90.218 0 0 1-2.326 141.852l-354.8 361.041a55.152 55.152 0 0 1-96.46-38.186V736.21h-36.654c-133.34 0-375.85 26.498-502.95 205.118a43.974 43.974 0 0 1-39.718 22.696z" fill="currentColor"></path></svg>
            <span>{{ $t('role.shareCharacter') }}</span>
          </button>
        </div>
      </section>
    </template>

    <!-- Image -->
  <!-- <vue-easy-lightbox
    :visible="visible"
    :index="photoIndex"
    :imgs="lightImg"
    @hide="hideFn()"
    @on-prev="handlePrev"
    @on-next="handleNext"
    style="background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(5px);"
  ></vue-easy-lightbox> -->

  <UnlockPhoto />
  <!-- 影片全屏预览：原生 dialog 在顶层（top layer），不会被手机全屏侧栏盖住 -->
  <GenerationPreview
    :task="videoPreviewTask"
    :open="Boolean(videoPreviewTask)"
    @close="videoPreviewCard = null"
  />
    </div>
  </div>
</template>

<script setup>
import { useCharacterInfo } from '@/store/info/index.ts'
import UnlockBadge from '@/components/mine/unlock-badge.vue'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { getCharacterCollection, queryCharacter, unlockAllPhoto, createRawImageTask, switchChatProfile, userChat, submitReport } from '@/utils/api'
import { openGemsInsufficientPurchase } from '@/utils/gemsInsufficientPurchase'
import { createMediaRefreshGuard, getFailedImageUrl, isExpiringMediaUrl } from '@/utils/mediaUrl'
import {
  filterDeletedGeneratedMedia,
  markGeneratedMediaDeleted
} from '@/utils/aiCreation/generatedMediaSync'
import { MEDIA_TYPE } from '@/utils/aiCreation/aiCreationModels'
import { readCharacterMediaEntries } from '@/utils/aiCreation/characterMediaEntries'
import {
  bindDefaultPersonaToConversation,
  cacheDefaultPersonaId,
  isPersonaListCacheStale,
  readPersonaListCache,
  readPersonaMap,
  writePersonaByConversation,
  writePersonaListCache
} from '@/utils/chatPersona'
import { myClickHandler } from '@/views/frontend/pages/group/myFunctions.js'
import { getPreferredLanguage, resolveSupportedLanguage } from '@/i18n'
import { getStorePath } from '@/utils/storeEntry'
import { CONVERSATION_MESSAGE_TYPE } from '@/config/constant.ts'
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
import GenerationPreview from '@/views/frontend/pages/ai-creation/components/GenerationPreview.vue'
import { seekVideoCoverFrame } from '@/utils/aiCreation/videoCoverFrame'
import defaultGenderIcon from '@/assets/pic/default.png'
import maleIcon from '@/assets/pic/male.png'
import femaleIcon from '@/assets/pic/female.png'
import nonBinaryIcon from '@/assets/pic/non-binary.png'
import { ElLoading, ElMessage, ElMessageBox } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'
import { logEvent } from '@/utils/logger'
import { storeToRefs } from 'pinia'
import { computed, inject, nextTick, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, watch } from 'vue'
import {
  getChatSidebarTab,
  resetChatSidebarTab,
  setChatSidebarTab
} from '@/utils/chatRightSidebarTab'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'


const isPersonaLoaded = ref(false)
const isMobel = useMediaQuery('(max-width: 767px)')
const router = useRouter()
const route = useRoute()
const store = useCharacterInfo()
const mainStore = useMainStore()
const setStore = settingStore()
const { t } = useI18n()
// 全局 action 弹窗，删除图片 / 视频的二次确认与角色主页保持同一套
const action = inject('actionDialog')
const { character, chatArr } = storeToRefs(store)
const { user } = storeToRefs(mainStore)
const props = defineProps({
  runtimeCharacter: {
    type: Object,
    default: () => ({})
  },
  switching: {
    type: Boolean,
    default: false
  }
})
const displayCharacter = computed(() => props.runtimeCharacter?.uuid ? props.runtimeCharacter : character.value)
const characterMetaText = computed(() => {
  const source = displayCharacter.value || {}
  const height = String(source.height ?? '').trim()
  const occupation = String(source.occupation || source.job || source.profession || '').trim()
  // 接口里的身高是纯数字，展示时补上 cm（年龄不再展示）
  const heightText = height ? (/[a-zA-Z一-鿿]/.test(height) ? height : `${height}cm`) : ''
  return [heightText, occupation].filter(Boolean).join(' · ')
})
// 官方简介为空时不再回退显示「官方」两个字
const officialDescriptionText = computed(() =>
  String(displayCharacter.value?.officialDescription || displayCharacter.value?.official || '').trim()
)

// 官方照片 / 聊天生成图片 / 聊天生成视频（来自 characterGroups 接口）
const officialPhotos = ref([])
const galleryImages = ref([])
const galleryVideos = ref([])
// 这三个 tab 的数据是异步拉回来的：loading 期间要把上一个角色的内容挡掉，
// 否则用户不等加载完就点官方/相簿/影片，会直接看到别的角色的图片和视频。
const isMediaLoading = ref(false)

// 角色主页（role-info）的 Gallery / Videos 读的是本机记录
// char-media:<userId>:<characterId>（聊天页生成完成时写入）。
// 这里通过共享 helper 读取，并过滤掉 Story 会话媒体。

// 侧栏删除与角色主页 / 个人中心相册共用同一份「已删除」标记；
// 任一入口删除后这三个位置都不再展示，普通聊天、Story 聊天和 Story 历史仍可正常查看。
const hideSidebarMedia = taskId => {
  markGeneratedMediaDeleted(taskId, user.value?.user_id)
}

const readLocalMediaEntries = () => {
  try {
    const storySessionId = String(store.chat?.storySessionId || '')
    const options = storySessionId
      ? { source: 'story', storySessionId }
      : { source: 'chat', conversationId: currentConversationId.value }
    return readCharacterMediaEntries(
      user.value?.user_id,
      displayCharacter.value?.uuid,
      options
    )
  } catch {
    return []
  }
}

// 本机记录 → 侧栏卡片结构（接口数据用的是 task_id + large / video）
const buildLocalMediaCards = () => {
  const images = []
  const videos = []
  readLocalMediaEntries().forEach((entry) => {
    const taskId = String(entry?.taskId || '')
    const url = String(entry?.resultUrl || '')
    if (!taskId || !url) return
    const base = {
      task_id: taskId,
      cover: entry.posterUrl || '',
      prompt: entry.prompt || ''
    }
    if (entry.mediaType === MEDIA_TYPE.VIDEO) videos.push({ ...base, video: url })
    else images.push({ ...base, large: url, image: url, ...(entry.paid === undefined ? {} : { paid: entry.paid }) })
  })
  return { images, videos }
}

// 接口数据在前（签名地址更新），本机记录补齐接口没有的部分，按 task_id / 地址去重
const mergeMediaCards = (primary, extra, urlFields) => {
  const seen = new Set()
  const merged = []
  for (const item of [...(primary || []), ...(extra || [])]) {
    const keys = [String(item?.task_id || '')]
      .concat(urlFields.map(field => String(item?.[field] || '')))
      .filter(Boolean)
    if (!keys.length || keys.some(key => seen.has(key))) continue
    keys.forEach(key => seen.add(key))
    merged.push(item)
  }
  return merged
}

const mergeLocalMediaCards = () => {
  const scopeUserId = String(user.value?.user_id || '')
  const localCards = buildLocalMediaCards()
  galleryImages.value = filterDeletedGeneratedMedia(
    mergeMediaCards(galleryImages.value, localCards.images, ['large', 'image']),
    scopeUserId
  )
  galleryVideos.value = filterDeletedGeneratedMedia(
    mergeMediaCards(galleryVideos.value, localCards.videos, ['video']),
    scopeUserId
  )
}

// 暂时无用的
// const deleteGalleryItem = (item) => {
//   console.log('c123',item)
//   if (item.generated) {
//     deleteGenerated(item)
//   } else {
//     deletePhoto(item)
//   }
// }

// 下载到本地（带确认框；media.soultalk.cc 开了 CORS，可直接 fetch 下载）
// const downloadMedia = async(url) => {
//   if (!url) return
//   try {
//     await ElMessageBox.confirm(t('chat.downloadConfirm'), t('chat.download'), {
//       confirmButtonText: t('common.ok'),
//       cancelButtonText: t('common.cancel'),
//       type: 'warning'
//     })
//     setStore.showChatRight = true
//   } catch {
//     return // 用户取消
//   }

//   const filename = (url.split('?')[0].split('/').pop()) || 'download'
//   try {
//     const res = await fetch(url)
//     if (!res.ok) throw new Error(`status ${res.status}`)
//     const blob = await res.blob()
//     const blobUrl = URL.createObjectURL(blob)
//     const a = document.createElement('a')
//     a.href = blobUrl
//     a.download = filename
//     document.body.appendChild(a)
//     a.click()
//     document.body.removeChild(a)
//     URL.revokeObjectURL(blobUrl)
//   } catch (error) {
//     console.error('下载失败，降级为新窗口打开:', error)
//     window.open(url, '_blank')
//   } finally {
//     setStore.showChatRight = true
//   }
// }

// 删除仅影响当前聊天侧栏的媒体卡片；普通聊天消息、Story 事件、AI 创作历史都必须保留。
// 不能调用 removeChatMedia / deleteAIGenMedia / purgeGeneratedMediaCaches：
// 前两者会破坏历史消息或服务端资源，后者会写全局删除标记，导致其他入口也看不到。
const deleteMedia = async(item, type) => {
  // 标记确认框已打开，避免 chat-content 的点击外部逻辑把侧边栏收起
  setStore.sidebarDialogOpen = true
  let confirmed = false
  try {
    if (action) {
      // 与角色主页一致：复用全局 action 弹窗（与删除角色 / 删除会话同一套）
      confirmed = await action({
        title: t('common.delete'),
        message: t('chat.deleteMediaConfirm'),
        type: 'warn',
        confirmText: t('common.delete')
      })
    } else {
      await ElMessageBox.confirm(t('chat.deleteMediaConfirm'), t('common.delete'), {
        confirmButtonText: t('common.ok'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      })
      confirmed = true
    }
  } catch {
    confirmed = false // 用户取消
  } finally {
    setStore.sidebarDialogOpen = false
  }
  if (!confirmed) return

  // 本地先移除，页面即时更新
  if (type === 'video') {
    galleryVideos.value = galleryVideos.value.filter(v => v.task_id !== item.task_id)
  } else {
    galleryImages.value = galleryImages.value.filter(g => g.task_id !== item.task_id)
  }

  // 写入三个位置共用的「已删除」标记：角色主页 / 个人中心相册也不再展示；
  // 普通聊天消息、Story 事件和 Story 历史不读这份标记，仍然保留。
  try {
    hideSidebarMedia(item?.task_id)
    ElMessage.success(t('chat.deleteSuccess'))
  } catch (error) {
    console.error('隐藏侧栏媒体展示失败:', error)
    ElMessage.error(t('chat.deleteFailed'))
    fetchCharacterMedia()
  }
}

// 删除聊天生成的视频
const deleteGenerated = (item) => deleteMedia(item, 'video')

// 删除聊天生成的照片
const deletePhoto = (item) => deleteMedia(item, 'image')

// 签名图片（icdn1）过期时会加载失败，此时重新拉取角色媒体换取新地址
const mediaRefreshGuard = createMediaRefreshGuard()
const handleMediaError = async(event) => {
  const failedUrl = getFailedImageUrl(event)
  if (failedUrl && !isExpiringMediaUrl(failedUrl)) return
  const characterId = displayCharacter.value?.uuid
  if (!mediaRefreshGuard.shouldRefresh(characterId)) return
  await fetchCharacterMedia()
}

// 拉取当前角色的官方照片、聊天生成图片、聊天生成视频
const fetchCharacterMedia = async() => {
  const characterId = displayCharacter.value?.uuid
  if (!characterId || !user.value?.user_id) {
    // 角色或用户信息还没就绪：切换角色的 watch 已经先把 isMediaLoading 打开
    //（用来挡掉上一个角色的内容），这里必须复位，否则相册 / 影片 tab 会一直卡在
    // 「加载中」——既不显示数据，也不显示「没有图片 / 没有视频」的空态文案。
    isMediaLoading.value = false
    return
  }
  isMediaLoading.value = true
  try {
    const res = await queryCharacter({ userId: user.value.user_id, characterId: [characterId] })
    // 等待期间用户可能已经切到别的角色：这份响应属于上一个角色，直接丢掉，
    // 否则会把别人的官方照片 / 相册 / 影片写进当前角色的三个 tab。
    if (displayCharacter.value?.uuid !== characterId) return
    const info = Array.isArray(res) ? res[0] : null
    console.log('fetchCharacterMedia111', characterId, info, res)
    if (info) {
      officialPhotos.value = Array.isArray(info.photos) ? info.photos : []
      // gallery/videos 没有 conversation/session 归属，不能直接使用角色级接口结果：
      // 它会把 Story 和普通聊天的资源重新混在当前会话里。当前会话媒体统一从
      // 带 source + conversationId/storySessionId 的本地记录读取。
      galleryImages.value = []
      galleryVideos.value = []
      checkUnlock()
    }
  } catch (error) {
    console.error('获取角色媒体失败:', error)
    if (displayCharacter.value?.uuid !== characterId) return
  }
  // 接口没返回或请求失败时，本机记录同样要展示（角色主页能看到的那批媒体）
  mergeLocalMediaCards()
  // 只有还是同一个角色时才收掉 loading（切走了的话交给新的那次请求）
  isMediaLoading.value = false
}

// 当前聊天中已生成完成的图片/视频数量（用于监听生成完成，实时刷新相簿与影片）
const completedMediaCount = computed(() => {
  const chat = chatArr.value.find(c => c.info?.uuid === displayCharacter.value.uuid)
  const messages = chat?.messages || []
  return messages.filter(m => (m.taskImg || m.taskVideo) && m.progress === 100 && !m.error).length
})

// 生成完成数量增加时刷新（服务端可能尚未同步，延迟再刷一次兜底）
watch(completedMediaCount, (newVal, oldVal) => {
  if (newVal > (oldVal || 0)) {
    fetchCharacterMedia()
    setTimeout(() => fetchCharacterMedia(), 3000)
  }
})
const visible = ref(false)
const photoIndex = ref(0)
const lightImg = ref(null)
const isUnlockAllBtn = ref(false)
const activeTab = ref(getChatSidebarTab())

// 用户手动选择 tab：记到模块级变量里，右侧栏重新挂载（切换会话）时还能保留；
// 默认值仍然是「聊天人设」，只有用户主动点过相簿才会停在相簿。
const selectTab = (tab) => {
  setChatSidebarTab(tab)
  activeTab.value = tab
}

// 我的人设列表
const personaList = ref([])
const hasPersona = computed(() => personaList.value.length > 0)
// 当前会话 id
const currentConversationId = computed(() => store.chat?.init?.conversation || '')
// 当前使用的人设 id（按会话存本地，切换人设时更新）
const currentPersonaId = ref('')
// 会话 → 人设 的本地映射读写抽到了 utils/chatPersona.js：
// 建会话的入口也要写同一份映射，放两份会不同步


// 读取当前会话的人设 id
const restorePersonaByConversation = () => {
  const conversationId = currentConversationId.value
  if (!conversationId) {
    currentPersonaId.value = ''
    return
  }
  const map = readPersonaMap()
  const saved = map[conversationId]
  // 该会话已经绑定过人设：用它（只有该人设仍在列表里才采用）
  if (saved && personaList.value.some(p => p.uuid === saved)) {
    currentPersonaId.value = saved
    return
  }
  // 还没绑定过：按「当前的默认人设」把它固定下来并落盘。
  // 默认人设只对「此后新建的会话」生效 —— 一个已经在用人设 B 的会话，
  // 不该因为默认改成 A 就跟着变成 A（原来这里是每次现取 is_default，
  // 所以改默认会连带影响所有历史会话）。
  const effective = personaList.value.find((p) => p.is_default)
  currentPersonaId.value = effective ? effective.uuid : ''
  if (effective) writePersonaByConversation(conversationId, effective.uuid)
}

// 当前使用的人设：会话记录优先，其次 is_default，否则第一个
const currentPersona = computed(() => {
  const list = personaList.value
  if (!list.length) return null
  return list.find((p) => p.uuid === currentPersonaId.value)
    || list.find((p) => p.is_default)
    || list[0]
})
// 其他可切换的人设
const otherPersonas = computed(() => {
  const cur = currentPersona.value
  return personaList.value.filter((p) => p.uuid !== cur?.uuid)
})
// 是否展开全部人设（过多时下拉展示）
const showAllPersonas = ref(false)
const personaOthersListRef = ref(null)
const personaOthersDragging = ref(false)
const personaOthersDragStartX = ref(0)
const personaOthersDragStartScrollLeft = ref(0)
const personaOthersDragMoved = ref(false)
const personaOthersSuppressClick = ref(false)
let stopPersonaOthersDrag = null
// 鼠标按住横向拖动：不显示滚动条，靠拖拽滑动人设列表。
// 拖动超过 4px 才算拖拽，避免把普通点击（切换人设）误判成拖动。
const startPersonaOthersDrag = (event) => {
  if (event.pointerType === 'mouse' && event.button !== 0) return
  const list = event.currentTarget
  const pointerId = event.pointerId
  stopPersonaOthersDrag?.()
  personaOthersDragging.value = true
  personaOthersDragMoved.value = false
  personaOthersSuppressClick.value = false
  personaOthersDragStartX.value = event.clientX
  personaOthersDragStartScrollLeft.value = list.scrollLeft

  const onMove = (moveEvent) => {
    if (moveEvent.pointerId !== pointerId) return
    const distance = moveEvent.clientX - personaOthersDragStartX.value
    if (!personaOthersDragMoved.value) {
      if (Math.abs(distance) <= 4) return
      personaOthersDragMoved.value = true
    }
    list.scrollLeft = personaOthersDragStartScrollLeft.value - distance
  }
  const onEnd = (endEvent) => {
    if (endEvent.pointerId !== pointerId) return
    stopPersonaOthersDrag?.()
    personaOthersDragging.value = false
    if (personaOthersDragMoved.value) {
      // 拖动结束后浏览器可能还会补发一次 click，先吞掉它
      personaOthersSuppressClick.value = true
      window.setTimeout(() => {
        personaOthersSuppressClick.value = false
      }, 0)
    }
  }
  stopPersonaOthersDrag = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onEnd)
    window.removeEventListener('pointercancel', onEnd)
    stopPersonaOthersDrag = null
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerup', onEnd)
  window.addEventListener('pointercancel', onEnd)
}
const handlePersonaClick = (persona, event) => {
  if (personaOthersSuppressClick.value) {
    event.preventDefault()
    return
  }
  switchPersona(persona)
}

const characterIntroRef = ref(null)
const characterIntroExpanded = ref(false)
const characterIntroOverflow = ref(false)
const personaBioRef = ref(null)
const personaBioExpanded = ref(false)
const personaBioOverflow = ref(false)
const isClampedOverflow = (el) => Boolean(el) && el.scrollHeight > el.clientHeight + 1
const measureCharacterIntro = () => {
  if (characterIntroExpanded.value) return
  characterIntroOverflow.value = isClampedOverflow(characterIntroRef.value)
}
const measurePersonaBio = () => {
  if (personaBioExpanded.value) return
  personaBioOverflow.value = isClampedOverflow(personaBioRef.value)
}
const emitContentResize = async() => {
  await nextTick()
  emit('content-resize')
  requestAnimationFrame(() => emit('content-resize'))
}
const toggleCharacterIntro = () => {
  if (!characterIntroOverflow.value) return
  characterIntroExpanded.value = !characterIntroExpanded.value
  emitContentResize()
}
const togglePersonaBio = () => {
  if (!personaBioOverflow.value) return
  personaBioExpanded.value = !personaBioExpanded.value
  emitContentResize()
}
const clampedBoxObservers = []
const observeClampedBox = (elRef, measure) => {
  if (typeof ResizeObserver === 'undefined') return
  const observer = new ResizeObserver(measure)
  watch(
    elRef,
    (el, previousEl) => {
      if (previousEl) observer.unobserve(previousEl)
      if (!el) return
      observer.observe(el)
      measure()
    },
    { immediate: true, flush: 'post' }
  )
  clampedBoxObservers.push(observer)
}
observeClampedBox(characterIntroRef, measureCharacterIntro)
observeClampedBox(personaBioRef, measurePersonaBio)

// 角色名 + 性别图标：纯 CSS 的 line-clamp 会把跟在文字后面的图标一起裁掉，
// 而把图标放在 clamp 容器外又会跑到整块最右边，名字换行后离最后一个字很远。
// 这里按实际渲染高度同步二分截断：量「截断后的名字 + 图标」能否放进两行，
// 自己补省略号，图标就永远紧跟名字最后一个字。
const characterNameRef = ref(null)
const characterNameTextRef = ref(null)
const characterFullName = computed(() => displayCharacter.value?.name || displayCharacter.value?.theme || '')
const characterNameText = ref(characterFullName.value)
// 名字容器里混着性别图标的 inline box，即使只有一行，scrollHeight 也会比 clientHeight
// 大 1~2px；用半个行高做容差，避免把「刚好放得下」误判成溢出。
const isCharacterNameOverflowing = (el) => {
  if (!el) return false
  const lineHeight = Number.parseFloat(getComputedStyle(el).lineHeight) || 0
  return el.scrollHeight > el.clientHeight + lineHeight / 2
}
let isFittingCharacterName = false
const fitCharacterName = () => {
  const box = characterNameRef.value
  const textEl = characterNameTextRef.value
  const full = characterFullName.value
  if (!box || !textEl) {
    characterNameText.value = full
    return
  }
  if (isFittingCharacterName) return
  isFittingCharacterName = true
  try {
    // 改已有文本节点的 nodeValue（而不是 textContent），保留 Vue 对该节点的引用，
    // 二分过程中同步测高度，不让异步渲染插进来
    const setMeasureText = (value) => {
      const node = textEl.firstChild
      if (node && node.nodeType === 3) node.nodeValue = value
      else textEl.textContent = value
    }
    setMeasureText(full)
    if (!isCharacterNameOverflowing(box)) {
      characterNameText.value = full
      return
    }

    const chars = Array.from(full)
    let low = 0
    let high = chars.length
    while (low < high) {
      const mid = Math.ceil((low + high) / 2)
      setMeasureText(chars.slice(0, mid).join('') + '…')
      if (isCharacterNameOverflowing(box)) high = mid - 1
      else low = mid
    }
    // 即使容器窄到连「一个字 + 省略号」都放不下，也至少保留一个字，
    // 避免短名字最终只显示一个没有信息量的省略号。
    const visibleCount = Math.max(1, low)
    characterNameText.value = chars.slice(0, visibleCount).join('') + '…'
  } finally {
    isFittingCharacterName = false
  }
}
const nameObserver = typeof ResizeObserver !== 'undefined'
  ? new ResizeObserver(() => fitCharacterName())
  : null
// 复用 intro 的卸载清理
if (nameObserver) clampedBoxObservers.push(nameObserver)
watch(characterNameRef, (el, previousEl) => {
  if (previousEl && nameObserver) nameObserver.unobserve(previousEl)
  if (!el) return
  if (nameObserver) nameObserver.observe(el)
  fitCharacterName()
}, { flush: 'post' })
watch(characterFullName, (name) => {
  characterNameText.value = name
  fitCharacterName()
}, { flush: 'post' })
onBeforeUnmount(() => {
  clampedBoxObservers.forEach((observer) => observer.disconnect())
})
watch(
  () => [displayCharacter.value?.uuid, currentPersona.value?.uuid],
  async() => {
    characterIntroExpanded.value = false
    personaBioExpanded.value = false
    await nextTick()
    measureCharacterIntro()
    measurePersonaBio()
  }
)
watch(isMobel, async() => {
  await nextTick()
  measureCharacterIntro()
  measurePersonaBio()
})
// 展示的其他人设（超过 6 个时收起）
const visibleOtherPersonas = computed(() => {
  const others = otherPersonas.value
  if (showAllPersonas.value || others.length <= 6) return others
  return others.slice(0, 6)
})
const personaSwitcherList = computed(() => {
  const current = currentPersona.value
  const others = visibleOtherPersonas.value
  return current ? [current, ...others] : others
})

let personaListRequest = null

const fetchPersonaList = async({ background = false, force = false } = {}) => {
  if (!user.value?.user_id) return
  if (personaListRequest) return personaListRequest

  const userId = String(user.value.user_id)
  const cached = readPersonaListCache(userId)
  if (!force && (cached?.data?.length || cached?.data)) {
    personaList.value = cached.data
    isPersonaLoaded.value = true
    restorePersonaByConversation()
    if (!isPersonaListCacheStale(cached)) return
  } else if (!cached && !background) {
    isPersonaLoaded.value = false
  }

  personaListRequest = (async() => {
    try {
      const res = await getCharacterCollection({ userId, type: 3, page: 1 })
      const nextList = Array.isArray(res?.data) ? res.data : []
      personaList.value = nextList
      writePersonaListCache(userId, nextList)
      // 缓存默认人设 id：建会话的入口（探索页/角色主页/创作页/侧栏）拿不到人设列表，
      // 新建会话时要靠它把「当时的默认人设」显式绑定给新会话
      cacheDefaultPersonaId(nextList.find((p) => p.is_default)?.uuid || '')
      restorePersonaByConversation()
    } catch (error) {
      console.error('获取人设列表失败:', error)

      // 有缓存时保留旧数据，后台刷新失败不打断当前界面。
      if (!cached) {
        personaList.value = []
        if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
          ElMessage.error('网络连接异常，请检查网络后重试')
        } else if (error.response) {
          ElMessage.error(error.response.data?.message || '获取人设列表失败')
        } else {
          ElMessage.error('获取人设列表失败，请稍后重试')
        }
      }
    } finally {
      isPersonaLoaded.value = true
      personaListRequest = null
    }
  })()

  return personaListRequest
}

const refreshPersonaListInBackground = ({ force = false } = {}) =>
  fetchPersonaList({ background: true, force })

const handlePersonaMediaError = () => {
  refreshPersonaListInBackground({ force: true })
}

// 去创建人设
const goCreatePersona = () => {
  // returnTo：创建页的返回按钮回到聊天页，而不是被历史兜底逻辑带到别处
  router.push({ path: '/create-center', query: { action: 'persona', returnTo: route.fullPath } })
}

// 编辑当前人设
const goEditPersona = () => {
  if (!currentPersona.value) return
  // 显式带上人设标记：编辑页靠 entity_type 区分人设 / 普通角色，
  // 缺了会在编辑人设时重新露出开场白等 OC 专属字段
  store.curClone = { ...currentPersona.value, entity_type: 'profile' }
  router.push({ path: '/create-center', query: { action: 'edit', returnTo: route.fullPath } })
}

// 切换人设
const switchPersona = async(persona) => {
  if (!persona || persona.uuid === currentPersona.value?.uuid) return
  const conversationId = store.chat?.init?.conversation
  if (!conversationId) return

  // 切换提示
  // 标记确认框已打开，避免 chat-content 的点击外部逻辑把侧边栏收起（与 deleteMedia 保持一致）
  setStore.sidebarDialogOpen = true
  try {
    await ElMessageBox.confirm(t('persona.switchConfirm'), t('persona.switchTitle'), {
      confirmButtonText: t('common.ok'),
      cancelButtonText: t('common.cancel'),
      type: 'warning'
    })
  } catch {
    return // 用户取消
  } finally {
    setStore.sidebarDialogOpen = false
  }

  try {
    const res = await switchChatProfile({
      profileId: persona.uuid,
      conversationId
    })
    if (res?.success) {
      const notice = t('persona.switchedTo', { name: persona.name })
      // 切换只更新当前会话绑定，不重新拉取用户级人设列表。
      currentPersonaId.value = persona.uuid
      writePersonaByConversation(conversationId, persona.uuid)
      // 在聊天对话中插入系统提示
      store.addMessage({
        content: notice,
        ts: new Date().getTime(),
        notice: true
      }, conversationId)
      ElMessage.success(notice)
    }
  } catch (error) {
    console.error('切换人设失败:', error)
  }
}

const emit = defineEmits(['lockFn', 'PhotoClick', 'startPolling', 'auto-gem-change', 'content-resize'])
const autoGemEnabled = ref(false)
const showAutoGemDialog = ref(false)
const applyAutoGemToAll = ref(false)
const showReportDialog = ref(false)
const selectedReportTags = ref([])
const reportDescription = ref('')
const reportEmail = ref('')
const reportSubmitting = ref(false)
const REPORT_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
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
const AUTO_GEM_CHARACTER_KEY = 'chat-auto-gem-by-character'

const openReportDialog = () => {
  selectedReportTags.value = []
  reportDescription.value = ''
  reportEmail.value = ''
  // 举报弹框 Teleport 到 body 后不在 rightSidebarRef 内，
  // 需要沿用侧边栏确认框的标记，避免点击弹框内容时触发「点击外部收起侧栏」。
  setStore.sidebarDialogOpen = true
  showReportDialog.value = true
}

const closeReportDialog = () => {
  showReportDialog.value = false
  setStore.sidebarDialogOpen = false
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
  if (email && !REPORT_EMAIL_PATTERN.test(email)) {
    ElMessage.warning(t('chat.report.invalidEmail'))
    return
  }

  reportSubmitting.value = true
  try {
    const res = await submitReport({
      userId: user.value?.user_id,
      character_uuid: displayCharacter.value?.uuid || '',
      conversation_id: currentConversationId.value,
      title: selectedReportTags.value
        .map(tag => t(`chat.report.tags.${tag}`))
        .join(', '),
      content,
      contact: email
    })
    if (res?.success === false) {
      throw new Error(res?.message || 'report failed')
    }
    closeReportDialog()
    ElMessage.success(t('chat.report.sendSuccess'))
  } catch (error) {
    console.error('举报发送失败:', error)
    closeReportDialog()
    ElMessage.error(t('chat.report.sendFailed'))
  } finally {
    reportSubmitting.value = false
  }
}

const resetReportDialog = () => {
  reportSubmitting.value = false
  showReportDialog.value = false
  setStore.sidebarDialogOpen = false
}

onDeactivated(resetReportDialog)
onBeforeUnmount(resetReportDialog)

const readAutoGemCharacterPreferences = () => {
  try {
    const value = JSON.parse(localStorage.getItem(AUTO_GEM_CHARACTER_KEY) || '{}')
    return value && typeof value === 'object' ? value : {}
  } catch {
    return {}
  }
}

const writeAutoGemCharacterPreference = (characterId, enabled) => {
  if (!characterId) return
  try {
    const preferences = readAutoGemCharacterPreferences()
    preferences[characterId] = enabled
    localStorage.setItem(AUTO_GEM_CHARACTER_KEY, JSON.stringify(preferences))
  } catch {
    // 隐私模式等场景无法写入时，仅保留当前会话状态。
  }
}

const clearAutoGemCharacterPreferences = () => {
  try {
    localStorage.removeItem(AUTO_GEM_CHARACTER_KEY)
  } catch {
    // 隐私模式等场景无法写入时，仅保留当前会话状态。
  }
}

const syncAutoGemForCharacter = () => {
  const conversationId = store.chat?.init?.conversation || ''
  if (conversationId) {
    autoGemEnabled.value = store.isConversationAutoGenEnabled(conversationId)
    emit('auto-gem-change', autoGemEnabled.value)
    return
  }

  const characterId = displayCharacter.value?.uuid
  if (!characterId) return

  const preferences = readAutoGemCharacterPreferences()
  const hasCharacterPreference = Object.prototype.hasOwnProperty.call(preferences, characterId)
  autoGemEnabled.value = hasCharacterPreference
    ? Boolean(preferences[characterId])
    : Boolean(store.autoGenGlobalEnabled)
  emit('auto-gem-change', autoGemEnabled.value)
}

const confirmAutoGemDialog = () => {
  const conversationId = store.chat?.init?.conversation || ''
  if (applyAutoGemToAll.value) {
    store.enableAutoGenForAll()
    clearAutoGemCharacterPreferences()
  } else if (conversationId) {
    store.setConversationAutoGen(conversationId, true)
  }
  showAutoGemDialog.value = false
  // 弹窗关闭后恢复右侧栏的正常点击外部行为。
  setStore.sidebarDialogOpen = false
}

const cancelAutoGemDialog = () => {
  const conversationId = store.chat?.init?.conversation || ''
  autoGemEnabled.value = false
  if (conversationId) store.markConversationAutoGenDisabled(conversationId)
  else writeAutoGemCharacterPreference(displayCharacter.value?.uuid, false)
  showAutoGemDialog.value = false
  // 取消只关闭确认弹窗，不应因 Teleport 到 body 被判断为点击了侧栏外部。
  setStore.sidebarDialogOpen = false
  emit('auto-gem-change', false)
}

const toggleAutoGem = () => {
  autoGemEnabled.value = !autoGemEnabled.value
  const conversationId = store.chat?.init?.conversation || ''
  if (autoGemEnabled.value) {
    // 默认勾选「套用至所有角色」，用户可取消
    applyAutoGemToAll.value = true
    // 弹窗 Teleport 到 body，标记其为侧栏内的确认流程，避免点击复选框 / 按钮时收起侧栏。
    setStore.sidebarDialogOpen = true
    showAutoGemDialog.value = true
  } else if (conversationId) {
    store.markConversationAutoGenDisabled(conversationId)
  } else {
    writeAutoGemCharacterPreference(displayCharacter.value?.uuid, false)
  }
  emit('auto-gem-change', autoGemEnabled.value)
}

watch(
  () => displayCharacter.value?.uuid,
  syncAutoGemForCharacter,
  { immediate: true }
)
watch(
  () => route.fullPath,
  (newPath, oldPath) => {
    console.log('路由变化:', oldPath, '→', newPath)
    visible.value = false
    emit('lockFn', false)
    // 页面导航后回到默认的聊天人设；用户本次在右侧栏手动选过的 tab 不再沿用。
    resetChatSidebarTab()
    activeTab.value = getChatSidebarTab()
    lightImg.value = null // 清空图片
  }
)
// 重新激活时把当前记录的选择同步到 DOM（User 手动选过相簿时保持相簿）。
const syncGalleryTab = async() => {
  await nextTick()
  activeTab.value = getChatSidebarTab()
}

// 组件内部（展开/收起简介、切换人设等）改高度时，外层 PerfectScrollbar 不会自动感知，
// 收起后会残留展开时的滚动范围，底部露出空白。这里观察根节点高度并通知外层重新测量。
const sidebarRootRef = ref(null)
let contentResizeObserver

onMounted(() => {
  fetchPersonaList()
  fetchCharacterMedia()
  if (!displayCharacter.value.uuid) {
    handleClick()
  }
  // 默认显示聊天人设；用户本次手动点过其它 tab 时恢复那个选择。
  activeTab.value = getChatSidebarTab()

  if (typeof ResizeObserver !== 'undefined' && sidebarRootRef.value) {
    contentResizeObserver = new ResizeObserver(() => emit('content-resize'))
    contentResizeObserver.observe(sidebarRootRef.value)
  }
})

onBeforeUnmount(() => {
  contentResizeObserver?.disconnect()
  stopPersonaOthersDrag?.()
})

onActivated(async() => {
  await fetchCharacterMedia()
  // 重新激活时先读取缓存：缓存新鲜时只同步内存列表，不发请求；缓存过期时后台刷新。
  fetchPersonaList()
  await syncGalleryTab()
})

// 切换会话时，显示该会话对应的人设
watch(
  () => currentConversationId.value,
  async() => {
    galleryImages.value = []
    galleryVideos.value = []
    await fetchCharacterMedia()
    restorePersonaByConversation()
    showAllPersonas.value = false
    await nextTick()
    // 切换会话不覆盖用户手动选过的 tab；默认仍然是聊天人设。
    activeTab.value = getChatSidebarTab()
  }
)

// 切换角色时重新拉取官方照片/生成图片/生成视频
watch(
  () => displayCharacter.value.uuid,
  (uuid) => {
    // 切换角色后允许对新角色重新做一次过期图片刷新
    mediaRefreshGuard.reset()
    // 先把上一个角色的三份列表清掉：数据是异步拉回来的，不清空的话在 loading 期间
    // （用户这时点官方/相簿/影片）会直接显示上一个角色的图片和视频。
    officialPhotos.value = []
    galleryImages.value = []
    galleryVideos.value = []
    // 解锁横幅也是按角色的照片状态算的，跟着一起重置，避免挂在上一个角色的状态上
    isUnlockAllBtn.value = false
    if (uuid) {
      isMediaLoading.value = true
      fetchCharacterMedia()
    } else {
      isMediaLoading.value = false
    }
  }
)
//专门写一个监听来判断setStore.unlockPhotoDialogModel.showFlag的变化，来刷新相册
watch(
  () => setStore.unlockPhotoDialogModel.showFlag,
  (newVal, oldVal) => {
    // newVal: 变化后的值, oldVal: 变化前的值
    if (oldVal === true && newVal === false) {
      console.log('解锁弹窗关闭了，刷新相册')
      fetchCharacterMedia()
    }
  }
)


//图片点击
const clickPhoto = (data, isAll = false, Index = 0) => {
  if (data.large) {
    if (isAll) {
      lightImg.value = officialPhotos.value.map((item) => item.large).filter((img) => img)
      photoIndex.value = Index
    } else {
      lightImg.value = [data.large]
      photoIndex.value = 0
    }
    emit('PhotoClick', lightImg.value, photoIndex.value)
  } else {
    setStore.unlockPhotoDialogModel.showFlag = true
    setStore.unlockPhotoDialogModel.coverImg = data.blur
    setStore.unlockPhotoDialogModel.targetSku = data.sku
    setStore.unlockPhotoDialogModel.needPayGems = data?.price || 50
    setStore.unlockPhotoDialogModel.unlockTargetType = 'photo'
  }
  //  fetchCharacterMedia() // 点击图片后刷新官方照片列表，确保解锁状态同步

  logEvent('click_photo', {
    characterId: displayCharacter.value.uuid
  })

  // console.log('input--> data', data)
  // if (data.large) {
  //   if (isAll) {
  //     lightImg.value = character.value.photos.map((item) => item.large).filter((img) => img)
  //     photoIndex.value = index
  //   } else {
  //     lightImg.value = [data.large]
  //     photoIndex.value = 0
  //   }
  //   visible.value = true
  //   emit('lockFn', true)
  // } else {
  //   setStore.unlockPhotoDialogModel.showFlag = true
  //   setStore.unlockPhotoDialogModel.coverImg = data.blur
  //   setStore.unlockPhotoDialogModel.targetSku = data.sku
  //   setStore.unlockPhotoDialogModel.needPayGems = data?.price
  //   setStore.unlockPhotoDialogModel.unlockTargetType = 'photo'
  // }
}

// const hideFn = () => {
//   visible.value = false
//   emit('lockFn', false)
// }

// 点击聊天生成的图片（相簿）预览
const clickGalleryImage = (item, index) => {
  lightImg.value = galleryImages.value.map((g) => g.large).filter(Boolean)
  photoIndex.value = index
  emit('PhotoClick', lightImg.value, photoIndex.value)
}

// 影片全屏预览：侧栏卡片结构与 GenerationPreview 的 task 结构不同，在这里做一次映射
const videoPreviewCard = ref(null)
const videoPreviewTask = computed(() => {
  const card = videoPreviewCard.value
  if (!card?.video) return null
  return {
    clientId: String(card.task_id || ''),
    mediaType: MEDIA_TYPE.VIDEO,
    resultUrl: String(card.video || ''),
    posterUrl: String(card.cover || ''),
    prompt: card.prompt || ''
  }
})
const openVideoPreview = (card) => {
  if (!card?.video) return
  videoPreviewCard.value = card
}

const gotoRole = () => {
  const characterId = String(displayCharacter.value?.uuid || '').trim()
  if (!characterId) return
  // 不主动收起右侧栏：聊天页会把开合状态原样保留，从角色主页返回时还是打开的样子。
  // 必须显式带语言前缀：无前缀路径会被路由守卫补一次前缀并多记一条历史，
  // 角色页返回时就会在聊天页和角色页之间来回弹。
  const lang = resolveSupportedLanguage(route.params.lang) || getPreferredLanguage()
  // 带上 returnTo：角色主页的左上角显示「返回」而不是「首页」，点返回回到当前聊天。
  router.push({
    name: 'character',
    params: { lang, characterId },
    query: { returnTo: route.fullPath }
  })
}

const shareCharacter = async() => {
  const characterId = String(displayCharacter.value?.uuid || '').trim()
  if (!characterId) return

  const shareUrl = new URL(
    router.resolve({
      name: 'character',
      params: { characterId }
    }).href,
    window.location.origin
  ).href
  const shareData = {
    title: displayCharacter.value?.name || displayCharacter.value?.theme || t('role.shareCharacter'),
    text: displayCharacter.value?.bio || '',
    url: shareUrl
  }

  try {
    if (navigator.share) {
      await navigator.share(shareData)
      return
    }

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = shareUrl
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.top = '0'
      textarea.style.left = '-9999px'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.focus()
      textarea.select()
      const copied = document.execCommand('copy')
      document.body.removeChild(textarea)
      if (!copied) throw new Error('复制失败')
    }
    ElMessage.success(t('chat.copySuccess'))
  } catch (error) {
    if (error?.name !== 'AbortError') {
      console.error('分享角色失败:', error)
      ElMessage.error(t('common.unexpectedErrorTryLater'))
    }
  }
}

// 性别icon
const genderImg = (data) => {
  const str = data?.toLowerCase?.() || ''
  const genderIconMap = {
    male: maleIcon,
    female: femaleIcon,
    'non-binary': nonBinaryIcon
  }
  return genderIconMap[str] || defaultGenderIcon
}

// 解锁全部图片
const clickUnlockAll = async() => {
  const skuList = officialPhotos.value
    .filter((item) => item.large === null)
    .map((item) => item.sku)

  const loading = ElLoading.service({
    lock: false,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    const res = await unlockAllPhoto({
      userId: user.value?.user_id,
      product: skuList
    })

    if (!res.action) {
      const res = await queryCharacter({
        userId: user.value?.user_id,
        characterId: [displayCharacter.value.uuid]
      })

      if (Array.isArray(res[0].photos) && res[0].photos.length > 0) {
        store.unlockAllPhoto(res[0].photos)
        // 同步解锁状态到聊天消息中的对应图片
        const unlockedPhotos = res[0].photos.filter(p => p.large)
        unlockedPhotos.forEach(photo => {
          store.unlockChatPhoto(photo)
        })
        mainStore.updateUser()
        mainStore.queryUserHistory()
        // 刷新本地官方照片列表
        fetchCharacterMedia()
      }
    } else {
      loading.close()
      openGemsInsufficientPurchase()
    }

    console.log(res)
    loading.close()
    logEvent('click_unlock_all_photo', {
      characterId: displayCharacter.value.uuid
    })
  } catch (error) {
    loading.close()
    console.error('unlock 请求失败:', error)
  }
}

// 判断是否还有需要解锁的图片
const checkUnlock = () => {
  const hasLargeNull = officialPhotos.value.some((photo) => photo?.large === null)
  if (hasLargeNull) {
    isUnlockAllBtn.value = true
  } else {
    isUnlockAllBtn.value = false
  }
}

// Make it Move - generate video from image
const makeItMove = async(photo) => {
  if (!user.value?.user_id) {
    setStore.showLogin = true
    ElMessage.warning(t('store.userNotLoggedIn'))
    return
  }

  const loading = ElLoading.service({
    lock: true,
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    // Ensure conversation exists
    let conversationId = store.chat?.init?.conversation
    if (!conversationId || store.character?.uuid !== displayCharacter.value.uuid) {
      const autoGen = store.autoGenGlobalEnabled
      const initChatRes = await userChat({
        userId: user.value.user_id,
        character: displayCharacter.value.uuid,
        auto_gen: autoGen
      })
      conversationId = initChatRes.conversation

      // Set current character chat info
      if (store.character?.uuid !== displayCharacter.value.uuid) {
        store.character = { ...displayCharacter.value }
      }
      if (!store.chat?.init || store.chat.init.conversation !== conversationId) {
        store.addChat({
          info: displayCharacter.value,
          init: initChatRes,
          messages: [],
          ts: new Date(),
          auto_gen: autoGen
        })
        store.changeChat(conversationId, false)
        // 新会话显式绑定「当时的默认人设」：之后改默认人设不会影响这个会话
        bindDefaultPersonaToConversation(conversationId)
      }
    }

    // Create video task
    const res = await createRawImageTask({
      id: -1,
      userId: user.value.user_id,
      character: displayCharacter.value.uuid,
      gender: displayCharacter.value.gender,
      image: photo.large,
      type: 'video'
    })

    // Add task message to chat
    store.addMessage({
      ts: new Date().getTime(),
      type: CONVERSATION_MESSAGE_TYPE.AI,
      taskId: res.taskId,
      taskImg: res.default_image,
      progress: 0,
      rawId: res.taskId,
      isImage: false
    })

    loading.close()

    // 通知 chat-content 启动轮询（sidebar 已在 chat 页面内，onActivated 不会触发）
    emit('startPolling', res.taskId, false)

    // Navigate to chat page
    router.push('/chat')
  } catch (err) {
    loading.close()
    console.error('make it move failed:', err)

    const action = err?.response?.data?.action
    if (action) {
      openGemsInsufficientPurchase()
    } else {
      ElMessage.error(t('chat.makeItMoveFailed'))
    }
  }
}

const handleClick = myClickHandler
// const handlePrev = (oldIndex, newIndex) => {}
// const handleNext = (oldIndex, newIndex) => {}
</script>

<style lang="scss" scoped>
  .auto-gem-toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin: 10px 16px 12px;
    padding: 14px 16px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.06);
    box-sizing: border-box;
  }

  .auto-gem-toggle-label {
    flex: 1 1 auto;
    min-width: 0;
    color: #fff;
    font-size: 16px;
    line-height: 1.3;
    overflow-wrap: anywhere;
  }

  .auto-gem-toggle {
    flex: 0 0 52px;
    position: relative;
    width: 52px;
    height: 30px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: #625b67;
    cursor: pointer;
    transition: background-color 0.2s ease;
  }

  .auto-gem-toggle.active {
    background: #f6c86f;
  }

  .auto-gem-toggle-thumb {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #fff;
    transition: transform 0.2s ease;
  }

  .auto-gem-toggle.active .auto-gem-toggle-thumb {
    transform: translateX(22px);
  }

  .character-sidebar-action {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: calc(100% - 32px);
    box-sizing: border-box;
    margin: 0 16px 12px;
    padding: 12px 16px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.06);
    color: #fff;
    font-size: 16px;
    cursor: pointer;
    // 去掉移动端点击的 300ms 判定，避免第一次点击被当成双击/悬停预备
    touch-action: manipulation;
    transition: background-color 0.2s ease;
  }

  // iOS Safari 会把带 :hover 的元素第一次点击当作「先悬停」，不派发 click，
  // 表现为同一个按钮有时要点两下（hover 已生效时一下就行）。把悬停样式限制在
  // 真有鼠标的设备上，触屏就不会进入这套悬停模拟。
  @media (hover: hover) {
    .character-sidebar-action:hover {
      background: rgba(255, 255, 255, 0.12);
    }
  }

  .character-sidebar-action-icon {
    flex: 0 0 auto;
    width: 20px;
    height: 20px;
  }

  // 俄语等长单词语言：允许文字在按钮内换行（并尽量按语言规则断词），避免撑出按钮边界
  .character-sidebar-action span {
    min-width: 0;
    overflow-wrap: anywhere;
    hyphens: auto;
    line-height: 1.3;
  }

  .report-dialog-mask {
    position: fixed;
    inset: 0;
    // 弹框 Teleport 到 body，手机上要盖住全屏右侧人设栏（z-index: 9999）
    z-index: 10000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    overflow: hidden;
    background: rgba(0, 0, 0, 0.78);
    backdrop-filter: blur(4px);
  }

  .report-dialog {
    display: flex;
    flex-direction: column;
    width: min(100%, 560px);
    max-height: calc(100vh - 48px);
    max-height: calc(100dvh - 48px);
    overflow: hidden;
    border: 1px solid #383842;
    border-radius: 20px;
    background: #08080b;
    color: #f5f5f7;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
  }

  .report-dialog,
  .report-dialog * {
    box-sizing: border-box;
  }

  .report-dialog-header {
    position: relative;
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    min-height: 72px;
    padding: 0 64px;
    background: #08080b;
  }

  .report-dialog-header h2 {
    margin: 0;
    color: #fff;
    font-size: 22px;
    font-weight: 600;
    line-height: 1.35;
    text-align: center;
  }

  .report-dialog-back {
    position: absolute;
    top: 50%;
    left: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 42px;
    height: 42px;
    padding: 0;
    border: 0;
    background: transparent;
    color: #fff;
    cursor: pointer;
    transform: translateY(-50%);
  }

  .report-dialog-body {
    flex: 1 1 auto;
    min-height: 0;
    padding: 4px 18px 18px;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .report-dialog-body::-webkit-scrollbar {
    width: 5px;
  }

  .report-dialog-body::-webkit-scrollbar-thumb {
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.18);
  }

  .report-panel {
    padding: 20px 18px;
    border: 1px solid #383842;
    border-radius: 14px;
    background: #08080b;
  }

  .report-panel + .report-panel {
    margin-top: 24px;
  }

  .report-panel-title {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #fff;
    font-size: 20px;
    line-height: 1.35;
  }

  .report-panel-title-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 20px;
    line-height: 1;
    transform: translateY(-1px);
  }

  .report-required {
    color: #ef4444;
    font-size: 17px;
    line-height: 1;
    transform: translateY(-1px);
  }

  .report-tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 20px;
  }

  .report-tag {
    padding: 10px 16px;
    border: 0;
    border-radius: 999px;
    background: #2b2b35;
    color: #e7e7eb;
    font-family: inherit;
    font-size: 16px;
    line-height: 1.35;
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease;
  }

  @media (hover: hover) {
    .report-tag:hover {
      background: #373742;
    }
  }

  .report-tag.active {
    background: linear-gradient(110.22deg, rgba(167, 98, 215, 0.64) 19.66%, rgba(62, 49, 126, 0.64) 76.69%);
    color: #fff;
    font-weight: 600;
  }

  .report-description,
  .report-email {
    width: 100%;
    margin-top: 20px;
    border: 1px solid transparent;
    border-radius: 12px;
    outline: none;
    background: #22222b;
    color: #fff;
    font-family: inherit;
    font-size: 16px;
    transition: border-color 0.2s ease;
  }

  .report-description {
    min-height: 228px;
    padding: 16px;
    line-height: 1.6;
    resize: none;
  }

  .report-email {
    height: 52px;
    padding: 0 16px;
  }

  .report-description::placeholder,
  .report-email::placeholder {
    color: #777780;
  }

  .report-description:focus,
  .report-email:focus {
    border-color: rgba(246, 200, 111, 0.75);
  }

  .report-submit-btn {
    flex: 0 0 auto;
    min-height: 54px;
    margin: 12px 18px calc(18px + env(safe-area-inset-bottom));
    border: 0;
    border-radius: 999px;
    background: #e5484d;
    color: #fff;
    font-family: inherit;
    font-size: 20px;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 8px 24px rgba(229, 72, 77, 0.28);
  }

  .report-submit-btn:active {
    transform: scale(0.99);
  }

  .report-submit-btn:disabled {
    cursor: wait;
    opacity: 0.7;
  }

  .report-dialog-back:focus-visible,
  .report-tag:focus-visible,
  .report-submit-btn:focus-visible {
    outline: 2px solid #f6c86f;
    outline-offset: 2px;
  }

  @media (max-width: 767px) {
    .report-dialog-mask {
      align-items: stretch;
      padding: 0;
      background: #08080b;
      backdrop-filter: none;
    }

    .report-dialog {
      width: 100%;
      height: 100vh;
      height: 100dvh;
      max-height: none;
      border: 0;
      border-radius: 0;
      box-shadow: none;
    }

    .report-dialog-header {
      min-height: calc(76px + env(safe-area-inset-top));
      padding-top: env(safe-area-inset-top);
    }

    .report-dialog-body {
      padding: 8px 18px 20px;
    }

    .report-submit-btn {
      margin: 12px 18px calc(14px + env(safe-area-inset-bottom));
    }
  }

  .auto-gem-dialog-mask {
    position: fixed;
    inset: 0;
    // Teleport 到 body，手机上要盖住全屏右侧人设栏（z-index: 9999）
    z-index: 10000;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.65);
  }

  .auto-gem-dialog {
    width: min(88%, 520px);
    padding: 32px 24px 24px;
    border: 1px solid rgba(130, 110, 254, 0.6);
    border-radius: 18px;
    background: linear-gradient(160deg, #1c1830 0%, #241a3d 100%);
    box-shadow: 0 12px 40px rgba(73, 44, 130, 0.4);
    text-align: center;
  }

  .auto-gem-dialog-text {
    margin: 0 auto 24px;
    color: #fff;
    font-size: 16px;
    line-height: 1.7;
  }

  .auto-gem-all-characters {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-bottom: 24px;
    color: #fff;
    font-size: 16px;
  }

  .auto-gem-all-characters input {
    width: 20px;
    height: 20px;
    accent-color: #826efe;
  }

  .auto-gem-confirm {
    width: 85%;
    min-height: 48px;
    border: 0;
    border-radius: 999px;
    background: #826efe;
    color: #fff;
    font-size: 18px;
    font-weight: 700;
    cursor: pointer;
  }

  .auto-gem-dialog-close {
    position: absolute;
    top: calc(50% + 170px);
    left: 50%;
    border: 0;
    background: transparent;
    color: #fff;
    font-size: 38px;
    line-height: 1;
    transform: translateX(-50%);
    cursor: pointer;
  }


.persona-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #999;
  font-size: 14px;
  gap: 12px;
}

.persona-loading .generating-spin {
  font-size: 28px;
  animation: rotate 1.5s linear infinite;
  color: var(--primary-color, #409eff); /* 跟你的主题色走 */
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
  .chat-right-sidebar-wrapper {
    width: 100%;
    min-width: 0;
    overflow: hidden;
    opacity: 1;
    transform: translateY(0);
    transition: opacity 180ms ease, transform 180ms ease;

    &.is-switching {
      opacity: 0.55;
      transform: translateY(4px);
    }
  }

  .sidebar-body {
    width: 100%;
    max-width: none;
    min-width: 0;
    padding: 0;
    box-sizing: border-box;

    .mt-0.right_sidebar_logo {
      .avatar {
        width: 100%;
        padding-top: 100%;
        position: relative;
        // display: block;
        margin: 0;

        > div {
          position: absolute;
          top: 0;
          left: 0;
          z-index: 9;
          width: 100%;
        }

        img {
          position: absolute;
          top: 0;
          left: 0;
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top;
          border-radius: 0;
        }
      }

      .chat-member-details {
        padding: 0 10px;

        .member-details {
          ul {
            .info-name {
              display: flex;
              justify-content: space-between;
              align-items: center;

              .left {
                flex: 1;
                font-size: 22px;
                font-weight: bold;
                margin-right: 20px;

                img {
                  max-width: 22px;
                  max-height: 22px;
                  margin-left: 5px;
                }
              }

              div {
                font-size: 16px;
              }
            }

            .intro {
              line-clamp: 4;
              -webkit-line-clamp: 4;
              line-height: 24px;
              color: #88898f;
              padding-right: 10px;
              margin-top: 10px;

              span {
                font-weight: 700;
                color: #88898f;
              }
            }

            .tags {
              display: flex;
              flex-wrap: wrap;
              margin-top: 10px;

              .item {
                background: #2b2b2b;
                line-height: 25px;
                padding: 5px 18px;
                border-radius: 6px;
                margin: 0 12px 12px 0;
                font-size: 14px;
              }
            }
          }
        }
      }
    }
  }

  .right-sidebar-head {
    // padding: 0 10px !important;

    nav {
      padding: 0 8px;
      min-width: 0;
      .nav {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 4px;
        width: 100% !important;
        min-width: 0;

        .nav-item {
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 0;
          min-height: 56px;
          margin-right: 0;
          padding: 5px 4px;
          text-align: center;
          line-height: 1.2;
          white-space: normal;
          overflow-wrap: anywhere;

        }

        .active {
          border-radius: 10px;
        }

        @media (hover: hover) {
          .nav-item:hover {
            border-radius: 10px;
          }
        }

        .nav-create-role {
          flex-shrink: 0;
          width: 26px;
          height: 26px;
          margin: 5px 0px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: rgba(130, 110, 254, 0.25);
          color: #fff;
          font-size: 18px;
          line-height: 1;
        }
      }
    }

    .tab-content {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      padding-bottom: 15px;

      .unlock {
        width: min(100%, 322px);
        min-height: 70px;
        height: auto;
        border-radius: 12px;
        margin: 20px 0;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        box-sizing: border-box;
        color: #fff;
        // 取色自原图 unlock.png：左粉 → 中暗 → 右紫，右侧紫色按钮
        background: linear-gradient(
          90deg,
          #fea5a5 0%,
          #b4787f 18%,
          #3a2a2e 42%,
          #1a1526 62%,
          #4a3f74 80%,
          #9a86ff 100%
        );

        .unlock-badge {
          flex: 0 0 auto;
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 9px;
          background: #f74db0;

          svg {
            width: 18px;
            height: 18px;
          }
        }

        .unlock-text {
          flex: 1 1 auto;
          min-width: 0;
          font-size: 15px;
          font-weight: 600;
          line-height: 1.25;
          overflow: visible;
          text-overflow: clip;
          white-space: normal;
          overflow-wrap: anywhere;
        }

        .unlock-action {
          flex: 0 0 auto;
          padding: 8px 14px;
          border-radius: 9px;
          background: #8453ff;
          font-size: 14px;
          font-weight: 700;
          line-height: 1.25;
          white-space: nowrap;
        }
      }

      .delete-btn {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.65);
        color: #fff;
        font-size: 16px;
        line-height: 22px;
        text-align: center;
        z-index: 20;
        user-select: none;
      }

      .download-btn {
        position: absolute;
        top: 6px;
        right: 34px;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.65);
        color: #fff;
        font-size: 14px;
        line-height: 22px;
        text-align: center;
        z-index: 20;
        user-select: none;
      }

      #official-tab,
      #gallary-image {
        .gallary-image {
          .gallary-container {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            grid-auto-rows: 200px;
            gap: 16px;
            margin-top: 20px;
            padding-bottom: 50px;

            .item {
              width: 100%;
              max-width: 150px;
              min-width: 0;
              height: 200px;
              border-radius: 16px;
              position: relative;
              overflow: hidden;
              margin-bottom: 16px;

              > img {
                width: 100%;
                height: 100%;
                object-fit: cover;
                object-position: top;
              }

              .mask {
                width: 100%;
                height: 100%;
                position: absolute;
                top: 0;
                left: 0;
                background: rgba(0, 0, 0, 0.2);
                backdrop-filter: blur(8px);
                z-index: 9;

                // 本地化的「Unlock」角标（原来是一张带英文的整图）
                .unlock-badge-box {
                  width: 77px;
                  height: 46px;
                  font-size: 11px;
                  position: absolute;
                  top: 50%;
                  left: 50%;
                  transform: translate(-50%, -50%);
                }
              }

              .gallery-paid-overlay {
                position: absolute;
                inset: 0;
                z-index: 9;
                display: flex;
                flex-direction: column;
                gap: 0.25rem;
                align-items: center;
                justify-content: center;
                background: rgba(0, 0, 0, 0.2);
                backdrop-filter: blur(8px);

                span {
                  padding: 2px 14px;
                  border-radius: 100px;
                  background: #000;
                  color: #ffbd58;
                  font-size: 14px;
                }
              }

              .make-it-move {
                position: absolute;
                bottom: 10px;
                left: 50%;
                transform: translateX(-50%);
                display: flex;
                align-items: center;
                background: rgba(0, 0, 0, 0.47);
                padding: 5px 10px;
                border-radius: 100px;
                backdrop-filter: blur(11px);
                z-index: 10;

                img {
                  width: 22px;
                  height: 22px;
                }

                span {
                  font-size: 12px;
                  font-weight: 600;
                  white-space: nowrap;
                  margin-left: 4px;
                  color: white;
                }
              }
            }
          }
        }
      }

      /* 相簿空态：和影片 tab 的「還沒有影片」保持一致 */
      #gallary-image .gallary-container > .video-empty {
        grid-column: 1 / -1;
        padding: 40px 0;
        color: #88898f;
        font-size: 13px;
        text-align: center;
      }

      #video-tab {
        .video-container {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          grid-auto-rows: 200px;
          gap: 16px;
          margin-top: 20px;
          padding-bottom: 50px;

          .item {
            width: 100%;
            max-width: 150px;
            min-width: 0;
            height: 200px;
            border-radius: 16px;
            position: relative;
            overflow: hidden;
            margin-bottom: 16px;

            video {
              width: 100%;
              height: 100%;
              object-fit: cover;
              background: #000;
            }

            // 点击整块打开全屏预览，这里的播放标识只是提示，不拦截点击
            .video-play-badge {
              position: absolute;
              top: 50%;
              left: 50%;
              width: 40px;
              height: 40px;
              transform: translate(-50%, -50%);
              display: grid;
              place-items: center;
              border-radius: 50%;
              background: rgba(0, 0, 0, 0.5);
              color: #fff;
              pointer-events: none;

              svg {
                width: 22px;
                height: 22px;
                margin-left: 2px;
              }
            }
          }

          .video-empty {
            grid-column: 1 / -1;
            text-align: center;
            color: #88898f;
            font-size: 13px;
            padding: 40px 0;
          }
        }
      }

      #role-play {
        padding-top: 5px;
      }

      .role-play-item {
        // width: 322px;
        width: 100%;
        height: 200px;
        margin: 15px 0;
        position: relative;

        .role-play-item-box {
          width: 90%;
          // height: 180px;
          margin-left: auto;
          margin-right: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background-color: #323344;
          border-radius: 16px;

          .item-box-left {
            // width: 120px;
            width: 40%;
            // height: 100%;
            background-color: #4c3f8c;
            border-radius: 16px;
            flex-shrink: 0;

            .left-img-box {
              width: 100%;
              height: 100%;
              border: 2px solid #fff;
              border-radius: 16px;
              transform: rotate(-10deg);

              img {
                width: 100%;
                height: 100%;
                object-fit: cover;
                border-radius: 16px;
              }
            }
          }

          .item-box-right {
            flex: 1;
            height: 100%;
            border-radius: 0 10px 10px 0;
            padding: 5px 15px 30px 20px;

            .role-play-item-name {
              color: #fff;
              font-size: 14px;
              line-height: 24px;
              font-weight: 500;

              img {
                max-width: 20px;
                max-height: 20px;
                margin-left: 5px;
              }
            }

            .role-play-item-tags {
              width: 100%;
              display: flex;
              flex-wrap: wrap;
              margin-top: 5px;

              .item {
                width: fit-content;
                height: fit-content;
                padding: 5px;
                border-radius: 8px;
                background-color: #6357b5;
                margin: 0 5px 5px 0;
                font-size: 10px;
              }
              .item:nth-child(n+5){
                display: none;
              }
            }

            .role-play-item-intro {
              display: -webkit-box;
              -webkit-box-orient: vertical;
              line-clamp: 2;
              -webkit-line-clamp: 2;
              overflow: hidden;
              text-overflow: ellipsis;
              line-height: 15px;
              font-size: 12px;
            }

            .role-play-item-btn {
              // position: absolute;
              // right: 40px;
              // bottom: 0;
              margin-top: 5px;
              width: 50%;
              padding: 4px;
              background: linear-gradient(to right, #9d74fe, #814fff);
              border-radius: 8px;

              display: flex;
              align-items: center;
              justify-content: center;

              color: #fff;
              font-size: 12px;
              font-weight: 500;
            }
          }
        }
      }

      #your-persona {
        padding-bottom: 20px;

        .persona-empty {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 40px 0;

          .empty-icon {
            font-size: 48px;
            color: #826efe;
            line-height: 1;
          }

          .empty-text {
            margin-top: 14px;
            color: #a79fc0;
            font-size: 14px;
            text-align: center;
            padding: 0 12px;
          }

          .create-persona-btn {
            margin-top: 20px;
            width: 220px;
            height: 42px;
            line-height: 42px;
            border-radius: 21px;
            background: linear-gradient(to right, #9d74fe, #814fff);
            color: #fff;
            font-size: 15px;
            font-weight: 600;
            text-align: center;
          }
        }

        .persona-current {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 20px 0 40px;

          .persona-avatar {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            overflow: hidden;
            border: 2px solid rgba(255, 255, 255, 0.25);

            img {
              width: 100%;
              height: 100%;
              object-fit: cover;
              object-position: center top;
            }
          }

          .persona-name {
            margin-top: 14px;
            color: #fff;
            font-size: 18px;
            font-weight: 700;
            text-align: center;
          }

          .persona-bio {
            margin-top: 10px;
            color: #a79fc0;
            font-size: 13px;
            text-align: center;
            line-height: 1.5;
            padding: 0 12px;
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 3;
            overflow: hidden;
          }

          .persona-tags {
            margin-top: 12px;
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 6px;

            .tag {
              padding: 4px 12px;
              border-radius: 100px;
              background: rgba(130, 110, 254, 0.2);
              color: #c9b8ff;
              font-size: 12px;
            }
          }

          .edit-persona-btn {
            margin-top: 10px;
            width: 220px;
            height: 42px;
            line-height: 42px;
            border-radius: 21px;
            background: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.25);
            color: #fff;
            font-size: 15px;
            text-align: center;
          }

          .persona-others {
            width: 100%;
            margin-top: 24px;

            .others-title {
              text-align: center;
              color: #a79fc0;
              font-size: 13px;
              margin-bottom: 12px;
            }

            .others-list {
              display: flex;
              flex-wrap: wrap;
              justify-content: center;
              gap: 10px;

              .other-item {
                width: 52px;
                height: 52px;
                border-radius: 50%;
                overflow: hidden;
                border: 2px solid rgba(255, 255, 255, 0.15);
                transition: border-color 0.2s;

                @media (hover: hover) {
                  &:hover {
                    border-color: #826efe;
                  }
                }

                img {
                  width: 100%;
                  height: 100%;
                  object-fit: cover;
                  object-position: center top;
                }
              }
            }

            .others-toggle {
              margin-top: 12px;
              text-align: center;
              color: #826efe;
              font-size: 13px;
              cursor: pointer;
            }
          }
        }
      }
    }
  }
  /* Screenshot-aligned chat profile panel */
  .chat-right-sidebar-wrapper {
    --sidebar-bg: #21152a;
    --sidebar-surface: #24192f;
    --sidebar-text: #f5edf9;
    --sidebar-muted: #b9a9c8;
    --sidebar-border: rgba(215, 190, 232, 0.22);
    --sidebar-accent: #a958ff;
    min-height: 100%;
    overflow: visible;
    background: var(--sidebar-bg);
    color: var(--sidebar-text);
  }

  .sidebar-body {
    background: var(--sidebar-bg);
  }

  .sidebar-character-header {
    padding: 24px 22px 0;
  }

  .character-summary {
    min-height: 64px;
    gap: 16px;
  }

  .character-avatar {
    flex: 0 0 64px;
    width: 64px !important;
    height: 64px;
    border: 2px solid var(--sidebar-accent);
  }

  /* 名字和「个人资料」同一行：按钮固定在右侧，相对名字块垂直居中 */
  .character-name-row {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .character-name-row h1 {
    flex: 1 1 auto;
    min-width: 0;
    max-width: 100%;
    margin: 0;
    font-size: 20px;
    line-height: 1.2;
  }

  /* 名字最多两行，超出用省略号截断；性别图标在名字文字末尾，跟着最后一个字 */
  .character-name-text {
    display: -webkit-box;
    min-width: 0;
    overflow: hidden;
    overflow-wrap: anywhere;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }

  .character-gender-icon {
    display: inline-block;
    width: 1em;
    height: 1em;
    margin-left: 6px;
    border-radius: 4px;
    vertical-align: middle;
  }

  .character-meta {
    margin-top: 5px;
    color: var(--sidebar-muted);
    font-size: 13px;
  }

  .profile-link {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    align-self: center;
    gap: 1px;
    margin: 0 0 0 auto;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--sidebar-muted);
    font: inherit;
    font-size: 13px;
    line-height: 1.4;
    white-space: nowrap;
    cursor: pointer;
  }

  @media (hover: hover) {
    .profile-link:hover {
      color: var(--sidebar-text);
    }
  }

  .profile-link span {
    font-size: 16px;
    line-height: 1;
  }

  .character-intro {
    position: relative;
    display: -webkit-box;
    width: 100%;
    margin: 22px 0 14px;
    overflow: hidden;
    font-size: 14px;
    line-height: 1.7;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  .character-intro.expanded {
    display: block;
    overflow: visible;
    line-clamp: none;
    -webkit-line-clamp: unset;
  }

  .character-intro.is-collapsible {
    cursor: pointer;
  }

  .character-tags {
    --character-tag-row-height: 28px;
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    gap: 6px 8px;
    width: 100%;
    max-height: calc(var(--character-tag-row-height) * 2 + 6px);
    margin-bottom: 22px;
    overflow: hidden;
  }

  .character-tag {
    flex: 0 0 auto;
    max-width: 100%;
    padding: 4px 12px;
    overflow: hidden;
    border: 1px solid var(--sidebar-border);
    border-radius: 999px;
    font-size: 12px;
    line-height: 18px;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .right-sidebar-head.share-media {
    border-top: 1px solid var(--sidebar-border);
    background: var(--sidebar-bg);
  }

  .right-sidebar-head.share-media .about-media-tabs {
    border: 0 !important;
  }

  .right-sidebar-head nav.functional-tabs {
    padding: 0 22px;
  }

  .right-sidebar-head nav.functional-tabs .nav.nav-tabs {
    border-bottom: 1px solid var(--sidebar-border);
  }

  .right-sidebar-head nav.functional-tabs .nav-item {
    min-height: 48px;
    font-size: 14px;
  }

  .right-sidebar-head nav.functional-tabs .nav-item.active::after {
    height: 2px;
  }

  .right-sidebar-head .tab-content {
    padding: 0 22px 22px;
  }


  .right-sidebar-head .tab-pane {
    display: none;
    width: 100%;
  }

  .right-sidebar-head .tab-pane.active {
    display: block;
  }

  .official-description {
    min-height: 70px;
    padding: 24px 0 12px;
    border-bottom: 1px solid var(--sidebar-border);
    color: var(--sidebar-muted);
    font-size: 14px;
    line-height: 1.7;
  }

  .persona-current {
    display: block !important;
    padding: 22px 0 0 !important;
  }

  .persona-current-card {
    padding: 0;
    border: 1px solid var(--sidebar-border);
    border-radius: var(--radius-lg, 20px);
    background: var(--sidebar-surface);
  }

  .persona-card-main {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    min-height: 62px;
  }

  .persona-avatar {
    flex: none;
    width: 62px !important;
    height: 62px !important;
    border: 0 !important;
  }

  .persona-name {
    margin: 0 !important;
    color: var(--sidebar-text) !important;
    font-size: 16px !important;
    font-weight: 800;
    line-height: 1.25;
    text-align: center !important;
  }

  .persona-card-copy {
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    padding-top: 0;
  }

  // 名字居中；编辑按钮绝对定位到右侧，不占名字宽度
  .persona-name-row {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 0 36px;
  }

  .persona-name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .persona-bio {
    position: relative;
    display: -webkit-box !important;
    margin-top: 9px !important;
    padding: 0 !important;
    overflow: hidden;
    color: var(--sidebar-muted) !important;
    font-size: 13px !important;
    line-height: 1.6 !important;
    text-align: left !important;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3 !important;
  }

  .persona-bio.expanded {
    display: block !important;
    -webkit-line-clamp: unset !important;
  }

  .character-intro-expand-button {
    position: absolute;
    inset-inline-end: 0;
    bottom: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    margin: 0;
    padding: 0;
    border: 0;
    background: var(--sidebar-bg);
    color: var(--sidebar-accent);
    font: inherit;
    cursor: pointer;
  }

  .character-intro-expand-chevron {
    display: block;
    font-size: 16px;
    line-height: 1;
    transition: transform 0.18s ease;
    transform: translateY(-4.5px);
  }

  .character-intro-expand-button[aria-expanded='true'] .character-intro-expand-chevron {
    transform: translateY(4.5px) rotate(180deg);
  }

  .character-intro.expanded .character-intro-expand-button {
    position: static;
    margin-left: 4px;
    background: transparent;
    vertical-align: middle;
  }

  .character-intro.expanded .character-intro-expand-chevron {
    transform: translateY(1px) rotate(180deg);
  }

  .persona-expand-button {
    position: absolute;
    inset-inline-end: 0;
    bottom: 0;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    width: auto;
    height: 22px;
    margin: 0;
    padding: 0 0 0 10px;
    border: 0;
    background: var(--sidebar-surface);
    color: var(--sidebar-accent);
    font: inherit;
    font-size: 12px;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
  }

  // 展开后保留原本的「展开更多」文字按钮，跟在简介末尾
  .persona-bio.expanded .persona-expand-button {
    position: static;
    width: auto;
    height: auto;
    margin-left: 4px;
    padding: 0;
    background: transparent;
    vertical-align: middle;
  }

  .persona-expand-chevron {
    display: block;
    font-size: 16px;
    line-height: 1;
    transition: transform 0.18s ease;
    transform: translateY(-4.5px);
  }

  .persona-expand-button[aria-expanded='true'] .persona-expand-chevron {
    transform: translateY(1px) rotate(180deg);
  }


  .persona-edit-button {
    position: absolute;
    inset-inline-end: 0;
    top: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 30px;
    height: 30px;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--sidebar-muted);
    cursor: pointer;
    transform: translateY(-50%);
  }

  @media (hover: hover) {
    .persona-edit-button:hover {
      color: var(--sidebar-text);
    }
  }

  .persona-edit-button svg {
    width: 15px;
    height: 15px;
    fill: none;
    stroke: currentColor;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 1.8;
  }


  .persona-tags {
    justify-content: flex-start !important;
    gap: 8px !important;
    margin-top: 14px !important;
  }

  .persona-tags .tag {
    padding: 6px 12px !important;
    border: 1px solid rgba(168, 100, 255, 0.35);
    border-radius: 999px !important;
    background: var(--sidebar-accent-soft, rgba(168, 100, 255, 0.18)) !important;
    color: var(--sidebar-muted) !important;
    font-size: 12px !important;
    line-height: 1.4;
  }


  .persona-divider {
    height: 1px;
    margin: 0 16px;
    background: var(--sidebar-border);
  }


  .persona-others {
    margin-top: 0 !important;
    padding: 12px 16px 14px;
  }

  .others-title {
    margin-bottom: 8px !important;
    color: var(--sidebar-muted) !important;
    font-size: 12px !important;
    letter-spacing: 1px;
    text-align: left !important;
  }

  .others-list {
    justify-content: flex-start !important;
    gap: 10px !important;
    flex-wrap: nowrap !important;
    overflow-x: auto;
    padding-bottom: 2px;
    scrollbar-width: thin;
  }

  .other-item {
    flex: 0 0 auto;
    width: 72px !important;
    min-height: 76px;
    border: 0 !important;
    overflow: visible !important;
    background: transparent;
    color: var(--sidebar-muted);
    font: inherit;
    cursor: pointer;
  }

  .other-item img,
  .create-other-item > span {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 50px !important;
    height: 50px !important;
    margin: 0 auto;
    border: 2px solid transparent;
    border-radius: 50%;
    object-fit: cover;
    background: var(--sidebar-bg);
    color: var(--sidebar-muted);
    font-size: 22px;
  }

  .other-item.active img {
    border-color: var(--sidebar-accent);
  }

  .create-other-item > span {
    border: 1.5px dashed var(--sidebar-muted);
  }

  .other-item small {
    display: block;
    max-width: 72px;
    margin-top: 5px;
    overflow: hidden;
    color: inherit;
    font-size: 12px;
    line-height: 1.2;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
  }


  .sidebar-preferences,
  .sidebar-actions {
    margin: 0;
    padding: 22px;
    border-top: 1px solid var(--sidebar-border);
  }

  .sidebar-preferences h2,
  .sidebar-actions h2 {
    margin: 0 0 12px;
    color: var(--sidebar-muted);
    font-size: 12px;
    font-weight: 400;
    letter-spacing: 1px;
  }

  .sidebar-preferences .auto-gem-toggle-row {
    margin: 0;
    padding: 16px 18px;
    border: 1px solid var(--sidebar-border);
    border-radius: var(--radius-md, 14px);
    background: var(--sidebar-surface);
  }

  .sidebar-preferences .auto-gem-toggle-label {
    color: var(--sidebar-text);
    font-size: 15px;
  }

  .sidebar-preferences .auto-gem-toggle {
    flex-basis: 46px;
    width: 46px;
    height: 26px;
    // 关闭态要能看出是开关轨道：之前用了和卡片相同的 surface 色，只剩一个白点
    background: rgba(185, 169, 200, 0.28);
    box-shadow: inset 0 0 0 1px rgba(215, 190, 232, 0.28);
  }

  .sidebar-preferences .auto-gem-toggle.active {
    background: var(--sidebar-accent);
  }

  .sidebar-preferences .auto-gem-toggle-thumb {
    // 轨道 26px、圆钮 20px：上下各留 3px 才能竖直居中
    top: 3px;
    left: 3px;
    width: 20px;
    height: 20px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
  }

  .sidebar-preferences .auto-gem-toggle.active .auto-gem-toggle-thumb {
    transform: translateX(20px);
  }

  .sidebar-actions {
    padding-bottom: 30px;
  }

  .sidebar-action-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .sidebar-action-grid .character-sidebar-action {
    width: 100%;
    min-height: 52px;
    margin: 0;
    // 两列布局下按钮本来就窄，长语言会溢出，缩小内边距/字号并允许换行
    padding: 10px 12px;
    gap: 6px;
    border: 1px solid var(--sidebar-border);
    border-radius: var(--radius-md, 14px);
    background: transparent;
    color: var(--sidebar-muted);
    font-size: 13px;
  }

  .sidebar-action-grid .character-sidebar-action-icon {
    width: 18px;
    height: 18px;
  }

  @media (max-width: 767px) {
    // 手机全屏侧栏左上角有悬浮返回按钮（chat-content 的 .right-sidebar-mobile-back，
    // top 12px、高 40px），内容整体往下让出这段，避免头像和返回按钮重叠。
    .sidebar-character-header {
      padding: calc(env(safe-area-inset-top, 0px) + 60px) 16px 0;
    }

    .character-summary {
      gap: 12px;
    }

    .character-name-row h1 {
      max-width: 100%;
      font-size: 18px;
    }

    .profile-link {
      font-size: 12px;
    }

    .character-intro {
      margin-top: 18px;
      font-size: 13px;
    }

    .character-tag {
      padding: 4px 10px;
      font-size: 11px;
      line-height: 17px;
    }

    .right-sidebar-head nav.functional-tabs,
    .right-sidebar-head .tab-content {
      padding-right: 16px;
      padding-left: 16px;
    }

    .sidebar-preferences,
    .sidebar-actions {
      padding-right: 16px;
      padding-left: 16px;
    }

    .persona-current {
      padding-top: 16px !important;
    }

    .persona-avatar {
      flex-basis: 52px;
      width: 52px !important;
      height: 52px !important;
    }
  }
  /* Keep the sidebar compact at every drawer width. The drawer can be rendered in
     a high-DPI viewport where viewport media queries do not reflect its width. */
  .chat-right-sidebar-wrapper .sidebar-character-header {
    padding: 24px 22px 0 !important;
  }

  .chat-right-sidebar-wrapper .character-summary {
    position: relative;
    display: flex;
    align-items: center;
    min-height: 64px;
    gap: 16px;
  }

  .chat-right-sidebar-wrapper .character-avatar {
    flex: 0 0 64px !important;
    width: 64px !important;
    height: 64px !important;
    padding-top: 0 !important;
    border-width: 2px !important;
    border-radius: 50% !important;
  }

  .chat-right-sidebar-wrapper .character-avatar img {
    position: static !important;
    width: 100% !important;
    height: 100% !important;
    border-radius: 50% !important;
    object-fit: cover;
    object-position: center top !important;
  }

  .chat-right-sidebar-wrapper .character-summary-copy {
    flex: 1 1 auto;
    min-width: 0;
    padding: 0;
  }

  .chat-right-sidebar-wrapper .character-name-row {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .chat-right-sidebar-wrapper .character-name-row h1 {
    flex: 1 1 auto;
    min-width: 0;
    max-width: 100%;
    margin: 0;
    font-size: 20px !important;
    line-height: 1.2;
  }

  .chat-right-sidebar-wrapper .character-name-text {
    display: -webkit-box;
    min-width: 0;
    overflow: hidden;
    overflow-wrap: anywhere;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }

  .chat-right-sidebar-wrapper .character-gender-icon {
    display: inline-block;
    width: 1em !important;
    height: 1em !important;
    margin-left: 6px;
    padding: 0 !important;
    border-radius: 4px !important;
    vertical-align: middle;
  }

  .chat-right-sidebar-wrapper .character-meta {
    margin-top: 5px;
    color: var(--sidebar-muted);
    font-size: 13px !important;
    line-height: 1.25;
  }

  .chat-right-sidebar-wrapper .profile-link {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    align-self: center;
    gap: 1px;
    margin: 0 0 0 auto;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--sidebar-muted);
    font: inherit;
    font-size: 13px !important;
    line-height: 1.4;
    white-space: nowrap;
    cursor: pointer;
  }

  @media (hover: hover) {
    .chat-right-sidebar-wrapper .profile-link:hover {
      color: var(--sidebar-text);
    }
  }

  .chat-right-sidebar-wrapper .profile-link span {
    font-size: 16px !important;
    line-height: 1;
  }

  .chat-right-sidebar-wrapper .character-intro {
    position: relative;
    display: -webkit-box;
    width: 100%;
    margin: 22px 0 14px;
    overflow: hidden;
    font-size: 14px !important;
    line-height: 1.7;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  .chat-right-sidebar-wrapper .character-intro.expanded {
    display: block;
    overflow: visible;
    line-clamp: none;
    -webkit-line-clamp: unset;
  }

  .chat-right-sidebar-wrapper .character-intro.is-collapsible {
    cursor: pointer;
  }

  .chat-right-sidebar-wrapper .character-tags {
    --character-tag-row-height: 28px;
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    gap: 6px 8px;
    width: 100%;
    max-height: calc(var(--character-tag-row-height) * 2 + 6px);
    margin-bottom: 22px;
    overflow: hidden;
  }

  .chat-right-sidebar-wrapper .character-tag {
    flex: 0 0 auto;
    max-width: 100%;
    padding: 4px 12px;
    overflow: hidden;
    border-width: 1px;
    border-radius: 999px;
    font-size: 12px !important;
    line-height: 18px;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .chat-right-sidebar-wrapper .right-sidebar-head nav.functional-tabs {
    padding: 0 22px;
  }

  .chat-right-sidebar-wrapper .right-sidebar-head nav.functional-tabs .nav.nav-tabs {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0;
    width: 100% !important;
    border-bottom: 1px solid var(--sidebar-border);
    background: transparent;
  }

  .chat-right-sidebar-wrapper .right-sidebar-head nav.functional-tabs .nav-item {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 48px !important;
    margin: 0;
    padding: 12px 4px;
    border: 0 !important;
    border-radius: 0 !important;
    background: transparent !important;
    color: var(--sidebar-muted) !important;
    font-size: 14px !important;
    font-weight: 400;
    line-height: 1.2;
    text-align: center;
    margin-bottom: -1.355px;
  }

  @media (hover: hover) {
    .chat-right-sidebar-wrapper .right-sidebar-head nav.functional-tabs .nav-item:hover {
      background: transparent !important;
      color: var(--sidebar-text) !important;
    }
  }

  .chat-right-sidebar-wrapper .right-sidebar-head nav.functional-tabs .nav-item.active {
    color: var(--sidebar-text) !important;
    font-weight: 700;
  }

  .chat-right-sidebar-wrapper .right-sidebar-head nav.functional-tabs .nav-item.active::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 50%;
    width: 56px;
    height: 2px;
    border-radius: 999px;
    background: var(--sidebar-accent);
    transform: translateX(-50%);
  }

  .chat-right-sidebar-wrapper .right-sidebar-head .tab-content {
    display: block;
    padding: 0 22px 22px;
  }

  // 手机端图片/视频卡片有 max-width，必须在各自的网格列内居中，
  // 否则卡片会贴在列的左侧；解锁横幅也要在内容区域内居中。
  .chat-right-sidebar-wrapper .right-sidebar-head .tab-content .gallary-container,
  .chat-right-sidebar-wrapper .right-sidebar-head .tab-content .video-container {
    justify-items: center;
  }

  .chat-right-sidebar-wrapper .right-sidebar-head .tab-content .unlock {
    margin-right: auto;
    margin-left: auto;
  }

  @media (max-width: 767px) {
    .chat-right-sidebar-wrapper .right-sidebar-head .tab-content {
      padding-right: 16px;
      padding-left: 16px;
    }
  }

  .chat-right-sidebar-wrapper .right-sidebar-head .tab-pane {
    display: none;
  }

  .chat-right-sidebar-wrapper .right-sidebar-head .tab-pane.active {
    display: block;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-current {
    display: block !important;
    padding: 22px 0 0 !important;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-current-card {
    display: flex;
    flex-direction: column;
    padding: 0 !important;
    border: 1px solid var(--sidebar-border) !important;
    border-radius: var(--radius-lg, 20px) !important;
    background: var(--sidebar-surface) !important;
    overflow: hidden;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-card-main {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    min-height: 62px;
    padding: 18px 16px;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-avatar {
    flex: none;
    width: 62px !important;
    height: 62px !important;
    border: 0 !important;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-card-copy {
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    padding: 0;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-name-row {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 0 36px;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-name {
    margin: 0 !important;
    color: var(--sidebar-text) !important;
    font-size: 16px !important;
    font-weight: 800;
    line-height: 1.25;
    text-align: center;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-bio {
    position: relative;
    display: -webkit-box !important;
    margin-top: 9px !important;
    padding: 0 !important;
    overflow: hidden;
    color: var(--sidebar-muted) !important;
    font-size: 13px !important;
    line-height: 1.6 !important;
    text-align: left !important;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3 !important;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-bio.expanded {
    display: block !important;
    overflow: visible;
    line-clamp: none;
    -webkit-line-clamp: unset !important;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-edit-button {
    position: absolute;
    inset-inline-end: 0;
    top: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 30px;
    height: 30px;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--sidebar-muted);
    transform: translateY(-50%);
  }

  @media (hover: hover) {
    .chat-right-sidebar-wrapper #your-persona .persona-edit-button:hover {
      color: var(--sidebar-text);
    }
  }

  .chat-right-sidebar-wrapper #your-persona .persona-edit-button svg {
    width: 15px;
    height: 15px;
    fill: none;
    stroke: currentColor;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 1.8;
  }

  .chat-right-sidebar-wrapper .character-intro-expand-button {
    background: var(--sidebar-bg);
  }

  .chat-right-sidebar-wrapper .character-intro.expanded .character-intro-expand-button {
    background: transparent;
  }

  .chat-right-sidebar-wrapper .character-intro-expand-button[aria-expanded='true'] .character-intro-expand-chevron,
  .chat-right-sidebar-wrapper .character-intro.expanded .character-intro-expand-chevron {
    transform: translateY(1px) rotate(180deg);
  }

  .chat-right-sidebar-wrapper #your-persona .persona-expand-button {
    position: absolute;
    inset-inline-end: 0;
    bottom: 0;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    width: auto;
    height: 22px;
    margin: 0;
    padding: 0 0 0 10px;
    border: 0;
    background: var(--sidebar-surface);
    color: var(--sidebar-accent);
    font: inherit;
    font-size: 12px;
    line-height: 1;
    white-space: nowrap;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-bio.expanded .persona-expand-button {
    position: static;
    width: auto;
    height: auto;
    margin-left: 4px;
    padding: 0;
    background: transparent;
    vertical-align: middle;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-expand-chevron {
    display: block;
    font-size: 16px;
    line-height: 1;
    transition: transform 0.18s ease;
    transform: translateY(-4.5px);
  }

  .chat-right-sidebar-wrapper #your-persona .persona-expand-button[aria-expanded='true'] .persona-expand-chevron {
    transform: translateY(4.5px) rotate(180deg);
  }

  .chat-right-sidebar-wrapper #your-persona .persona-tags {
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    justify-content: flex-start !important;
    gap: 8px !important;
    max-height: calc(2 * (17px + 12px + 2px) + 8px);
    margin: 0 0 18px !important;
    padding: 0 16px;
    overflow: hidden;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-tags .tag {
    flex: 0 0 auto;
    max-width: 100%;
    padding: 6px 12px !important;
    overflow: hidden;
    border: 1px solid rgba(168, 100, 255, 0.35);
    border-radius: 999px !important;
    background: rgba(168, 100, 255, 0.18) !important;
    color: var(--sidebar-muted) !important;
    font-size: 12px !important;
    line-height: 17px;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-divider {
    height: 1px;
    margin: 0 16px;
    background: var(--sidebar-border);
  }

  .chat-right-sidebar-wrapper #your-persona .persona-others {
    margin: 0 !important;
    padding: 12px 16px 14px;
  }

  .chat-right-sidebar-wrapper #your-persona .others-title {
    margin: 0 0 8px !important;
    color: var(--sidebar-muted) !important;
    font-size: 12px !important;
    letter-spacing: 1px;
    text-align: left !important;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-switch-row {
    display: flex;
    align-items: flex-start;
    // gap: 10px;
    width: 100%;
    min-width: 0;
  }

  .chat-right-sidebar-wrapper #your-persona .persona-switch-row > .create-other-item {
    flex: 0 0 72px;
  }

  .chat-right-sidebar-wrapper #your-persona .others-list {
    display: flex !important;
    flex: 1 1 0%;
    max-width: 100%;
    flex-wrap: nowrap !important;
    justify-content: flex-start !important;
    gap: 10px !important;
    min-width: 0;
    overflow-x: auto;
    padding-bottom: 2px;
    cursor: grab;
    scrollbar-width: none;
    -ms-overflow-style: none;
    scrollbar-color: transparent transparent;
    user-select: none;
    touch-action: pan-y;
  }

  .chat-right-sidebar-wrapper #your-persona .others-list img {
    -webkit-user-drag: none;
  }

  .chat-right-sidebar-wrapper #your-persona .others-list::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
  }

  .chat-right-sidebar-wrapper #your-persona .others-list.is-dragging {
    cursor: grabbing;
  }

  .chat-right-sidebar-wrapper #your-persona .others-list .other-item {
    pointer-events: auto;
  }

  .chat-right-sidebar-wrapper #your-persona .other-item {
    flex: 0 0 60px;
    width: 72px !important;
    min-height: 76px;
    border: 0 !important;
    overflow: visible !important;
    background: transparent;
    color: var(--sidebar-muted);
  }

  .chat-right-sidebar-wrapper #your-persona .other-item img,
  .chat-right-sidebar-wrapper #your-persona .create-other-item > span {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 50px !important;
    height: 50px !important;
    margin: 0 auto;
    border: 2px solid transparent;
    border-radius: 50%;
    object-fit: cover;
    background: var(--sidebar-bg);
    color: var(--sidebar-muted);
    font-size: 22px;
  }

  .chat-right-sidebar-wrapper #your-persona .other-item.active img {
    border-color: var(--sidebar-accent);
  }

  .chat-right-sidebar-wrapper #your-persona .create-other-item > span {
    border: 1.5px dashed var(--sidebar-muted);
  }

  .chat-right-sidebar-wrapper #your-persona .other-item small {
    display: block;
    max-width: 72px;
    margin-top: 5px;
    overflow: hidden;
    color: inherit;
    font-size: 12px;
    line-height: 1.2;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .chat-right-sidebar-wrapper .sidebar-preferences,
  .chat-right-sidebar-wrapper .sidebar-actions {
    margin: 0;
    padding: 22px;
    border-top: 1px solid var(--sidebar-border);
  }

  .chat-right-sidebar-wrapper .sidebar-preferences h2,
  .chat-right-sidebar-wrapper .sidebar-actions h2 {
    margin: 0 0 12px;
    color: var(--sidebar-muted);
    font-size: 14px;
    font-weight: 400;
    letter-spacing: 0.5px;
  }

  .chat-right-sidebar-wrapper .sidebar-preferences .auto-gem-toggle-row {
    margin: 0;
    padding: 16px 18px;
    border: 1px solid var(--sidebar-border);
    border-radius: var(--radius-md, 14px);
    background: var(--sidebar-surface);
  }

  .chat-right-sidebar-wrapper .sidebar-preferences .auto-gem-toggle-label {
    color: var(--sidebar-text);
    font-size: 15px;
  }

  .chat-right-sidebar-wrapper .sidebar-preferences .auto-gem-toggle {
    flex: 0 0 46px;
    width: 46px;
    height: 26px;
    // 与普通样式块保持一致：关闭态也要有可见的轨道
    background: rgba(185, 169, 200, 0.28);
    box-shadow: inset 0 0 0 1px rgba(215, 190, 232, 0.28);
  }

  .chat-right-sidebar-wrapper .sidebar-preferences .auto-gem-toggle.active {
    background: var(--sidebar-accent);
  }

  .chat-right-sidebar-wrapper .sidebar-preferences .auto-gem-toggle-thumb {
    // 轨道 26px、圆钮 20px：上下各留 3px 才能竖直居中
    top: 3px;
    left: 3px;
    width: 20px;
    height: 20px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
  }

  .chat-right-sidebar-wrapper .sidebar-preferences .auto-gem-toggle.active .auto-gem-toggle-thumb {
    transform: translateX(20px);
  }

  .chat-right-sidebar-wrapper .sidebar-actions {
    padding-bottom: 30px;
  }

  .chat-right-sidebar-wrapper .sidebar-action-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .chat-right-sidebar-wrapper .sidebar-action-grid .character-sidebar-action {
    width: 100%;
    min-height: 52px;
    margin: 0;
    padding: 10px 12px;
    gap: 6px;
    border: 1px solid var(--sidebar-border);
    border-radius: var(--radius-md, 14px);
    background: transparent;
    color: var(--sidebar-muted);
    font-size: 13px;
  }

  @media (max-width: 767px) {
    // 覆盖块里的 padding 是 !important，这里必须同样用 !important 才能把内容压到返回按钮下方
    .chat-right-sidebar-wrapper .sidebar-character-header {
      padding-top: calc(env(safe-area-inset-top, 0px) + 60px) !important;
    }

    .chat-right-sidebar-wrapper .character-intro {
      margin-top: 18px;
      font-size: 13px !important;
    }

    .chat-right-sidebar-wrapper .character-tags {
      --character-tag-row-height: 27px;
    }

    .chat-right-sidebar-wrapper .character-tag {
      padding: 4px 10px;
      font-size: 11px !important;
      line-height: 17px;
    }
  }
</style>

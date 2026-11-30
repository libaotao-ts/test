<template>
  <div v-if="isLoadingRole" class="role-info-page role-info-page-loading">
    <div class="role-info-bg skeleton-bg">
      <div class="content main_content skeleton-content">
        <main>
          <div class="banxin skeleton-shell">
            <div class="skeleton-back skeleton-block"></div>
            <div class="skeleton-profile">
              <div class="skeleton-avatar skeleton-block"></div>
              <div class="skeleton-name skeleton-block"></div>
              <div class="skeleton-button skeleton-block"></div>
            </div>
            <div class="skeleton-info-card">
              <div class="skeleton-title skeleton-block"></div>
              <div class="skeleton-line skeleton-block"></div>
              <div class="skeleton-line medium skeleton-block"></div>
              <div class="skeleton-line short skeleton-block"></div>
              <div class="skeleton-title second skeleton-block"></div>
              <div class="skeleton-line skeleton-block"></div>
              <div class="skeleton-line medium skeleton-block"></div>
            </div>
            <div class="skeleton-gallery">
              <div class="skeleton-gallery-title skeleton-block"></div>
              <div class="skeleton-gallery-grid">
                <div v-for="index in 6" :key="index" class="skeleton-gallery-item skeleton-block"></div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  </div>

  <div class="role-info-page" v-else-if="roleCharacter">
    <div class="role-bg">
      <img :src="roleCharacter.cover" alt="" />
    </div>
    <div class="role-info-bg">
      <div class="scroll-area">
        <div class="content main_content">
          <main>
            <div class="banxin">
              <div
                @click="goBackToChat"
                class="back pointer"
                v-if="route.query.returnTo || route.params.characterId === character.uuid"
              >
                <img src="@/assets/pic/back-arrow.png" alt="" />
              </div>
              <div @click="$router.push('/')" class="back pointer" v-else>{{ t('role.home') }}</div>
              <div class="role-profile">
                <img :src="roleCharacter.avatar" alt="" v-if="roleCharacter.avatar" />
                <img :src="roleCharacter.cover" alt="" v-else />
                <div class="role-name-row">
                  <p>{{ roleCharacter.name || roleCharacter.theme }}</p>
                  <CharacterNameActions
                    variant="plain"
                    size="md"
                    :liked="Boolean(roleCharacter.is_like)"
                    :favorited="Boolean(roleCharacter.is_favorite)"
                    :like-count="roleCharacter.stats?.likes ?? 0"
                    :favorite-count="roleCharacter.stats?.favorites ?? 0"
                    :disabled-like="pendingInteractions.like"
                    :disabled-favorite="pendingInteractions.favorite"
                    :like-label="$t('common.like')"
                    :favorite-label="$t('common.favorite')"
                    @change="handleNameActionChange"
                  />
                  <div
                    v-if="roleCreator"
                    class="role-creator"
                    :class="{ 'is-clickable': roleCreator.canOpen }"
                    @click="openCreatorProfile"
                  >
                    <span class="role-creator-label">{{ $t('common.creator') }}</span>
                    <img
                      v-if="roleCreator.avatar"
                      class="role-creator-avatar"
                      :src="roleCreator.avatar"
                      alt=""
                    />
                    <span class="role-creator-name">{{ roleCreator.name }}</span>
                    <svg
                      v-if="roleCreator.canOpen"
                      class="role-creator-arrow"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </div>
                </div>
              </div>
              <div class="action-btns">
                <!-- 分享按钮 -->
                <div
                  class="share-btn pointer"
                  role="button"
                  tabindex="0"
                  @click="shareCharacter"
                  @keydown.enter="shareCharacter"
                >
                  {{ t('role.shareCharacter') }}
                </div>
                <div
                  class="create-btn pointer"
                  @click="openCreateDialog"
                  v-if="route.query.returnTo || route.params.characterId === character.uuid"
                >
                  {{ t('create.create') }}
                </div>
                <div
                  class="chat-btn pointer"
                  @click="clickChat"
                  v-if="roleCharacter"
                >
                  {{ t('create.goChat') }}
                </div>
              </div>

              <div class="info-desc">
                <div class="title">{{ t('chat.info') }}</div>
                <p>{{ roleCharacter.bio }}</p>
                <div class="title">{{ t('role.prologue') }}</div>
                <p>{{ roleCharacter.greeting }}</p>
              </div>

              <div class="ai-charactors">
                <div class="title">{{ t('role.aiCharactersForYou') }}</div>
                <div class="nav">
                  <nav>
                    <div class="nav nav-tabs" id="nav-tab">
                      <a
                        class="nav-item nav-link"
                        :class="{ active: activeTab === 'gallary' }"
                        id="nav-home-tab"
                        href="#gallary-image"
                        @click.prevent="switchTab('gallary')"
                      >
                        {{ $t('chat.official') }}
                      </a>
                      <a
                        class="nav-item nav-link"
                        :class="{ active: activeTab === 'my-image' }"
                        id="nav-my-image-tab"
                        href="#my-image"
                        @click.prevent="switchTab('my-image')"
                      >
                        {{ $t('chat.gallery') }}
                      </a>
                      <a
                        class="nav-item nav-link"
                        :class="{ active: activeTab === 'my-video' }"
                        id="nav-my-video-tab"
                        href="#my-video"
                        @click.prevent="switchTab('my-video')"
                      >
                        {{ $t('chat.myVideos') }}
                      </a>
                      <!-- <a
                        class="nav-item nav-link"
                        :class="{ active: activeTab === 'role-play' }"
                        id="nav-profile-tab2"
                        href="#role-play"
                        v-if="roleCharacter.role_play"
                        @click.prevent="switchTab('role-play')"
                      >
                        {{ $t('chat.rolePlay') }}
                      </a> -->
                    </div>
                  </nav>
                  <div class="tab-content pt-0" id="nav-tabContent">

                    <div
                      class="tab-pane fade show"
                      :class="{ active: activeTab === 'gallary' }"
                      id="gallary-image"
                    >
                      <!--
                        一键解锁横幅：原来是 unlock-large.png 整图，文字烧在图里，
                        切语言也变不了，这里按原图的取色重建成文案 + 样式（可跟语言切换）。
                      -->
                      <div
                        class="unlock pointer"
                        v-if="isUnlockAllBtn"
                        role="button"
                        :aria-label="t('unlock.unlockAllPictures')"
                        @click="clickUnlockAll"
                      >
                        <span class="unlock-badge" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="4" y="10.5" width="16" height="10" rx="2.5"></rect>
                            <path d="M8 10.5V7.8A4 4 0 0 1 16 7.8v2.7"></path>
                          </svg>
                        </span>
                        <span class="unlock-text">{{ t('unlock.unlockAllPictures') }}</span>
                        <span class="unlock-action">{{ t('unlock.unlockAllButton') }}</span>
                      </div>
                      <div class="media-grid">
                        <div
                          @click="clickPhoto(i, true, index)"
                          class="item pointer"
                          v-for="(i, index) in roleCharacter.photos"
                          :key="index"
                        >
                          <div class="mask" v-if="!i.large">
                            <UnlockBadge class="unlock-badge-box" />
                          </div>
                          <img v-lazyload="i.large" alt="" v-if="i.large" />
                          <img v-lazyload="i.blur" alt="" v-else />
                          <div v-if="i.large" class="make-it-move pointer" @click.stop="goMakeItMove(i.large)">
                            <img src="@/assets/pic/move_img.png" alt="">
                            <span>{{ $t('chat.makeItMove') }}</span>
                          </div>
                          <!-- 删除按钮 -->
                          <!-- <div class="delete-btn pointer" @click.stop="deleteGalleryItem(i)">×</div> -->
                        </div>
                      </div>
                    </div>

                    <div
                      class="tab-pane fade show"
                      :class="{ active: activeTab === 'my-image' }"
                      id="my-image"
                    >
                      <div class="my-media">
                        <div
                          class="my-media-state"
                          v-if="!myImageCards.length && !pendingImageTasks.length"
                        >
                          {{ $t('aiCreation.emptyHistory') }}
                        </div>
                        <div class="media-grid" :key="`my-image-${myImageGridKey}`">
                          <div class="item pointer add-image-card" @click="openGenerateMediaDialog('image')">
                            <div class="add-image-inner">
                              <span class="add-icon">+</span>
                              <span class="add-text">{{ $t('chat.newImage') }}</span>
                            </div>
                          </div>
                          <!-- 生成中：进度贴在卡片上，弹框已经关掉；可同时存在多张 -->
                          <div
                            v-for="task in pendingImageTasks"
                            :key="task.clientId"
                            class="item pending-media"
                          >
                            <img v-if="task.posterUrl" :src="task.posterUrl" alt="" />
                            <div class="pending-media-mask">
                              <span class="pending-media-spinner"></span>
                              <span class="pending-media-text">{{ task.progress || 0 }}%</span>
                            </div>
                          </div>
                          <div
                            class="item pointer"
                            v-for="(card, index) in myImageCards"
                            :key="card.clientId"
                            @click="openMyImage(index)"
                          >
                            <img v-lazyload="card.resultUrl" alt="" />
                            <div
                              v-if="card.resultUrl"
                              class="make-it-move pointer"
                              @click.stop="goMakeItMove(card.resultUrl)"
                            >
                              <img src="@/assets/pic/move_img.png" alt="" />
                              <span>{{ $t('chat.makeItMove') }}</span>
                            </div>
                            <button
                              v-if="card.taskId"
                              type="button"
                              class="media-delete pointer"
                              :aria-label="$t('common.delete')"
                              :disabled="isDeletingMedia(card)"
                              @click.stop="deleteMyMedia(card)"
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M4 7h16M9.5 7V4.8h5V7M6.4 7l.9 12.2h9.4L17.6 7M10.2 10.6v5.4M13.8 10.6v5.4" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      class="tab-pane fade show"
                      :class="{ active: activeTab === 'my-video' }"
                      id="my-video"
                    >
                      <div class="my-media">
                        <div
                          class="my-media-state"
                          v-if="!myVideoCards.length && !pendingVideoTasks.length"
                        >
                          {{ $t('aiCreation.emptyHistory') }}
                        </div>
                        <div class="media-grid" ref="myMediaGridRef">
                          <div class="item pointer add-image-card" @click="openGenerateMediaDialog('video')">
                            <div class="add-image-inner">
                              <span class="add-icon">+</span>
                              <span class="add-text">{{ $t('chat.newImage') }}</span>
                            </div>
                          </div>
                          <div
                            v-for="task in pendingVideoTasks"
                            :key="task.clientId"
                            class="item pending-media"
                          >
                            <img v-if="task.posterUrl" :src="task.posterUrl" alt="" />
                            <div class="pending-media-mask">
                              <span class="pending-media-spinner"></span>
                              <span class="pending-media-text">{{ task.progress || 0 }}%</span>
                            </div>
                          </div>
                          <div
                            class="item pointer"
                            :class="{ 'is-video-playing': hoverVideoCardId === card.clientId }"
                            v-for="card in myVideoCards"
                            :key="card.clientId"
                            @click="openMyVideo(card, $event)"
                            @mouseenter="playCardVideo(card, $event)"
                            @mouseleave="stopCardVideo(card, $event)"
                          >
                            <!-- 视频常驻：悬停直接播；封面走原生 poster，取不到封面时由首帧兜底 -->
                            <video
                              :src="card.resultUrl"
                              class="media-video"
                              muted
                              playsinline
                              loop
                              :poster="card.posterUrl"
                              preload="metadata"
                              @loadedmetadata="showMyVideoCover"
                            ></video>
                            <div class="video-play-badge" aria-hidden="true">
                              <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M8 5v14l11-7z"></path>
                              </svg>
                            </div>
                            <button
                              v-if="card.taskId"
                              type="button"
                              class="media-delete pointer"
                              :aria-label="$t('common.delete')"
                              :disabled="isDeletingMedia(card)"
                              @click.stop="deleteMyMedia(card)"
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M4 7h16M9.5 7V4.8h5V7M6.4 7l.9 12.2h9.4L17.6 7M10.2 10.6v5.4M13.8 10.6v5.4" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      class="tab-pane fade show"
                      :class="{ active: activeTab === 'role-play' }"
                      id="role-play"
                    >
                      <div class="role-play">
                        <div
                          class="role-play-item"
                          v-for="i in roleCharacter.role_play"
                          :key="i.uuid"
                        >
                          <div class="role-play-item-box">
                            <!-- img -->
                            <div class="item-box-left">
                              <div class="left-img-box"><img v-lazyload="i.cover" alt="" /></div>
                            </div>
                            <div class="item-box-right">
                              <div class="role-play-item-name">
                                {{ i.name || i.theme }}
                                <img :src="genderImg(i.gender)" alt="" />
                              </div>
                              <div class="role-play-item-tags">
                                <div
                                  class="item"
                                  v-for="(item, index) in i.personality"
                                  :key="index"
                                >
                                  {{ item }}
                                </div>
                              </div>
                              <div class="role-play-item-intro">
                                {{ i.bio }}
                              </div>
                              <!-- 按钮 -->
                              <div
                                class="role-play-item-btn pointer"
                                @click="enterCharacterChatPage(i, chatArr)"
                              >
                                {{ t('chat.startChat') }}
                              </div>
                            </div>
                          </div>

                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
    <!-- </perfect-scrollbar> -->
  </div>

  <!-- Image   @on-prev="handlePrev"
    @on-next="handleNext" -->
  <vue-easy-lightbox
    :visible="visible"
    :index="photoIndex"
    :imgs="lightImg"
    @hide="visible = false"
    style="background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(5px);"
  ></vue-easy-lightbox>

  <!-- 我的视频：复用历史记录页的全屏预览，保证视频播放与提示词复用体验一致 -->
  <GenerationPreview
    :task="myVideoPreviewTask"
    :open="Boolean(myVideoPreviewTask)"
    @close="myVideoPreviewTask = null"
    @use-prompt="reuseMyVideoPrompt"
  />

  <UnlockPhoto @changeUnlockFlag="handleUnlockFlagChange" />

  <!-- Images / Videos 里的 + New：生图 / 生视频弹窗 -->
  <GenerateMediaDialog
    :open="showGenerateMediaDialog"
    :media-type="generateMediaType"
    :gender="roleCharacter?.gender || ''"
    @close="showGenerateMediaDialog = false"
    @generate="handleGenerateMedia"
    @custom="goAiCreation"
  />

  <transition name="create-dialog-fade">
    <div
      v-if="showCreateDialog"
      class="create-dialog-mask"
      @click.self="closeCreateDialog"
    >
      <div class="create-dialog" role="dialog" aria-modal="true">
        <div class="create-dialog-options">
          <button type="button" class="create-dialog-btn is-edit pointer" @click="clickEditCharacter">
            <span>{{ isMyCharacter ? t('role.editThisCharacter') : t('role.copyThisCharacter') }}</span>
            <!-- 复制别人的角色要消耗 100 钻石；编辑自己的角色不收费，不显示价格 -->
            <span v-if="!isMyCharacter" class="create-dialog-price">
              <img src="@/assets/pic/coins.png" alt="" />
              <span>100</span>
            </span>
          </button>
          <button type="button" class="create-dialog-btn is-create pointer" @click="clickCreateCharacter">
            {{ t('role.createNewCharacter') }}
          </button>
        </div>
        <div class="create-dialog-footer">
          <button
            type="button"
            class="create-dialog-cancel pointer"
            @click="closeCreateDialog"
          >
            {{ t('common.cancel') }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import 'vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css'
// import { myClickHandler } from "@/views/frontend/pages/group/myFunctions.js";
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import {
  queryCharacter,
  unlockAllPhoto,
  getRawTaskStatus
} from '@/utils/api'
import { useAiCreationStore } from '@/store/aiCreation'
import {
  MEDIA_TYPE,
  TASK_STATUS,
  getCreateCenterFlowQuery,
  normalizeHistoryCard,
  normalizeMediaUrl,
  normalizePosterUrl
} from '@/utils/aiCreation/aiCreationModels'
import { useAiGenerationTasks } from '@/utils/aiCreation/useAiGenerationTasks'
import { buildCharacterMediaEntry } from '@/utils/aiCreation/characterMediaEntries'
import { readCharacterMediaEntries } from '@/utils/aiCreation/characterMediaEntries'
import { saveMediaToAiCreationHistory } from '@/utils/aiCreation/saveMediaToHistory'
import { useCharacterMediaSync } from '@/utils/aiCreation/useCharacterMediaSync'
import {
  filterDeletedGeneratedMedia,
  markGeneratedMediaDeleted
} from '@/utils/aiCreation/generatedMediaSync'
import { readLocalizedDataLanguage } from '@/utils/localizedData'
import UnlockBadge from '@/components/mine/unlock-badge.vue'
import { openGemsInsufficientPurchase } from '@/utils/gemsInsufficientPurchase'
// import { safeBackNavigate } from '@/utils/navigation-back'
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
import GenerationPreview from '@/views/frontend/pages/ai-creation/components/GenerationPreview.vue'
import GenerateMediaDialog from './components/GenerateMediaDialog.vue'
import CharacterNameActions from '@/components/CharacterNameActions.vue'
import { ElLoading, ElMessage } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, inject, onBeforeUnmount, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
// 使用静态导入避免动态路径问题
import femaleIcon from '@/assets/pic/female.png'
import maleIcon from '@/assets/pic/male.png'
import nonBinaryIcon from '@/assets/pic/non-binary.png'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { enterCharacterChatPage } from '@/shared/char.ts'
import { clearInteractionIntent, ensureInteractionHydrated, markInteractionIntent, resolveInteractionState, submitCharacterInteraction } from '@/shared/characterInteraction'
import { getPreferredLanguage, resolveSupportedLanguage } from '@/i18n'

useSetFontSize()

const router = useRouter()
const route = useRoute()
const store = useCharacterInfo()
const mainStore = useMainStore()
const setStore = settingStore()
const aiStore = useAiCreationStore()
const taskManager = useAiGenerationTasks()
const { t, locale } = useI18n()
// 全局 action 弹窗，用于删除生成记录等二次确认
const action = inject('actionDialog')
const { character, chatArr } = storeToRefs(store)
const { user } = storeToRefs(mainStore)

// 用户身份变化时切换任务作用域，恢复/暂停轮询由任务管理器统一处理
watch(
  () => mainStore.user?.user_id,
  userId => taskManager.handleUserChange(userId),
  { immediate: true }
)

const roleCharacter = ref(null)
const isLoadingRole = ref(true)
const visible = ref(false)
const lightImg = ref(null)
const photoIndex = ref(0)
const isUnlockAllBtn = ref(false)

const activeTab = ref('gallary')

const initialTab = String(route.query.tab || '')
if (['gallary', 'my-image', 'my-video'].includes(initialTab)) {
  activeTab.value = initialTab
}

const myVideoPreviewTask = ref(null)

// 点赞 / 收藏各自的在途状态：互不阻塞，避免快速连点时第二次点击被丢弃
const pendingInteractions = reactive({ like: false, favorite: false })

// 创作者（characterGroups 返回的 user_info）：
// - name 是 official 的走普通渲染：只展示名字，不跳转、不带右箭头；
// - 其他的都可以点击进入创作者主页，并带右箭头；
// - 有头像才渲染头像，没有头像不渲染。
const roleCreator = computed(() => {
  const info = roleCharacter.value?.user_info
  if (!info || typeof info !== 'object') return null
  const name = typeof info.name === 'string' ? info.name.trim() : ''
  if (!name) return null
  const avatar = typeof info.avatar === 'string' ? info.avatar.trim() : ''
  const userId = info.user_id ? String(info.user_id) : ''
  const isOfficial = name.toLowerCase() === 'official'
  return {
    name,
    avatar,
    userId,
    isOfficial,
    canOpen: !isOfficial && Boolean(userId)
  }
})

const showCreateDialog = ref(false)
const openCreateDialog = () => { showCreateDialog.value = true }
const closeCreateDialog = () => { showCreateDialog.value = false }

const shareCharacter = async() => {
  const characterId = String(route.params.characterId || roleCharacter.value?.uuid || '').trim()
  if (!characterId) return

  const shareUrl = window.location.href
  const shareData = {
    title: roleCharacter.value?.name || roleCharacter.value?.theme || t('role.shareCharacter'),
    text: roleCharacter.value?.bio || '',
    url: shareUrl
  }

  try {
    if (navigator.share) {
      await navigator.share(shareData)
      return
    }

    // Clipboard API 只在 HTTPS / localhost 等安全上下文中可用，
    // HTTP、部分浏览器或隐私模式下 navigator.clipboard 可能不存在，使用兼容方案兜底。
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

// Images / Videos 里的 + New：只负责开关弹窗和默认 tab，生成流程由 handleGenerateMedia 承接
const showGenerateMediaDialog = ref(false)
const generateMediaType = ref('image')
// 弹窗一次打开只提交一次：关闭有退场动画，双击的第二次点击仍会落在按钮上
const mediaGenerateHandled = ref(false)
const mediaGenerateSubmitting = ref(false)

const openGenerateMediaDialog = (type) => {
  if (mediaGenerateSubmitting.value) return
  generateMediaType.value = type
  mediaGenerateHandled.value = false
  showGenerateMediaDialog.value = true
}

// 弹框里的「自定义」：模板快选放不下的自定义风格，直接去 AI Creation 的生图 / 生视频工作区
// 顺带把角色主页的图片写进对应工作区的参考图槽位，进去就能看到；离开 AI Creation 时由布局撤回
const goAiCreation = (mediaType = 'image') => {
  showGenerateMediaDialog.value = false
  const isVideo = mediaType === 'video'
  aiStore.queueReferenceReuse?.(
    isVideo ? MEDIA_TYPE.VIDEO : MEDIA_TYPE.IMAGE,
    roleCharacter.value?.cover || roleCharacter.value?.avatar || ''
  )
  // 登记生成归属：AI 创作页里这次生成的图片 / 视频，生成完成后要补写回本角色的媒体列表
  aiStore.queueCharacterMediaTarget?.({
    userId: String(user.value?.user_id || ''),
    characterId: String(route.params.characterId || '')
  })
  router.push({
    name: isVideo ? 'ai-creation-video' : 'ai-creation-image',
    params: { lang: route.params.lang }
  })
}

// 生成结果既归属当前角色（本地媒体列表），也会补录一条用户级 AI 创作历史记录
const generatedMediaEntries = ref([])

// AI 创作历史记录由 saveMediaToAiCreationHistory 补录，clientId 固定为 external-*。
// 它们是用户级历史，不能被角色主页的「结算」逻辑摘掉，否则一进角色页历史卡片就消失。
const isExternalHistoryTask = task => String(task?.clientId || '').startsWith('external-')

const roleMediaSource = task => {
  const snapshot = task?.requestSnapshot || {}
  return task?.source || snapshot.source || (
    snapshot.storySessionId
      ? 'story'
      : (task?.conversationId || snapshot.conversation ? 'chat' : 'character')
  )
}

const storySessionIdFromRoute = computed(() => String(route.query.storySessionId || ''))
const isTaskInRoleMediaScope = task => {
  const source = roleMediaSource(task)
  if (storySessionIdFromRoute.value) {
    return source === 'story'
      && String(task?.storySessionId || task?.requestSnapshot?.storySessionId || '') === storySessionIdFromRoute.value
  }
  return source !== 'story'
}

// AI 创作任务按角色筛选还不够：从 Story 进入角色页时，只允许当前 Story session 的任务进入相册，
// 否则同角色的普通聊天任务会在任务结算 watcher 中再次写回 Story 角色页。
// 生成任务统一交给共享任务管理器：任务按用户持久化，离开页面或刷新后都能恢复
const roleMediaTasks = computed(() => {
  const uuid = roleCharacter.value?.uuid
  if (!uuid) return []
  return aiStore.tasks.filter(task =>
    !isExternalHistoryTask(task)
    && task.requestSnapshot?.character === uuid
    && isTaskInRoleMediaScope(task)
  )
})
const activeMediaTasks = computed(() =>
  roleMediaTasks.value.filter(task =>
    [TASK_STATUS.SUBMITTING, TASK_STATUS.PROCESSING].includes(task.status)
  )
)
// 生成期间不再锁死入口：同一个角色可同时跑多个任务，列表按任务逐张显示进度
const pendingImageTasks = computed(() =>
  activeMediaTasks.value.filter(task => task.mediaType === MEDIA_TYPE.IMAGE)
)
const pendingVideoTasks = computed(() =>
  activeMediaTasks.value.filter(task => task.mediaType === MEDIA_TYPE.VIDEO)
)
// 任务完成后要落两处：角色本地媒体记录（本页「图片 / 视频」列表）+ 用户级 AI 创作历史。
// 落完再把本次归属的原始任务从共享 store 摘掉，避免重复结算 / 重复提示。
const taskSettledAt = task => Number(task?.completedAt || task?.createdAt || 0)

const settleRoleMediaTasks = () => {
  const finished = roleMediaTasks.value.filter(task =>
    [TASK_STATUS.COMPLETED, TASK_STATUS.FAILED, TASK_STATUS.POLLING_INTERRUPTED].includes(task.status)
  )
  if (!finished.length) return

  // 「后生成的排在最前」：同一批完成的任务先按完成时间倒序，再整体前置到列表头部；
  // 不能直接用 store 顺序（那是创建顺序），否则并发完成时旧结果会排在新结果前面。
  // 记录结构由 characterMediaEntries 统一构造：AI 创作页同步回来的是同一份数据。
  const entries = finished
    .filter(task => task.status === TASK_STATUS.COMPLETED && task.resultUrl)
    .sort((left, right) => taskSettledAt(right) - taskSettledAt(left))
    .map(buildCharacterMediaEntry)
    .filter(Boolean)

  // 先从共享 store 摘除本角色的原始任务并落盘，再补录用户级历史：
  // saveMediaToAiCreationHistory 内部会 hydrateForUser（可能切换用户作用域），
  // 放在后面会让「摘除 + persist」作用到切换后的作用域 —— 本角色的任务摘不掉，
  // 历史卡片写进别的用户作用域，还可能误删那个用户的任务。
  const finishedClientIds = new Set(finished.map(task => task.clientId))
  aiStore.tasks = aiStore.tasks.filter(task => !finishedClientIds.has(task.clientId))
  aiStore.persist()

  if (entries.length) {
    const taskIds = new Set(entries.map(entry => entry.taskId))
    generatedMediaEntries.value = [
      ...entries,
      ...generatedMediaEntries.value.filter(entry => !taskIds.has(entry.taskId))
    ]
    persistMediaEntries(generatedMediaEntries.value)

    // 补录进 AI 创作历史，与聊天页 / 创作中心走同一条链路（按 taskId 幂等，不会重复写卡片）。
    const historyUserId = String(user.value?.user_id || '')
    entries.forEach(entry => {
      saveMediaToAiCreationHistory({
        taskId: entry.taskId,
        url: entry.resultUrl,
        payload: {
          userId: historyUserId,
          character: String(roleCharacter.value?.uuid || ''),
          source: 'character',
          description: entry.prompt || ''
        },
        mediaType: entry.mediaType,
        userId: historyUserId
      })
    })
  }
  // submit_error 已由宝石不足的引导弹窗兜住，不再重复提示
  if (finished.some(task =>
    task.status !== TASK_STATUS.COMPLETED && task.errorKind !== 'submit_error'
  )) {
    ElMessage.error(t('chat.failedStartGenerationTask'))
  }
}

watch(
  () => roleMediaTasks.value.map(task => `${task.clientId}:${task.status}:${task.resultUrl}`),
  settleRoleMediaTasks,
  { immediate: true }
)

const handleGenerateMedia = async({ item, mediaType, poster } = {}) => {
  if (mediaGenerateHandled.value || mediaGenerateSubmitting.value) return
  mediaGenerateHandled.value = true
  mediaGenerateSubmitting.value = true

  const taskMediaType = mediaType === 'video' ? MEDIA_TYPE.VIDEO : MEDIA_TYPE.IMAGE

  const cost = Number(item?.gems) || 0
  if ((user.value?.gems ?? 0) < cost) {
    // 没真正发起任务时解开锁，用户充值后还能在同一个弹窗里再点生成
    mediaGenerateHandled.value = false
    mediaGenerateSubmitting.value = false
    openGemsInsufficientPurchase()
    return
  }

  const isVideo = mediaType === 'video'
  // 关掉弹框并切到对应 tab，进度交给列表里的生成中卡片
  showGenerateMediaDialog.value = false
  switchTab(isVideo ? 'my-video' : 'my-image')

  try {
    const clientId = await taskManager.startGeneration({
      id: item?.id ?? -1,
      userId: user.value?.user_id,
      image: roleCharacter.value?.cover || poster || '',
      character: roleCharacter.value?.uuid,
      gender: roleCharacter.value?.gender,
      type: isVideo ? 'video' : 'album'
    }, taskMediaType, { enforceConcurrencyLimit: false })

    // 模板提示词只给卡片上的「复用提示词」用，不进请求体
    const task = aiStore.tasks.find(entry => entry.clientId === clientId)
    if (task && item?.prompt) {
      aiStore.patchTask(clientId, {
        requestSnapshot: { ...task.requestSnapshot, prompt: String(item.prompt) }
      })
    }
  } catch (error) {
    console.error('[role-info] 生成失败:', error)
    ElMessage.error(t('chat.failedStartGenerationTask'))
  } finally {
    mediaGenerateHandled.value = false
    mediaGenerateSubmitting.value = false
  }
}

const fontSize = ref(16)
const setFontSize = () => {
  fontSize.value = document.documentElement.style.fontSize
  document.documentElement.style.fontSize = 'clamp(12px, 0.5rem + 0.6vw, 24px)'
}

const normalizeRoutePath = (value) => {
  const path = String(value || '').split('?')[0].split('#')[0]
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

// 返回导航进行中：连续点击时忽略后续点击。
// 手机上第一次返回可能还没渲染完（路由切换是异步的），用户会下意识再点一次；
// 若每次都执行一次历史回退，就会把后面的历史记录连着退掉，
// 表现为「聊天页和角色主页来回跳几下」，最后才停在某一页。
const backNavigating = ref(false)
let backFallbackTimer = null
let removeBackNavigationHook = null

const resetBackNavigating = () => {
  backNavigating.value = false
  if (backFallbackTimer) {
    clearTimeout(backFallbackTimer)
    backFallbackTimer = null
  }
  if (removeBackNavigationHook) {
    removeBackNavigationHook()
    removeBackNavigationHook = null
  }
}

// 按历史回退到来源页。
// - back() 是异步的：导航确认前用户再点一次会被 backNavigating 挡住，避免一次退多条历史。
// - 历史里可能压着重复的角色页（同一角色被 push 过两次）：一次 back() 仍停在角色页上，
//   看起来像「没反应」。这时继续退，直到真正离开角色页。
// - 历史里没有可回退的站内记录时 back() 不产生任何导航：兜底 replace 到目标页，
//   避免按钮看起来「没反应」，让用户反复点击。
const MAX_BACK_ATTEMPTS = 3
// 回退后等待导航确认的兜底时间。全局守卫里有登录 / 历史接口等异步等待，
// 原来固定 400ms 盲退可能在导航完成前再退一次，连退多条历史。
const BACK_NAVIGATION_TIMEOUT = 1200
const navigateBackToOrigin = (fallbackPath) => {
  resetBackNavigating()
  backNavigating.value = true
  const startCharacterId = String(route.params.characterId || '')
  let attempts = 0
  let waitingForNavigation = false
  let finished = false

  const finish = () => {
    if (finished) return
    finished = true
    resetBackNavigating()
  }

  const clearFallbackTimer = () => {
    if (backFallbackTimer) {
      clearTimeout(backFallbackTimer)
      backFallbackTimer = null
    }
  }

  const step = () => {
    if (finished) return
    // 已经离开角色页（或组件已卸载、定时器被清掉）：返回完成
    if (route.name !== 'character') {
      finish()
      return
    }
    // 用户在这期间自己切到了别的角色页：不要继续替用户回退
    if (String(route.params.characterId || '') !== startCharacterId) {
      finish()
      return
    }
    if (attempts >= MAX_BACK_ATTEMPTS) {
      finish()
      router.replace(fallbackPath)
      return
    }
    attempts += 1
    waitingForNavigation = true
    router.back()
    clearFallbackTimer()
    // back() 没有返回 Promise：正常情况由 afterEach 在导航确认后接着退；
    // 只有历史里没有可退记录、根本不会产生导航时才走这个兜底。
    backFallbackTimer = setTimeout(() => {
      backFallbackTimer = null
      if (finished || !waitingForNavigation) return
      waitingForNavigation = false
      step()
    }, BACK_NAVIGATION_TIMEOUT)
  }

  removeBackNavigationHook = router.afterEach(() => {
    if (finished || !waitingForNavigation) return
    waitingForNavigation = false
    clearFallbackTimer()
    if (route.name !== 'character') {
      finish()
      return
    }
    // 仍在角色页：历史里可能压着重复的角色页，确认这次回退完成后再退下一次
    Promise.resolve().then(step)
  })

  step()
}

const goBackToChat = () => {
  if (backNavigating.value) return
  const returnTo = typeof route.query.returnTo === 'string' ? route.query.returnTo : ''
  const isInternalReturnPath = Boolean(
    returnTo
      && returnTo.startsWith('/')
      && !returnTo.startsWith('//')
      && router.resolve(returnTo).matched.length
  )
  const previousPath = window.history.state?.back
  const hasPrevious = typeof previousPath === 'string' && previousPath.startsWith('/')
  const currentPath = normalizeRoutePath(route.fullPath)
  const previousResolved = hasPrevious ? router.resolve(previousPath) : null
  const previousRoutePath = previousResolved?.matched?.length
    ? normalizeRoutePath(previousResolved.path)
    : ''
  // 上一页是不是聊天页：从聊天进角色页时它才是真正的返回目标，
  // 即使 returnTo 上的 query 和上一页不完全一致（故事会话清理等），也应该退回去。
  const previousIsChat = previousResolved?.name === 'chat' || previousResolved?.name === 'chat-sidebar'

  if (isInternalReturnPath) {
    const returnPath = normalizeRoutePath(router.resolve(returnTo).path)
    // 上一页就是 returnTo 指向的页面：走真正的历史回退，不能 replace。
    // replace 会把当前角色页覆盖成聊天页，历史里留下两条相同的聊天记录，
    // 之后每次点击返回都像「没反应」，甚至被守卫重定向回角色页形成循环。
    // 上一页仍是同一个角色页（历史里有重复项）时也一样：先把它退掉，
    // 否则 replace 后角色页就压在聊天页后面，聊天页再点返回又会回到角色页。
    const previousIsSameCharacter = Boolean(previousRoutePath && previousRoutePath === currentPath)
    if (previousIsSameCharacter
      || (previousRoutePath && previousRoutePath !== currentPath
        && (previousRoutePath === returnPath || previousIsChat))) {
      navigateBackToOrigin(returnTo)
      return
    }
    router.replace(returnTo)
    return
  }
  // 从聊天页进来时直接回退，不能 push —— 否则历史里变成 chat → role → chat，
  // 两边的返回按钮会在这两个页面之间来回跳。
  if (previousIsChat && previousRoutePath !== currentPath) {
    navigateBackToOrigin(`/${resolveSupportedLanguage(route.params.lang) || getPreferredLanguage()}/chat`)
    return
  }
  // 直接打开角色页等没有聊天历史的情况，用 replace 落回聊天页，不新增历史。
  const lang = resolveSupportedLanguage(route.params.lang) || getPreferredLanguage()
  router.replace(`/${lang}/chat`)
}

// 已经离开角色页（返回成功 / 又进了别的页面）后解除锁和兜底定时器，下一次返回可以正常使用。
// 仍停在角色页时不要清掉定时器：历史里可能有重复的角色页，需要继续退。
watch(() => route.name, (name) => {
  if (name !== 'character') resetBackNavigating()
})
onUnmounted(resetBackNavigating)

// 点击创作者：官方创作者（user_info 只有 name）不跳转；
// 有名字和头像时进入该创作者的创作者主页。
// name / avatar 顺带带过去，创作者主页可以直接渲染，接口返回后再校正。
// returnTo 带上角色主页本身：创作者就是自己时这一跳进的是个人中心（creator-info 的本人态），
// 个人中心的返回按钮按 returnTo 回退，才能正确退回到这个角色的主页。
const lang = resolveSupportedLanguage(route.params.lang) || getPreferredLanguage()
const openCreatorProfile = () => {
  const creator = roleCreator.value
  if (!creator?.canOpen) return
  router.push({
    name: 'creator',
    params: { lang, userId: creator.userId },
    // 创作者资料接口要把「来源角色 id」作为 userId 传过去，这里一起带上
    query: {
      name: creator.name,
      avatar: creator.avatar,
      characterId: String(roleCharacter.value?.uuid || route.params.characterId || ''),
      returnTo: route.fullPath
    }
  })
}

// const safeBack = () => {
//   safeBackNavigate({
//     router,
//     route,
//     defaultBasePath: 'home',
//     stickyKey: 'role'
//   })
// }

onUnmounted(() => {
  document.removeEventListener('visibilitychange', taskManager.handleVisibilityChange)
  document.removeEventListener('visibilitychange', handleMediaUrlVisibilityChange)
  // 只停本页定时器，任务留在 store 里，回到页面时 resumePendingPolling 续查
  taskManager.pauseAllPolling()
  document.documentElement.style.fontSize = fontSize.value + 'px'
})

// 服务端可能落后于本地那次点击：先用本地意图把状态修正过来（服务端追上后本地缓存会自动清理）
const applyLocalInteractionIntent = (character) => {
  if (!character) return
  const resolved = resolveInteractionState({
    characterId: character.uuid,
    liked: character.is_like,
    favorited: character.is_favorite,
    likes: character.stats?.likes ?? 0,
    favorites: character.stats?.favorites ?? 0
  })
  character.is_like = resolved.liked
  character.is_favorite = resolved.favorited
  character.stats = {
    ...(character.stats || {}),
    likes: resolved.likes,
    favorites: resolved.favorites
  }
}

const fetchRoleCharacter = async() => {
  // 从 Story 剧场进入时，个人相簿需要本地生成媒体；先读本地缓存，
  // 不依赖用户再点一次其它 tab 才触发相簿重挂载。
  if (activeTab.value === 'my-image' || activeTab.value === 'my-video') loadMediaEntries()
  // 优先使用聊天页传递的预请求角色信息。
  // 但语言切换后（整页重载）这份缓存里仍是旧语言的角色内容（名字/简介/标签），
  // 这时必须丢掉缓存、按当前语言重新拉一次接口。
  const cachedCharacter = store.pendingCharacterForRole
  const cachedLanguageMatches = readLocalizedDataLanguage() === String(locale.value || '')
  if (cachedCharacter?.uuid === route.params.characterId && cachedLanguageMatches) {
    roleCharacter.value = cachedCharacter
    applyLocalInteractionIntent(roleCharacter.value)
    checkUnlock()
    // 清空待传递信息，避免重复使用
    store.pendingCharacterForRole = null
    return true
  }

  // 如果没有预请求数据，则调用接口获取
  try {
    const res = await queryCharacter({
      userId: user.value?.user_id,
      characterId: [route.params.characterId]
    })

    if (Array.isArray(res) && res.length > 0) {
      roleCharacter.value = res[0]
      applyLocalInteractionIntent(roleCharacter.value)
      // 合并 store 中本地生成的图片（服务器可能尚未同步）
      const storeCharacter = chatArr.value.find(c => c.info?.uuid === route.params.characterId)?.info
      if (storeCharacter?.photos && roleCharacter.value.photos) {
        const missingPhotos = storeCharacter.photos.filter(p => p.sku === null && p.large && !roleCharacter.value.photos.some(sp => sp.large === p.large))
        if (missingPhotos.length > 0) {
          roleCharacter.value.photos = [...missingPhotos, ...roleCharacter.value.photos]
        }
      }
      checkUnlock()
      return true
    }
  } catch (err) {
    console.error('fetch role character failed:', err)
  }

  return false
}

onMounted(async() => {
  void ensureInteractionHydrated(mainStore.user?.user_id).then(() => applyLocalInteractionIntent(roleCharacter.value))
  setFontSize()
  taskManager.resumePendingPolling()
  document.addEventListener('visibilitychange', taskManager.handleVisibilityChange)
  document.addEventListener('visibilitychange', handleMediaUrlVisibilityChange)

  // 记下进入时的角色：请求还没回来用户就可能已经返回聊天页了。
  // 这时不能再按失败结果把已经离开的页面跳去首页，否则会覆盖用户刚做的返回，
  // 造成聊天页 / 角色页来回跳。
  const mountedCharacterId = String(route.params.characterId || '')
  const loaded = await fetchRoleCharacter()
  // 角色信息（含最新签名封面）就绪后再续一次，避免用过期封面当视频缩略图
  void refreshStaleMediaUrls()

  isLoadingRole.value = false

  if (!loaded && route.name === 'character' && String(route.params.characterId || '') === mountedCharacterId) {
    router.push('/')
  }
})

// 每个角色一份本地记录，切角色/切账号各自读自己的那份
const mediaStorageKey = () =>
  `char-media:${user.value?.user_id || 'guest'}:${route.params.characterId || ''}`

const readMediaEntries = () => {
  try {
    const storySessionId = String(route.query.storySessionId || '')
    return readCharacterMediaEntries(
      user.value?.user_id,
      route.params.characterId,
      storySessionId
        ? { source: 'story', storySessionId }
        : { source: ['chat', 'character'] }
    )
  } catch {
    return []
  }
}

const persistMediaEntries = entries => {
  try {
    localStorage.setItem(mediaStorageKey(), JSON.stringify(entries.slice(0, 60)))
  } catch {
    // 无痕模式等写不进去时忽略，本次会话仍然正常展示
  }
}

const loadMediaEntries = () => {
  // 已删除的媒体不再展示：本地记录在删除时已清掉，这里再按删除标记兜一层，
  // 避免别的入口删掉后本地缓存又被写回来的情况。
  generatedMediaEntries.value = filterDeletedGeneratedMedia(
    readMediaEntries(),
    String(user.value?.user_id || '')
  )
}

// 服务端媒体地址是带 exp 参数的签名 URL（实测有效期 1 小时，且服务端每次读取都会重新签发）。
// 本地只把它当首屏缓存：临期或过期前按 taskId 向服务端续一次地址，避免角色主页出现 403 破图/黑帧。
const MEDIA_URL_REFRESH_AHEAD_MS = 5 * 60 * 1000
const MEDIA_URL_REFRESH_LIMIT = 12
const MEDIA_URL_REFRESH_CONCURRENCY = 3

const parseSignedUrlExpiry = url => {
  const match = String(url || '').match(/[?&]exp=(\d+)/)
  return match ? Number(match[1]) * 1000 : 0
}

// 没有 exp 的地址视为长期有效，不做无谓刷新。
const isSignedUrlExpiring = url => {
  const expiry = parseSignedUrlExpiry(url)
  return expiry > 0 && expiry - Date.now() <= MEDIA_URL_REFRESH_AHEAD_MS
}

const entryNeedsUrlRefresh = entry =>
  !entry?.resultUrl ||
  isSignedUrlExpiring(entry.resultUrl) ||
  isSignedUrlExpiring(entry.posterUrl)

const mediaUrlRefreshes = new Map()

const applyMediaEntryPatch = (taskId, patch) => {
  const next = generatedMediaEntries.value.map(entry =>
    String(entry.taskId || '') === taskId ? { ...entry, ...patch } : entry
  )
  generatedMediaEntries.value = next
  persistMediaEntries(next)
}

const refreshMediaEntry = entry => {
  const taskId = String(entry?.taskId || '')
  if (!taskId) return Promise.resolve(false)
  const running = mediaUrlRefreshes.get(taskId)
  if (running) return running

  const request = (async() => {
    try {
      const patch = {}
      // 海报只有原本就有（后端真返回过封面）才续期：不再拿角色封面顶替，
      // 否则视频卡片又会变成「整列显示同一张角色封面」。
      const needsPosterRefresh = Boolean(entry.posterUrl) && isSignedUrlExpiring(entry.posterUrl)
      const needsResultRefresh = !entry.resultUrl || isSignedUrlExpiring(entry.resultUrl)
      const statusRes = (needsPosterRefresh || needsResultRefresh)
        ? await getRawTaskStatus(taskId)
        : null
      if (needsPosterRefresh && statusRes) {
        // 不传 request：只认服务端自己返回的封面字段，避免把参考图（角色封面）当视频封面。
        const freshPoster = normalizePosterUrl(statusRes, {})
        if (
          freshPoster &&
          freshPoster !== entry.posterUrl &&
          freshPoster !== entry.resultUrl
        ) {
          patch.posterUrl = freshPoster
        }
      }
      if (needsResultRefresh && statusRes) {
        const freshUrl = normalizeMediaUrl(statusRes || {}, entry.mediaType)
        if (freshUrl && freshUrl !== entry.resultUrl) patch.resultUrl = freshUrl
      }
      if (!Object.keys(patch).length) return false
      applyMediaEntryPatch(taskId, patch)
      return true
    } catch (error) {
      // 服务端已不保留该任务时取不到新地址，保留原缓存即可，不删除用户记录。
      console.warn('[role-info] 媒体地址续期失败:', taskId, error)
      return false
    }
  })()

  mediaUrlRefreshes.set(taskId, request)
  return request.finally(() => {
    mediaUrlRefreshes.delete(taskId)
  })
}

const refreshStaleMediaUrls = async(entries = generatedMediaEntries.value) => {
  const targets = (Array.isArray(entries) ? entries : [])
    .filter(entryNeedsUrlRefresh)
    .slice(0, MEDIA_URL_REFRESH_LIMIT)
  for (let index = 0; index < targets.length; index += MEDIA_URL_REFRESH_CONCURRENCY) {
    await Promise.all(
      targets
        .slice(index, index + MEDIA_URL_REFRESH_CONCURRENCY)
        .map(entry => refreshMediaEntry(entry))
    )
  }
}

// 页面重新可见时再续一次，覆盖"挂着页面超过签名有效期"的情况。
const handleMediaUrlVisibilityChange = () => {
  if (document.hidden) return
  void refreshStaleMediaUrls()
}

watch(
  () => mediaStorageKey(),
  () => {
    loadMediaEntries()
    void refreshStaleMediaUrls()
  },
  { immediate: true }
)

// 角色主页「自定义」跳去 AI image / AI video 生成的作品，要出现在本角色的图片 / 视频列表里。
// 用户点完生成常常直接回到角色主页，任务是在这里轮询完成的（本页 onMounted 会 resume 轮询），
// 所以本页也要挂一份同步：写完立刻重读列表，不必等下次进出页面。
useCharacterMediaSync({
  onSynced: () => loadMediaEntries()
})

const myMediaCards = computed(() =>
  generatedMediaEntries.value
    .map(entry => normalizeHistoryCard({
      task_id: entry.taskId,
      type: entry.mediaType,
      image: entry.mediaType === MEDIA_TYPE.IMAGE ? entry.resultUrl : '',
      video: entry.mediaType === MEDIA_TYPE.VIDEO ? entry.resultUrl : '',
      cover: entry.posterUrl,
      prompt: entry.prompt
    }))
    .filter(Boolean)
)

const myImageCards = computed(() =>
  myMediaCards.value.filter(card => card.mediaType === MEDIA_TYPE.IMAGE)
)
const myVideoCards = computed(() =>
  myMediaCards.value.filter(card => card.mediaType === MEDIA_TYPE.VIDEO)
)

// 图片卡走 v-lazyload：tab 面板藏起来时 mounted 量到的是 0 尺寸，会退化成 IntersectionObserver 等待，
// 而 Vue 3.5 的 patchElement 是先 patch 子节点、后写父节点 class，切到本 tab 时指令的 updated
// 仍然读到 display:none，于是新加进来的图片会一直停在占位图。
// 切到「图片」tab 时让网格重新挂载，确保取图发生在可见状态下。
const myImageGridKey = ref(0)

const switchTab = tab => {
  // 离开当前 tab 时先把悬停播放的视频停掉：tab 面板是隐藏而非卸载，
  // mouseleave 不会触发，视频会一直在后台播放
  stopAllCardVideos()
  if (tab === 'my-image') {
    myImageGridKey.value += 1
  }
  activeTab.value = tab
}

const openMyImage = (index) => {
  // 保留卡片与索引的对应关系，避免个别无地址的卡片导致灯箱错位。
  const availableItems = myImageCards.value
    .map((card, cardIndex) => ({ url: card.resultUrl, cardIndex }))
    .filter(item => Boolean(item.url))
  const target = availableItems.find(item => item.cardIndex === index)
  if (!target) return
  lightImg.value = availableItems.map(item => item.url)
  photoIndex.value = availableItems.indexOf(target)
  visible.value = true
}

const openMyVideo = (card, event) => {
  if (!card?.resultUrl) return
  // 打开全屏预览前先停下卡片里的悬停播放，避免背景里继续出声/耗流量
  stopCardVideo(card, event)
  myVideoPreviewTask.value = card
}

// 鼠标悬停即预览播放：静音 + 循环，移开暂停并回到封面帧。
// 触屏设备（hover: hover 不成立）不自动播放，保持原来「点一下看全屏」的交互。
const hoverVideoCardId = ref('')
const HOVER_COVER_TIME = 0.1
// 视频卡片所在的网格容器：切换 tab / 卸载时用它统一拿到页面里的 <video> 停止播放
const myMediaGridRef = ref(null)

const canHoverPlay = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(hover: hover)').matches
    : false

// 暂停并回到封面帧，避免卡片停在播放中的画面
const pauseVideoAtCover = (video) => {
  if (!video) return
  video.pause()
  // preload="none" / 元数据未就绪（loadedmetadata 未触发）时，seek 不会抛错但也不会生效，
  // 反而会把视频留在「已暂停但没渲染帧」的状态。用 readyState 判断，
  // 只有拿到元数据后才需要归位封面帧，否则交给 poster / loadedmetadata 兜底。
  if (video.readyState >= 1 /* HAVE_METADATA */) {
    try {
      video.currentTime = HOVER_COVER_TIME
    } catch {
      // 极少数浏览器在元数据边界仍会抛错，忽略即可，封面由 poster 兜底
    }
  }
}

const playCardVideo = (card, event) => {
  if (!card?.resultUrl || !canHoverPlay()) return
  const video = event?.currentTarget?.querySelector('video')
  if (!video) return

  hoverVideoCardId.value = card.clientId
  video.muted = true
  const played = video.play()
  if (played && typeof played.then === 'function') {
    // 兜底：play() 尚未落定时用户已经移开（标志已不属于本卡片），确保回到暂停态并归位封面帧，
    // 避免出现「封面已淡回、底层仍在播放」的不一致。合规浏览器里 pause() 会直接 reject 掉这个
    // promise（走下面的 catch），所以这条分支通常不会命中。
    played.then(() => {
      if (hoverVideoCardId.value !== card.clientId) pauseVideoAtCover(video)
    }).catch(() => {
      // 被浏览器拒绝（解码失败 / 被 pause 打断等）时收起播放态，卡片回到封面
      if (hoverVideoCardId.value === card.clientId) hoverVideoCardId.value = ''
    })
  }
}

const stopCardVideo = (card, event) => {
  if (hoverVideoCardId.value === card?.clientId) hoverVideoCardId.value = ''
  pauseVideoAtCover(event?.currentTarget?.querySelector('video'))
}

// 统一切断所有视频卡片的悬停播放：切换 tab（卡片还在 DOM 里只是被隐藏）、
// 组件卸载时都不会触发 mouseleave，不处理的话视频会继续静音播放到被回收。
const stopAllCardVideos = () => {
  myMediaGridRef.value?.querySelectorAll('video').forEach(video => pauseVideoAtCover(video))
  hoverVideoCardId.value = ''
}

onBeforeUnmount(() => {
  stopAllCardVideos()
})

// 角色主页删除与个人中心相册 / 聊天右侧栏共用同一份「已删除」标记：
// 任一入口删除后这三个位置都不再展示；普通聊天、Story 聊天和 Story 历史仍保留。
const deletingMediaTaskIds = ref([])

const isDeletingMedia = card => {
  const taskId = String(card?.taskId || '')
  return Boolean(taskId) && deletingMediaTaskIds.value.includes(taskId)
}

const deleteMyMedia = async(card) => {
  const taskId = String(card?.taskId || '').trim()
  if (!taskId || isDeletingMedia(card)) return

  // 二次确认复用全局 action 弹窗（与删除角色 / 删除会话同一套），点关闭或蒙层视为取消
  if (action) {
    const confirmed = await action({
      title: t('common.delete'),
      message: t('chat.deleteMediaConfirm'),
      type: 'warn',
      confirmText: t('common.delete')
    })
    if (!confirmed) return
  }

  deletingMediaTaskIds.value = [...deletingMediaTaskIds.value, taskId]
  try {
    // 只处理展示层：从本地记录移除并写入三处共用的「已删除」标记，
    // 不调用 deleteGenerateMedia / purgeGeneratedMediaCaches 清理全部缓存，
    // 这样普通聊天、Story 聊天和 Story 历史仍然保留这条媒体。
    generatedMediaEntries.value = generatedMediaEntries.value.filter(
      entry => String(entry.taskId || '') !== taskId
    )
    persistMediaEntries(generatedMediaEntries.value)
    markGeneratedMediaDeleted(taskId, user.value?.user_id)

    // 正在全屏预览的就是这条时，一并关掉当前页面的预览
    if (String(myVideoPreviewTask.value?.taskId || '') === taskId) {
      myVideoPreviewTask.value = null
    }
  } catch (error) {
    console.error('[role-info] 删除本地媒体展示失败:', error)
    ElMessage.error(t('chat.deleteMediaFailed'))
  } finally {
    deletingMediaTaskIds.value = deletingMediaTaskIds.value.filter(id => id !== taskId)
  }
}

// 无封面时轻微 seek 到视频开头，让卡片尽量显示真实首帧而不是黑底
const showMyVideoCover = (event) => {
  const video = event.currentTarget
  if (!video || video.dataset.coverReady === '1') return
  video.dataset.coverReady = '1'
  try {
    video.currentTime = 0.1
  } catch {
    video.currentTime = 0
  }
}

// 全屏预览里复用提示词：写入创作中心后跳转到对应工作区
const reuseMyVideoPrompt = async(prompt) => {
  const task = myVideoPreviewTask.value
  if (!task || !prompt) return
  aiStore.queuePromptReuse(task.mediaType, prompt)
  myVideoPreviewTask.value = null
  await router.push({
    name: task.mediaType === MEDIA_TYPE.VIDEO ? 'ai-creation-video' : 'ai-creation-image',
    params: { lang: route.params.lang },
    query: getCreateCenterFlowQuery(route.query)
  })
}

// 点赞 / 收藏：组件已做本地乐观更新，这里负责提交接口；
// 失败时只回滚失败的那个维度（另一个可能已经在飞或已成功，不能一起抹掉）
const handleNameActionChange = async({ type, active, count }) => {
  const character = roleCharacter.value
  if (!character || pendingInteractions[type]) return

  const isLike = type === 'like'
  const previous = isLike
    ? { is_like: Boolean(character.is_like), likes: character.stats?.likes ?? 0 }
    : { is_favorite: Boolean(character.is_favorite), favorites: character.stats?.favorites ?? 0 }

  character.stats = {
    ...(character.stats || {}),
    ...(isLike ? { likes: count } : { favorites: count })
  }
  if (isLike) character.is_like = active
  else character.is_favorite = active

  // 先落地到本地：后端落库慢，退出再进来时靠本地意图兜住
  const interactionToken = markInteractionIntent(character.uuid, type, active)

  pendingInteractions[type] = true
  const { ok } = await submitCharacterInteraction({
    type,
    active,
    characterId: character.uuid
  })
  pendingInteractions[type] = false

  if (ok) return

  // 失败：先清掉本地意图，再回滚界面
  clearInteractionIntent(character.uuid, type, interactionToken)
  if (isLike) {
    character.is_like = previous.is_like
    character.stats = { ...(character.stats || {}), likes: previous.likes }
  } else {
    character.is_favorite = previous.is_favorite
    character.stats = { ...(character.stats || {}), favorites: previous.favorites }
  }
}

const clickPhoto = (data, isAll = false, index = 0) => {
  if (data.large) {
    if (isAll) {
      lightImg.value = roleCharacter.value.photos.map((item) => item.large)
      photoIndex.value = index
    } else {
      lightImg.value = data.large
    }
    visible.value = true
  } else {
    setStore.unlockPhotoDialogModel.showFlag = true
    setStore.unlockPhotoDialogModel.targetSku = data.sku
    setStore.unlockPhotoDialogModel.coverImg = data.blur
    setStore.unlockPhotoDialogModel.needPayGems = data?.price || 50
    setStore.unlockPhotoDialogModel.unlockTargetType = 'photo'
  }
}

// 解锁全部图片
const clickUnlockAll = async() => {
  const skuList = roleCharacter.value.photos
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
      const characterRes = await queryCharacter({
        userId: user.value?.user_id,
        characterId: [roleCharacter.value.uuid]
      })

      if (Array.isArray(characterRes[0].photos) && characterRes[0].photos.length > 0) {
        roleCharacter.value.photos = characterRes[0].photos
        store.unlockAllPhoto(characterRes[0].photos)
        mainStore.updateUser()
        mainStore.queryUserHistory()
        checkUnlock()
      }
    } else {
      loading.close()
      openGemsInsufficientPurchase()
    }

    console.log(res)

    loading.close()
  } catch (error) {
    loading.close()
    console.error('unlock 请求失败:', error)
  }
}

// 判断是否还有需要解锁的图片
const checkUnlock = () => {
  const hasLargeNull = roleCharacter.value.photos.some((photo) => photo?.large === null)
  if (hasLargeNull) {
    isUnlockAllBtn.value = true
  } else {
    isUnlockAllBtn.value = false
  }
}

// 解锁弹窗关闭后的回调：刷新角色数据以展示解锁后的图片
const handleUnlockFlagChange = async(flag) => {
  if (!flag) {
    // 弹窗关闭（无论是否成功解锁），重新获取角色数据以刷新图片状态
    await fetchRoleCharacter()
    checkUnlock()
  }
}

// 性别icon
const genderImg = (data) => {
  const str = data.toLowerCase()
  const genderIconMap = {
    male: maleIcon,
    female: femaleIcon,
    'non-binary': nonBinaryIcon
  }
  return genderIconMap[str] || maleIcon
}

const clickChat = () => {
  // 从角色主页进聊天时，不要把角色主页留在聊天页后面：
  // 上一页本来就是聊天页（角色主页是从聊天点开的）→ 直接退回去；
  // 其他来源（探索页 / 外链打开）→ replace，否则聊天页点返回又会回到角色主页。
  const previousPath = window.history.state?.back
  const previousName = typeof previousPath === 'string' && previousPath.startsWith('/')
    ? router.resolve(previousPath).name
    : ''
  const navigation = previousName === 'chat' || previousName === 'chat-sidebar' ? 'back' : 'replace'
  enterCharacterChatPage(roleCharacter.value, chatArr.value, { navigation })
}

// make it move：带上当前图片跳到 AI Creation 的生视频工作区，建任务与扣费都由那边统一处理
const goMakeItMove = (imageUrl) => {
  if (!user.value?.user_id) {
    setStore.showLogin = true
    ElMessage.warning(t('store.userNotLoggedIn'))
    return
  }

  const url = String(imageUrl || '')
  if (!url) return

  aiStore.queueReferenceReuse?.(MEDIA_TYPE.VIDEO, url)
  router.push({
    name: 'ai-creation-video',
    params: { lang: route.params.lang }
  })
}

const isMyCharacter = computed(() =>
  Boolean(roleCharacter.value?.user_id) &&
  String(roleCharacter.value.user_id) === String(user.value?.user_id || '')
)

// 复制角色（source_type=clone）后端固定扣 100 钻石，入口处按这个数先拦一道余额
const COPY_CHARACTER_GEMS = 100

const clickEditCharacter = () => {
  const target = roleCharacter.value
  const isMine = isMyCharacter.value

  closeCreateDialog()
  // 复制别人的角色要花 100 钻石：余额不够就直接去充值，别进创作中心白填一遍表单
  if (!isMine && (user.value?.gems ?? 0) < COPY_CHARACTER_GEMS) {
    openGemsInsufficientPurchase()
    return
  }
  // 两种模式都先缓存角色数据：
  // - cloneData：克隆表单的回填数据（create-center 的 ?action=clone 分支读它）
  // - curClone：编辑态的判据 + 回填数据。create-center 的 isPersona / fillFromCharacter
  //   读的都是 curClone（创作中心列表、聊天侧边栏的编辑入口也都是写 curClone），
  //   只写 cloneData 会让编辑态用上一次残留的 curClone 预填（人设/OC 还可能判错），
  //   落库时按 route.query.characterId 更新到正确角色上，等于把别的角色数据写进去。
  store.setCloneData(target)
  store.curClone = target
  router.push({
    name: 'create-center',
    query: {
      action: isMine ? 'edit' : 'clone',
      characterId: target?.uuid,
      // 复制别人的角色：和聊天页的「复制此角色」同一个口径，显式带 source_type，
      // create-center 提交时透传给创建接口，后端按「热门角色」扣 100 钻石；
      // 编辑自己的角色不收费，也就不带这个参数。
      ...(
        isMine
          ? (String(target?.source_type || '').toLowerCase() === 'clone' ? { source_type: 'clone' } : {})
          : { source_type: 'clone' }
      ),
      // 取消/返回时回到当前角色主页（与同页的 clickCreateCharacter 保持一致）
      returnTo: route.fullPath
    }
  })
}
const clickCreateCharacter = () => {
  if (!user.value?.user_id) {
    closeCreateDialog()
    setStore.showLogin = true
    ElMessage.warning(t('store.userNotLoggedIn'))
    return
  }

  closeCreateDialog()
  store.setCloneData(null)
  router.push({
    name: 'create-center',
    query: {
      action: 'create',
      owned: '1',
      // 取消/返回时回到当前角色主页，口径和同页的 clickEditCharacter 一致：
      // 显式带上来源，不依赖 window.history.state 的历史回退。
      returnTo: route.fullPath
    }
  })
}

</script>

<style lang="scss" scoped>
  .role-info-page {
    width: 100%;
    height: 100vh;

    &.role-info-page-loading {
      .skeleton-bg {
        background:
          radial-gradient(circle at top, rgba(111, 76, 255, 0.16), transparent 32%),
          linear-gradient(to bottom, #1b1430, #10002a 68%);
      }

      .skeleton-content {
        padding-top: 40px;
      }

      .skeleton-shell {
        padding-top: 10px;
      }

      .skeleton-block {
        position: relative;
        overflow: hidden;
        background: rgba(255, 255, 255, 0.08);
      }

      .skeleton-block::after {
        content: '';
        position: absolute;
        inset: 0;
        transform: translateX(-100%);
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.12), transparent);
        animation: role-skeleton-shimmer 1.5s infinite;
      }

      .skeleton-back {
        width: 20px;
        height: 20px;
        border-radius: 6px;
        margin-bottom: 24px;
      }

      .skeleton-profile {
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-bottom: 28px;
      }

      .skeleton-avatar {
        width: 108px;
        height: 108px;
        border-radius: 50%;
      }

      .skeleton-name {
        width: 180px;
        height: 22px;
        border-radius: 999px;
        margin-top: 16px;
      }

      .skeleton-button {
        width: 132px;
        height: 42px;
        border-radius: 12px;
        margin-top: 18px;
      }

      .skeleton-info-card {
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.04);
        padding: 20px;
        margin-bottom: 28px;
      }

      .skeleton-title {
        width: 92px;
        height: 18px;
        border-radius: 999px;
        margin-bottom: 14px;

        &.second {
          margin-top: 22px;
        }
      }

      .skeleton-line {
        width: 100%;
        height: 14px;
        border-radius: 999px;
        margin-top: 10px;

        &.medium {
          width: 82%;
        }

        &.short {
          width: 56%;
        }
      }

      .skeleton-gallery-title {
        width: 160px;
        height: 20px;
        border-radius: 999px;
        margin-bottom: 18px;
      }

      .skeleton-gallery-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }

      .skeleton-gallery-item {
        width: 100%;
        aspect-ratio: 1 / 1.35;
        border-radius: 16px;
      }
    }

    .role-bg {
      width: 100%;
      position: fixed;
      top: 0;
      left: 0;
      background: linear-gradient(
        to bottom,
        transparent,
        rgba(31, 1, 79, 0.26) 20.04%,
        #10002a 66.96%
      );

      img {
        width: 100%;
        height: auto;
      }
    }

    .role-info-bg {
      width: 100%;
      height: 100vh;
      background: linear-gradient(
        to bottom,
        transparent,
        rgba(31, 1, 79, 0.26) 20.04%,
        #10002a 66.96%
      );
      position: relative;
      z-index: 9;
      overflow: auto;

      .content {
        width: 100%;
        height: 100%;
        padding: 30px 14px 0;

        main {
          width: 100%;
          height: 100%;

          .banxin {
            max-width: 888px;
            margin: 0 auto;
            position: relative;

            > .back {
              width: 20px;
              height: 20px;
              position: absolute;
              top: 20px;
              left: 0;

              img {
                width: 100%;
                height: 100%;
              }
            }

            > .role-profile {
              // 留出名字 + 点赞/收藏数量的横向空间（原来 200px 会被数字挤掉名字）
              width: 320px;
              max-width: 100%;
              border-radius: 50%;
              margin: 0 auto;
              display: flex;
              flex-direction: column;
              align-items: center;

              img {
                width: 108px;
                height: 108px;
                border-radius: 50%;
                object-fit: cover;
                object-position: center top;
              }

              // 角色名在上、点赞/收藏按钮在下并居中：长名字不会挤压按钮，两种名字长度下排版一致
              .role-name-row {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 10px;
                margin-top: 6px;
              }

              // 创作者：名字 / 头像 + 名字 + 右箭头
              .role-creator {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
                font-size: 16px;
                color: #fff;
                line-height: 1.2;

                &.is-clickable {
                  cursor: pointer;
                  transition: opacity 0.2s ease;

                  &:hover {
                    opacity: 0.82;
                  }

                  &:active {
                    opacity: 0.68;
                  }
                }

                .role-creator-label {
                  color: #ffffffbf;
                }

                .role-creator-avatar {
                  width: 24px;
                  height: 24px;
                  border-radius: 6px;
                  object-fit: cover;
                  flex-shrink: 0;
                }

                .role-creator-name {
                  font-weight: 600;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                  max-width: 200px;
                }

                .role-creator-arrow {
                  width: 18px;
                  height: 18px;
                  flex-shrink: 0;
                  fill: none;
                  stroke: currentColor;
                  stroke-width: 2;
                  stroke-linecap: round;
                  stroke-linejoin: round;
                }
              }

              p {
                font-size: 20px;
                font-weight: 700;
                color: #fff;
                margin: 0;
                text-align: center;
              }
            }

            .action-btns {
              position: absolute;
              right: 20px;
              display: flex;
              align-items: center;
              gap: 12px;
            }

            .chat-btn {
              min-width: 80px;
              height: 36px;
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 18px;
              font-size: 18px;
              white-space: nowrap;
              padding: 0 18px;
              background: #826efe;
              color: white;
            }

            .share-btn {
              min-width: 80px;
              height: 36px;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 0 18px;
              border: 1px solid rgba(255, 255, 255, 0.55);
              border-radius: 18px;
              font-size: 18px;
              white-space: nowrap;
              color: #fff;
              background: rgba(255, 255, 255, 0.08);
              transition: background-color 0.2s ease;
            }

            .share-btn:hover {
              background-color: rgba(255, 255, 255, 0.2);
            }

            // 创建：次级按钮，用半透明底和聊天按钮的实色底区分开
            .create-btn {
              min-width: 80px;
              height: 36px;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 0 18px;
              border: none;
              border-radius: 18px;
              font-size: 18px;
              white-space: nowrap;
              color: #fff;
              background: rgba(255, 255, 255, 0.16);
              backdrop-filter: blur(8px);
              -webkit-backdrop-filter: blur(8px);
              transition: background-color 0.2s ease;
            }

            .create-btn:hover {
              background-color: rgba(255, 255, 255, 0.28);
            }

            // 两个按钮并排后在窄屏容易顶到左侧返回键，整体压缩一档
            @media (max-width: 768px) {
              .action-btns {
                right: 12px;
                gap: 8px;

                .share-btn,
                .create-btn,
                .chat-btn {
                  min-width: 64px;
                  height: 32px;
                  padding: 0 12px;
                  font-size: 15px;
                  border-radius: 16px;
                }
              }
            }

            > .info-desc {
              width: 100%;
              padding: 40px 0;
              color: white;
              border-bottom: 1px solid #5f576b;
              line-height: 24px;

              .title {
                width: 60px;
                font-size: 24px;
                font-weight: 800;
                font-style: italic;
                border-bottom: 0.1rem solid white;
              }

              p {
                line-height: 24px;
                font-size: 16px;
                color: #ffffffbf;
                margin: 12px 0;
                word-wrap: break-word;
              }

              .prologue {
                font-size: 20px;
                color: white;
              }
            }

            > .ai-charactors {
              .title {
                font-size: 1.3rem;
                text-align: center;
                font-weight: 700;
                font-style: italic;
                color: white;
                margin: 1rem 0;
              }

              .nav {
                display: block;

                .nav-tabs {
                  margin: 0 auto;
                  padding: 0 16px;
                  width: auto;
                  max-width: 100%;
                  height: auto;
                  min-height: 36px;
                  padding: 0;
                  display: flex;
                  flex-wrap: wrap;
                  justify-content: center;
                  gap: 10px;

                  > a {
                    height: 36px;
                    padding: 0 10px;
                    line-height: 36px;
                    border-radius: 4px;
                    background: #ffffff45;
                    font-size: 20px;
                    color: white;
                    margin-right: 0;
                    border: none;
                    white-space: nowrap;
                  }

                  .active {
                    background: #826efe;
                    color: white;
                  }

                  // 五个入口在窄屏下更紧凑，避免标签换行过多
                  @media (max-width: 768px) {
                    gap: 8px;

                    > a {
                      padding: 0 8px;
                      font-size: 16px;
                    }
                  }
                }
              }

              .tab-content {
                display: flex;
                flex-wrap: wrap;
                justify-content: center;

                // 官方画廊、我的图片、我的视频共用同一套网格样式
                #gallary-image,
                #my-image,
                #my-video {
                  width: 100%;

                  .unlock {
                    // 固定 min-width 会在手机窄屏下撑出容器，改为跟随容器宽度自适应
                    width: min(100%, 640px);
                    max-width: 100%;
                    min-width: 0;
                    height: 70px;
                    margin: 20px auto 0 auto;
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    padding: 0 14px;
                    box-sizing: border-box;
                    border-radius: 12px;
                    // 取色自原图 unlock-large.png：左粉 → 中暗 → 右紫，右侧是紫色按钮
                    background: linear-gradient(
                      90deg,
                      #fea5a5 0%,
                      #b4787f 18%,
                      #3a2a2e 42%,
                      #1a1526 62%,
                      #4a3f74 80%,
                      #9a86ff 100%
                    );
                    color: #fff;

                    .unlock-badge {
                      flex: 0 0 auto;
                      width: 38px;
                      height: 38px;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      border-radius: 10px;
                      background: #f74db0;
                      color: #fff;

                      svg {
                        width: 20px;
                        height: 20px;
                      }
                    }

                    .unlock-text {
                      flex: 1 1 auto;
                      min-width: 0;
                      font-size: 20px;
                      font-weight: 600;
                      line-height: 1.25;
                      overflow: hidden;
                      text-overflow: ellipsis;
                      white-space: nowrap;
                    }

                    .unlock-action {
                      flex: 0 0 auto;
                      padding: 9px 22px;
                      border-radius: 10px;
                      background: #8453ff;
                      font-size: 20px;
                      font-weight: 700;
                      line-height: 1.25;
                      white-space: nowrap;
                    }

                    // 手机窄屏：整体缩小，保证一行放得下不溢出
                    @media (max-width: 767px) {
                      height: 52px;
                      gap: 8px;
                      padding: 0 10px;

                      .unlock-badge {
                        width: 30px;
                        height: 30px;
                        border-radius: 8px;

                        svg {
                          width: 16px;
                          height: 16px;
                        }
                      }

                      .unlock-text {
                        font-size: 14px;
                      }

                      .unlock-action {
                        padding: 6px 12px;
                        border-radius: 8px;
                        font-size: 14px;
                      }
                    }
                  }

                  // 加载 / 失败 / 空数据提示
                  .my-media-state {
                    padding: 24px 0 0 0;
                    text-align: center;
                    font-size: 16px;
                    color: rgba(255, 255, 255, 0.65);

                    p {
                      margin: 0 0 12px 0;
                    }
                  }

                  .media-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    grid-gap: 20px;
                    padding: 20px 0 40px 0;

                    .add-image-card {
                      background: rgba(255, 255, 255, 0.06);
                      border: 2px dashed rgba(255, 255, 255, 0.25);
                      display: flex;
                      align-items: center;
                      justify-content: center;

                      .add-image-inner {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        gap: 8px;

                        .add-icon {
                          font-size: 56px;
                          font-weight: 300;
                          color: rgba(255, 255, 255, 0.6);
                          line-height: 1;
                        }

                        .add-text {
                          font-size: 18px;
                          color: rgba(255, 255, 255, 0.5);
                        }
                      }
                    }

                    .add-image-card:hover {
                      background: rgba(255, 255, 255, 0.1);
                      border-color: rgba(255, 255, 255, 0.4);
                    }

                    .item {
                      width: 100%; // 宽度跟父元素走
                      aspect-ratio: 3 / 4; // 宽:高 = 3:4
                      border-radius: 16px;
                      position: relative;
                      overflow: hidden;
                      background: rgba(255, 255, 255, 0.06);

                      > img,
                      > video {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        display: block;
                      }

                      // 悬停播放中：隐藏播放标识，直接看到视频画面
                      // （封面已交给 <video poster>，播放时浏览器自己用视频帧替代封面）
                      &.is-video-playing {
                        .video-play-badge {
                          opacity: 0;
                          pointer-events: none;
                        }
                      }

                      // 生成中：封面 + 蒙层 + 转圈 + 进度
                      &.pending-media .pending-media-mask {
                        position: absolute;
                        inset: 0;
                        z-index: 10;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        gap: 10px;
                        background: rgba(12, 8, 20, 0.6);
                        backdrop-filter: blur(2px);
                        -webkit-backdrop-filter: blur(2px);
                        color: #fff;
                      }

                      .pending-media-spinner {
                        width: 34px;
                        height: 34px;
                        border: 3px solid rgba(255, 255, 255, 0.25);
                        border-top-color: #ffcc66;
                        border-radius: 50%;
                        animation: pending-media-spin 0.8s linear infinite;
                      }

                      .pending-media-text {
                        font-size: 14px;
                        font-weight: 600;
                      }

                      // 删除生成的图片 / 视频：卡片右上角的小图标
                      .media-delete {
                        position: absolute;
                        top: 8px;
                        right: 8px;
                        z-index: 12;
                        width: 30px;
                        height: 30px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 0;
                        border: none;
                        border-radius: 50%;
                        background: rgba(12, 8, 20, 0.62);
                        backdrop-filter: blur(6px);
                        -webkit-backdrop-filter: blur(6px);
                        color: rgba(255, 255, 255, 0.88);
                        cursor: pointer;
                        transition: background-color 0.2s ease, color 0.2s ease, opacity 0.2s ease;

                        svg {
                          width: 16px;
                          height: 16px;
                        }

                        &:hover {
                          background: rgba(226, 74, 74, 0.92);
                          color: #fff;
                        }

                        &:disabled {
                          opacity: 0.55;
                          cursor: default;
                        }
                      }

                      // 我的视频：封面上的播放标识
                      .video-play-badge {
                        width: 48px;
                        height: 48px;
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 50%;
                        background: rgba(0, 0, 0, 0.5);
                        backdrop-filter: blur(11px);
                        color: white;
                        z-index: 10;
                        transition: opacity 0.2s ease;

                        svg {
                          width: 24px;
                          height: 24px;
                        }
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
                          width: 90px;
                          height: 54px;
                          font-size: 13px;
                          position: absolute;
                          top: 50%;
                          left: 50%;
                          transform: translate(-50%, -50%);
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

                #video-tab {
                  .video-container {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    grid-gap: 20px;
                    padding: 20px 0 40px 0;

                    .item {
                      width: 100%;
                      aspect-ratio: 3 / 4;
                      border-radius: 16px;
                      position: relative;
                      overflow: hidden;

                      video {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        background: #000;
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
                  .role-play {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    grid-auto-rows: 256px;
                    padding: 20px 0 50px 0;
                    gap: 50px;

                    @media (max-width: 768px) {
                        display: flex ;
                        flex-direction: column;
                        justify-content: center ;
                        align-items: center ;
                    }

                    .role-play-item {
                      width: 100%;
                      height: 200px;
                      margin: 15px 0;
                      position: relative;

                      @media (max-width:768px) {
                        width: 80%;
                      }
                      .role-play-item-box {
                        width: 100%;
                        height: 200px;

                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        background-color: #323344;
                        border-radius: 16px;

                        .item-box-left {
                          width: auto;
                          height: 100%;

                          background-color: #4c3f8c;
                          border-radius: 16px;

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
                          padding: 15px 15px 30px 20px;

                          .role-play-item-name {
                            color: #fff;
                            font-size: 16px;
                            font-weight: 500;

                            img {
                              max-width: 20px;
                              max-height: 20px;
                              margin-left: 5px;
                            }
                          }

                          .role-play-item-tags {
                            display: flex;
                            flex-wrap: wrap;
                            margin-top: 5px;

                            .item {
                              display: inline-block;
                              background-color: #6357b5;
                              border-radius: 8px;
                              margin: 0 5px 5px 0;
                              font-size: 12px;
                              padding: 2px 5px;
                            }
                          }

                          .role-play-item-intro {
                            display: -webkit-box;
                            -webkit-box-orient: vertical;
                            line-clamp: 3;
                            -webkit-line-clamp: 3;
                            overflow: hidden;
                            text-overflow: ellipsis;
                            // line-height: 1.5;
                            font-size: 12px;
                          }

                          .role-play-item-btn {
                            // position: absolute;
                            // left: 50%;
                            // bottom: 0;
                            // width: 120px;
                            // height: 40px;
                            width: 60%;
                            margin-top: 15px;
                            // margin-left: auto;
                            // margin-right: auto;
                            padding: 10px 10px;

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
                  }
                }

              }
            }
          }
        }
      }
    }
  }

  @keyframes role-skeleton-shimmer {
    100% {
      transform: translateX(100%);
    }
  }

  .home-hidden {
    height: 100vh;
    overflow: hidden;
  }

  .login {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 999;
    transform: all 0.5s;
  }

  // ---------- 创建入口弹窗：编辑此角色 / 创建新角色 / 取消 ----------
  .create-dialog-mask {
    position: fixed;
    inset: 0;
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: rgba(15, 6, 23, 0.72);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }

  .create-dialog {
    width: 320px;
    max-width: 100%;
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    background: #20182e;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
  }

  .create-dialog-options {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .create-dialog-btn {
    width: 100%;
    min-height: 52px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: none;
    border-radius: 14px;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.3;
    color: #fff;
    cursor: pointer;
    transition: background-color 0.2s ease, opacity 0.2s ease, transform 0.2s ease;

    &:active {
      transform: scale(0.98);
    }

    // 编辑此角色：次级按钮，半透明底
    &.is-edit {
      background: rgba(255, 255, 255, 0.1);
    }

    &.is-edit:hover {
      background: rgba(255, 255, 255, 0.18);
    }

    // 创建新角色：主操作，用主题紫和上面拉开层级
    &.is-create {
      background: linear-gradient(135deg, #826efe, #a48bff);
    }

    &.is-create:hover {
      opacity: 0.9;
    }
  }

  // 取消单独一行，加一条分隔线弱化处理
  .create-dialog-footer {
    padding-top: 14px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }

  /* 复制按钮旁的 100 钻石价格提示（与聊天页同一个样式口径） */
  .create-dialog-price {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 4px 10px;
    flex: none;
    border: 1px solid rgba(255, 255, 255, 0.55);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.04);
    color: #ffd995;
    font-size: 14px;
    font-weight: 600;
    line-height: 1;

    img {
      width: 16px;
      height: 16px;
      display: block;
      flex: none;
    }
  }

  .create-dialog-cancel {
    width: 100%;
    min-height: 46px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 14px;
    background: transparent;
    color: #bba9d8;
    font-size: 15px;
    cursor: pointer;
    transition: color 0.2s ease, background-color 0.2s ease;

    &:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.06);
    }
  }

  @media (max-width: 767px) {
    .create-dialog {
      width: 100%;
      padding: 16px;
      border-radius: 18px;
    }

    .create-dialog-btn {
      min-height: 48px;
      font-size: 15px;
    }

    .create-dialog-cancel {
      min-height: 42px;
      font-size: 14px;
    }
  }

  // 弹窗淡入淡出
  .create-dialog-fade-enter-active,
  .create-dialog-fade-leave-active {
    transition: opacity 0.2s ease;
  }

  .create-dialog-fade-enter-from,
  .create-dialog-fade-leave-to {
    opacity: 0;
  }

  // 生成中卡片的转圈
  @keyframes pending-media-spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>

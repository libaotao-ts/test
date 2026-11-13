<template>
  <div class="chat-right-sidebar-wrapper" :class="{ 'is-switching': switching }">
    <!-- Right sidebar -->
    <div class="sidebar-body">
    <div class="mt-0 right_sidebar_logo">
      <!-- 顶部大图 -->
      <figure class="avatar avatar-xl">
        <img :src="displayCharacter.cover || displayCharacter.avatar" :alt="t('chat.imageAlt')" @error="handleMediaError" />
      </figure>

      <!-- 具体信息 -->
      <div class="chat-member-details">
        <!-- 角色信息 -->
        <div class="member-details">
          <ul>
            <li class="info-name">
              <div class="left">
                {{ displayCharacter.name || displayCharacter.theme }}
                <img :src="genderImg(displayCharacter.gender)" alt="" />
              </div>
              <div class="pointer" @click="gotoRole">{{ $t('chat.profile') }} ></div>
            </li>
            <li class="intro text-ellipsis">
              <span>{{ $t('chat.intro') }}</span>
              {{ displayCharacter.bio }}
            </li>
            <li class="tags">
              <div class="item" v-for="(item, index) in (displayCharacter.personality || [])" :key="index">
                {{ item }}
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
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
    <button
      type="button"
      class="character-sidebar-action character-report-btn"
      :aria-label="$t('chat.report.button')"
      @click="openReportDialog"
    >
      <svg
        t="1792397242643"
        class="character-sidebar-action-icon"
        viewBox="0 0 1024 1024"
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        p-id="6744"
        width="20"
        height="20"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M512 0C229.235 0 0 229.23 0 512s229.235 512 512 512c282.77 0 512-229.23 512-512S794.77 0 512 0z m0 972.8C257.505 972.8 51.2 766.495 51.2 512S257.505 51.2 512 51.2 972.8 257.505 972.8 512 766.495 972.8 512 972.8z m24.35-316.897c0 10.485-11.19 18.982-24.997 18.982-13.806 0-25-8.497-25-18.982V200.349c0-10.483 11.194-18.982 25-18.982 13.807 0 24.997 8.499 24.997 18.982v455.554z m0 106.483c0 10.484-11.19 18.981-25 18.981-13.809 0-25-8.497-25-18.981 0-10.483 11.191-18.981 25-18.981 13.809-0.001 25 8.497 25 18.981z" fill="currentColor" p-id="6745"></path>
      </svg>
      <span>{{ $t('chat.report.button') }}</span>
    </button>
    <button
      type="button"
      class="character-sidebar-action character-share-btn"
      :aria-label="$t('role.shareCharacter')"
      @click="shareCharacter"
    >
      <svg
        t="1792396568603"
        class="character-sidebar-action-icon"
        viewBox="0 0 1233 1024"
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        p-id="5744"
        width="20"
        height="20"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M106.73 963.912a21.561 21.561 0 0 1-7.037-0.795 49.478 49.478 0 0 1-42.101-54.584C81.763 681.57 162.108 513.958 295.449 409.214A624.886 624.886 0 0 1 656.49 283.647l29.619-1.532V120.688c0-63.947 58.5-77.962 89.65-46.812l364.162 370.404a90.218 90.218 0 0 1-2.326 141.852l-354.8 361.041a55.152 55.152 0 0 1-96.46-38.186V736.21h-36.654c-133.34 0-375.85 26.498-502.95 205.118a43.974 43.974 0 0 1-39.718 22.696z" fill="currentColor" p-id="5745"></path>
      </svg>
      <span>{{ $t('role.shareCharacter') }}</span>
    </button>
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
  </div>
  <!-- 栏目 -->
  <div class="right-sidebar-head share-media">
    <div class="about-media-tabs" style="border: none">
      <!-- 选择标签 -->
      <nav class="functional-tabs">
        <div class="nav nav-tabs" id="nav-tab">
           <a
            class="nav-item nav-link"
            :class="{ active: activeTab === 'persona' }"
            @click.prevent="selectTab('persona')"
            id="nav-profile-tab3"
            href="#your-persona"
          >
            {{ $t('chat.chatPersona') }}
          </a>

          <a
            class="nav-item nav-link"
            :class="{ active: activeTab === 'official' }"
            @click.prevent="selectTab('official')"
            id="nav-official-tab"
            href="#official-tab"
          >
            {{ $t('chat.official') }}
          </a>

          <a
            class="nav-item nav-link"
            :class="{ active: activeTab === 'gallary' }"
            @click.prevent="selectTab('gallary')"
            id="nav-home-tab"
            href="#gallary-image"
            ref="rightNav1"
          >
            {{ $t('chat.gallery') }}
          </a>
          <a
            class="nav-item nav-link"
            :class="{ active: activeTab === 'video' }"
            @click.prevent="selectTab('video')"
            id="nav-video-tab"
            href="#video-tab"
          >
            {{ $t('chat.video') }}
          </a>
          <!-- <a
            class="nav-item nav-link"
            :class="{ active: activeTab === 'role' }"
            @click.prevent="activeTab = 'role'"
            id="nav-profile-tab2"
            href="#role-play"
            v-if="displayCharacter.role_play"
          >
            {{ $t('chat.rolePlay') }}
          </a> -->

        </div>
      </nav>
      <!-- 标签内容 -->
      <div class="tab-content pt-0" id="nav-tabContent">
        <!-- 官方 -->
        <div
          class="tab-pane fade show"
          :class="{ active: activeTab === 'official' }"
          id="official-tab"
        >
          <div class="gallary-image">
            <!-- 一键解锁横幅：原来用 unlock.png（英文文案烧在图里），改成文案 + 样式，跟着语言切换 -->
            <div
              class="unlock pointer"
              @click="clickUnlockAll"
              v-if="isUnlockAllBtn"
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
                @click="clickPhoto(i, true, index)"
                class="item pointer"
                v-for="(i, index) in officialPhotos"
                :key="i.sku"
              >
                <div class="mask" v-if="!i.large">
                  <UnlockBadge class="unlock-badge-box" />
                </div>
                <!-- .noreload：错误交给 handleMediaError 走接口换新签名地址，
                     不让 v-lazyload 内部的整页刷新把刚拿到的新地址丢掉 -->
                <img v-lazyload.noreload="i.large" alt="" v-if="i.large" @error="handleMediaError" />
                <img v-lazyload.noreload="i.blur" alt="" v-else @error="handleMediaError" />
                <!-- 下载按钮（官方只能下载） -->
                <!-- <div class="download-btn pointer" style="right:10px" @click.stop="downloadMedia(i.large || i.blur)">↓</div> -->
                <!-- Make it Move button - only on unlocked photos -->
                <div v-if="i.large" class="make-it-move pointer" @click.stop="makeItMove(i)">
                  <img src="@/assets/pic/move_img.png" alt="">
                  <span>{{ $t('chat.makeItMove') }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 相簿（聊天生成的图片） -->
        <div
          class="tab-pane fade show"
          :class="{ active: activeTab === 'gallary' }"
          id="gallary-image"
        >
          <div class="gallary-image">
            <div class="gallary-container">
              <div
                @click="clickGalleryImage(i, index)"
                class="item pointer"
                v-for="(i, index) in galleryImages"
                :key="i.task_id || ('gallery-' + index)"
              >
                <!-- 下载 / 删除按钮 -->
                <!-- <div class="download-btn pointer" @click.stop="downloadMedia(i.large)">↓</div> -->
                <div class="delete-btn pointer" @click.stop="deletePhoto(i)">×</div>
                <!-- .noreload：同「官方图片」区，错误统一交给 handleMediaError 处理 -->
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
            </div>
            <!-- 加载中不显示「没有图片」，避免把 loading 误报成空 -->
            <div class="video-empty" v-if="!galleryImages.length && !isMediaLoading">
              {{ $t('chat.noImage') }}
            </div>
          </div>
        </div>

        <!-- 影片（聊天生成的视频） -->
        <div class="tab-pane fade show" :class="{ active: activeTab === 'video' }" id="video-tab">
          <div class="video-container">
            <div
              class="item"
              v-for="(v, index) in galleryVideos"
              :key="v.task_id || ('video-' + index)"
            >
              <!-- 下载 / 删除视频 -->
              <!-- <div class="download-btn pointer" @click.stop="downloadMedia(v.video)">↓</div> -->
              <div class="delete-btn pointer" @click.stop="deleteGenerated(v)">×</div>
              <video :src="v.video" controls></video>
            </div>
            <!-- 加载中不显示「没有视频」，同上 -->
            <div class="video-empty" v-if="!galleryVideos.length && !isMediaLoading">
              {{ $t('chat.noVideo') }}
            </div>
          </div>
        </div>

        <!-- roleplay  -->
        <div class="tab-pane fade" :class="{ active: activeTab === 'role' }" id="role-play">
          <div class="role-play-item" v-for="i in (displayCharacter.role_play || [])" :key="i.uuid || i.name">
            <div class="role-play-item-box">
              <!-- 左侧图片 -->
              <div class="item-box-left">
                <div class="left-img-box"><img v-lazyload="i.cover" alt="" /></div>
              </div>
              <!-- 右侧内容 -->
              <div class="item-box-right">
                <!-- 角色名 -->
                <div class="role-play-item-name">
                  {{ i.name || i.theme }}
                  <img :src="genderImg(i.gender)" alt="" />
                </div>
                <!-- 角色标签 -->
                <div class="role-play-item-tags">
                  <div class="item" v-for="(item, index) in i.personality" :key="index">
                    {{ item }}
                  </div>
                </div>
                <!-- 角色介绍 -->
                <div class="role-play-item-intro">
                  {{ i.bio }}
                </div>
                <!-- 按钮 -->
                <div class="role-play-item-btn pointer" @click="enterCharacterChatPage(i, chatArr)">
                  {{ $t('chat.startChat') }}
                </div>
              </div>
            </div>

          </div>
        </div>
        <div class="tab-pane fade show" :class="{ active: activeTab === 'persona' }" id="your-persona">
          <!-- 加载中：什么都不显示或显示骨架屏/loading -->
            <div v-if="!isPersonaLoaded" class="persona-loading">
              <el-icon class="generating-spin"><Loading /></el-icon>
              <span>{{ $t('common.loading') }}</span>
            </div>

          <!-- 没有人设：创建人设 -->
          <div v-else-if="!hasPersona" class="persona-empty">
            <div class="empty-icon">✦</div>
            <div class="empty-text">{{ $t('persona.noPersona') }}</div>
            <div class="create-persona-btn pointer" @click="goCreatePersona">
              {{ $t('persona.goCreate') }}
            </div>
          </div>

          <!-- 有人设：显示当前使用的人设 + 其他人设 -->
          <div v-else-if="currentPersona" class="persona-current">
            <div class="persona-avatar">
              <img :src="currentPersona.avatar || currentPersona.cover" alt="" />
            </div>
            <div class="persona-name">{{ currentPersona.name }}</div>
            <div class="persona-bio" v-if="currentPersona.bio">{{ currentPersona.bio }}</div>
            <div
              class="persona-tags"
              v-if="Array.isArray(currentPersona.personality) && currentPersona.personality.length"
            >
              <div class="tag" v-for="(tag, idx) in currentPersona.personality" :key="idx">{{ tag }}</div>
            </div>
            <div class="edit-persona-btn pointer" @click="goEditPersona">{{ $t('persona.edit') }}</div>
            <div class="edit-persona-btn pointer" :title="$t('persona.goCreate')" @click="goCreatePersona">{{ $t('persona.goCreate') }}</div>
            <!-- 其他人设（点击切换） -->
            <div class="persona-others" v-if="otherPersonas.length">
              <div class="others-title">{{ $t('persona.switchTitle') }}</div>
              <div class="others-list">
                <div
                  class="other-item pointer"
                  v-for="p in visibleOtherPersonas"
                  :key="p.uuid"
                  @click="switchPersona(p)"
                  :title="p.name"
                >
                  <img :src="p.avatar || p.cover" alt="" />
                </div>
              </div>
              <div
                class="others-toggle pointer"
                v-if="otherPersonas.length > 6"
                @click="showAllPersonas = !showAllPersonas"
              >
                {{ showAllPersonas ? $t('persona.showLess') : $t('persona.showMore') }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Right sidebar -->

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

  <!-- message-box -->
  <UnlockPhoto />
  </div>
</template>

<script setup>
import { enterCharacterChatPage } from '@/shared/char.ts'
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
import { bindDefaultPersonaToConversation, cacheDefaultPersonaId, readPersonaMap, writePersonaByConversation } from '@/utils/chatPersona'
import { myClickHandler } from '@/views/frontend/pages/group/myFunctions.js'
import { getPreferredLanguage, resolveSupportedLanguage } from '@/i18n'
import { getStorePath } from '@/utils/storeEntry'
import { CONVERSATION_MESSAGE_TYPE } from '@/config/constant.ts'
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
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
// 展示的其他人设（超过 6 个时收起）
const visibleOtherPersonas = computed(() => {
  const others = otherPersonas.value
  if (showAllPersonas.value || others.length <= 6) return others
  return others.slice(0, 6)
})

const fetchPersonaList = async() => {
  if (!user.value?.user_id) return
  isPersonaLoaded.value = false
  try {
    const res = await getCharacterCollection({ userId: user.value.user_id, type: 3, page: 1 })
    personaList.value = res?.data || []
    // 缓存默认人设 id：建会话的入口（探索页/角色主页/创作页/侧栏）拿不到人设列表，
    // 新建会话时要靠它把「当时的默认人设」显式绑定给新会话
    cacheDefaultPersonaId(personaList.value.find((p) => p.is_default)?.uuid || '')
    // 加载列表后，按当前会话恢复该会话使用的人设
    restorePersonaByConversation()
  } catch (error) {
    console.error('获取人设列表失败:', error)

    // 1. 兜底空数组，防止模板报错
    personaList.value = []

    // 2. 用户提示
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      ElMessage.error('网络连接异常，请检查网络后重试')
    } else if (error.response) {
      // 有响应但状态码异常
      ElMessage.error(error.response.data?.message || '获取人设列表失败')
    } else {
      ElMessage.error('获取人设列表失败，请稍后重试')
    }

  } finally {
    isPersonaLoaded.value = true
  }
}

// 去创建人设
const goCreatePersona = () => {
  // returnTo：创建页的返回按钮回到聊天页，而不是被历史兜底逻辑带到别处
  router.push({ path: '/create-center', query: { action: 'persona', returnTo: route.fullPath } })
}

// 编辑当前人设
const goEditPersona = () => {
  if (!currentPersona.value) return
  store.curClone = currentPersona.value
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
      // 切换后立即更新当前人设（详细展示），并按会话持久化
      currentPersonaId.value = persona.uuid
      writePersonaByConversation(conversationId, persona.uuid)
      // 在聊天对话中插入系统提示
      store.addMessage({
        content: notice,
        ts: new Date().getTime(),
        notice: true
      }, conversationId)
      ElMessage.success(notice)
      await fetchPersonaList()
    }
  } catch (error) {
    console.error('切换人设失败:', error)
  }
}

const emit = defineEmits(['lockFn', 'PhotoClick', 'startPolling', 'auto-gem-change'])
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
    applyAutoGemToAll.value = Boolean(store.autoGenGlobalEnabled)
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

onMounted(() => {
  fetchPersonaList()
  fetchCharacterMedia()
  if (!displayCharacter.value.uuid) {
    handleClick()
  }
  // 默认显示聊天人设；用户本次手动点过其它 tab 时恢复那个选择。
  activeTab.value = getChatSidebarTab()
})

onActivated(async() => {
  fetchPersonaList()
  await fetchCharacterMedia()
  // 只在右侧栏重新激活后同步 tab 状态；首次挂载由 onMounted 初始化。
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

const gotoRole = () => {
  const characterId = String(displayCharacter.value?.uuid || '').trim()
  if (!characterId) return
  // 手机端右侧栏是整屏浮层：进角色页前先收起，返回聊天时才能直接看到聊天内容，
  // 不会停在「看起来还像角色资料」的侧栏上。
  if (isMobel.value) setStore.showChatRight = false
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
    transition: background-color 0.2s ease;
  }

  .character-sidebar-action:hover {
    background: rgba(255, 255, 255, 0.12);
  }

  .character-sidebar-action-icon {
    flex: 0 0 auto;
  }

  .report-dialog-mask {
    position: fixed;
    inset: 0;
    z-index: 2000;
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

  .report-tag:hover {
    background: #373742;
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
    z-index: 1000;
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

        .nav-item:hover {
          border-radius: 10px;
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
        padding-bottom: 60px;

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

                &:hover {
                  border-color: #826efe;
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
</style>

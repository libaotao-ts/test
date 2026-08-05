<template>
  <section class="ai-creation-history" data-testid="ai-creation-history">
    <header class="history-header">
      <h1>{{ t('aiCreation.history') }}</h1>
    </header>

    <!-- 首屏明确区分加载、失败和空数据；已有卡片时保留内容并在底部处理分页状态。 -->
    <!-- 首次加载状态 -->
    <p v-if="pageState === 'loading' && !visibleItems.length" class="history-message" role="status">
      {{ t('common.loading') }}
    </p>

    <!-- 首次请求失败状态 -->
    <div v-else-if="pageState === 'error' && !visibleItems.length" class="history-message" role="alert">
      <p>{{ t('common.unexpectedErrorTryLater') }}</p>
      <button type="button" @click="loadFirstPage">{{ t('aiCreation.retry') }}</button>
    </div>

    <!-- 服务端和当前用户本地任务都没有记录时的空状态 -->
    <p v-else-if="pageState === 'empty' && !visibleItems.length" class="history-message">
      {{ t('aiCreation.emptyHistory') }}
    </p>

    <template v-else>
      <!-- 卡片点击只改变选中态，右上角按钮才进入媒体预览。 -->
      <div class="history-grid" aria-live="polite">
        <article
          v-for="card in visibleItems"
          :key="card.clientId"
          class="history-card"
          :class="{ selected: selectedCardId === card.clientId }"
        >
          <div class="history-media">
            <!-- 媒体缩略图：视频无 poster 时会在 metadata 就绪后尝试定位首帧。 -->
            <template v-if="!mediaErrors[card.clientId]">
              <button
                class="history-select-button"
                type="button"
                :aria-pressed="selectedCardId === card.clientId"
                :aria-label="t(
                  card.mediaType === MEDIA_TYPE.VIDEO
                    ? 'aiCreation.generatedVideo'
                    : 'aiCreation.generatedImage'
                )"
                @click="selectCard(card)"
              >
                <img
                  v-if="card.mediaType === MEDIA_TYPE.IMAGE && card.resultUrl"
                  :key="mediaReloadKeys[card.clientId] || 0"
                  :src="card.resultUrl"
                  :alt="t('aiCreation.generatedImage')"
                  @error="markMediaError(card)"
                />
                <video
                  v-else-if="card.mediaType === MEDIA_TYPE.VIDEO && card.resultUrl"
                  :key="mediaReloadKeys[card.clientId] || 0"
                  :src="card.resultUrl"
                  :poster="card.posterUrl"
                  :aria-label="t('aiCreation.generatedVideo')"
                  muted
                  playsinline
                  preload="metadata"
                  @loadedmetadata="showVideoCoverFrame($event, card)"
                  @error="markMediaError(card)"
                ></video>
                <span v-else class="media-unavailable">{{ t('aiCreation.noPreview') }}</span>
              </button>
            </template>
            <!-- 单张媒体加载失败不影响其余历史卡片。 -->
            <div v-else class="media-error" role="alert">
              <p>{{ t('aiCreation.mediaLoadError') }}</p>
              <button type="button" @click="reloadCardMedia(card)">
                {{ t('aiCreation.reloadMedia') }}
              </button>
            </div>
            <!-- 预览按钮与卡片选中事件分离。 -->
            <MediaPreviewButton
              v-if="card.resultUrl"
              @preview="openPreview(card)"
            />
          </div>
        </article>
      </div>

      <!-- 首屏重试和加载更多重试使用独立状态，避免分页失败清空已展示历史。 -->
      <div v-if="pageState === 'error'" class="history-pagination">
        <p class="load-more-error" role="alert">{{ t('common.unexpectedErrorTryLater') }}</p>
        <button class="load-more-button" type="button" @click="loadFirstPage">
          {{ t('aiCreation.retry') }}
        </button>
      </div>
      <div v-else-if="pageState !== 'loading'" class="history-pagination">
        <p v-if="loadMoreError" class="load-more-error" role="alert">
          {{ t('common.unexpectedErrorTryLater') }}
        </p>
        <button
          v-if="hasMore"
          class="load-more-button"
          data-testid="history-load-more"
          type="button"
          :disabled="isLoadingMore"
          @click="loadMore"
        >
          {{ isLoadingMore ? t('common.loading') : t(loadMoreError ? 'aiCreation.retry' : 'aiCreation.loadMore') }}
        </button>
        <p v-else class="no-more">{{ t('aiCreation.noMore') }}</p>
      </div>
    </template>

    <!-- 全屏预览负责媒体播放和提示词复用，History 只负责选中预览对象与目标路由。 -->
    <GenerationPreview
      :task="previewTask"
      :open="Boolean(previewTask)"
      @close="previewTask = null"
      @reload-media="reloadCardMedia"
      @use-prompt="reusePreviewPrompt"
    />
  </section>
</template>

<script setup>
import { useAiCreationStore } from '@/store/aiCreation'
import { useMainStore } from '@/store/main'
import { getAiCreationHistory } from '@/utils/api'
import { storeToRefs } from 'pinia'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import {
  getCreateCenterFlowQuery,
  MEDIA_TYPE,
  mergeLocalAndRemoteHistoryCards,
  normalizeCompletedTaskHistoryCard
} from '@/utils/aiCreation/aiCreationModels'
import { createAiCreationHistoryController } from '@/utils/aiCreation/aiCreationHistoryController'
import GenerationPreview from './components/GenerationPreview.vue'
import MediaPreviewButton from './components/MediaPreviewButton.vue'

/**
 * AI Creation 历史记录页。
 *
 * 组件职责：
 * - 分页读取服务端历史，并合并服务端尚未落库的当前用户本地完成任务。
 * - 展示图片/视频封面、媒体加载失败与重试状态。
 * - 保持“卡片点击仅选中、预览按钮打开全屏”的统一交互。
 * - 将历史提示词排队写入对应 Image 或 Video 工作区。
 *
 * 边界：分页竞态和取消由 historyController 处理；媒体播放生命周期交给 GenerationPreview。
 */
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const aiStore = useAiCreationStore()
const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)
const pageState = ref('loading')
const items = ref([])
const currentPage = ref(1)
const hasMore = ref(true)
const isLoadingMore = ref(false)
const loadMoreError = ref(false)
const selectedCardId = ref('')
const previewTask = ref(null)
const mediaErrors = ref({})
const mediaReloadKeys = ref({})
const activeUserId = computed(() => String(user.value?.user_id || 'guest'))

// ---------- 本地任务与服务端历史合并 ----------
const visibleItems = computed(() => {
  // 服务端历史可能晚于任务完成写入；完整任务 ID 优先，缺少 ID 时才按精确 URL 去重。
  // 仅合并当前用户的本地任务，用户切换期间不展示旧 Store 作用域内容。
  const completedItems = aiStore.activeUserId === activeUserId.value
    ? [...aiStore.tasks]
      .sort((left, right) => (right.completedAt || 0) - (left.completedAt || 0))
      .map(normalizeCompletedTaskHistoryCard)
      .filter(Boolean)
    : []
  return mergeLocalAndRemoteHistoryCards(completedItems, items.value)
})

const applyHistoryState = state => {
  items.value = state.items
  currentPage.value = state.currentPage
  hasMore.value = state.hasMore
  pageState.value = state.pageState
  isLoadingMore.value = state.isLoadingMore
  loadMoreError.value = state.loadMoreError
}

// Controller 统一拥有分页请求序号和取消状态，组件只把快照同步到响应式数据。
const historyController = createAiCreationHistoryController({
  requestHistory: getAiCreationHistory,
  onStateChange: applyHistoryState
})

const loadFirstPage = () => historyController.loadFirstPage(user.value?.user_id || '')
const loadMore = () => historyController.loadMore()

// ---------- 媒体封面、选中与预览 ----------
const markMediaError = card => {
  mediaErrors.value = { ...mediaErrors.value, [card.clientId]: true }
}

/**
 * 浏览器没有提供 poster 时轻微 seek 到视频起点，让历史卡片尽量显示真实首帧而非黑底。
 */
const showVideoCoverFrame = (event, card) => {
  const video = event.currentTarget
  if (!video || card.posterUrl || video.currentTime !== 0) return
  try {
    // 无图片 poster 时主动请求靠近起点的真实帧，避免 metadata-only 视频一直显示黑底。
    video.currentTime = Number.isFinite(video.duration)
      ? Math.min(0.01, video.duration)
      : 0.01
  } catch {
    // 不支持 seek 的视频仍可通过右上角按钮进入完整预览。
  }
}

// 递增 key 强制仅重建失败卡片的媒体元素，不刷新整个历史列表。
const reloadCardMedia = card => {
  if (!card?.clientId) return
  mediaErrors.value = { ...mediaErrors.value, [card.clientId]: false }
  mediaReloadKeys.value = {
    ...mediaReloadKeys.value,
    [card.clientId]: (mediaReloadKeys.value[card.clientId] || 0) + 1
  }
}

// 卡片点击只记录选中项，不进入全屏，也不会启动视频播放。
const selectCard = card => {
  selectedCardId.value = card.clientId
}

// 右上角预览按钮才设置全屏任务。
const openPreview = card => {
  previewTask.value = card
}

/**
 * 复用提示词时先写入 Store 队列，再进入对应工作区；目标页挂载后消费，避免路由切换丢值。
 */
const reusePreviewPrompt = async prompt => {
  const task = previewTask.value
  if (!task) return
  aiStore.queuePromptReuse(task.mediaType, prompt)
  previewTask.value = null
  await router.push({
    name: task.mediaType === MEDIA_TYPE.VIDEO
      ? 'ai-creation-video'
      : 'ai-creation-image',
    params: { lang: route.params.lang },
    query: getCreateCenterFlowQuery(route.query)
  })
}

// ---------- 用户作用域与销毁清理 ----------
watch(
  () => user.value?.user_id || '',
  (userId, previousUserId) => {
    if (previousUserId !== undefined && String(userId || '') !== String(previousUserId || '')) {
      // 用户切换时同步清理选中、预览和媒体错误状态，避免卡片身份跨账号复用。
      selectedCardId.value = ''
      previewTask.value = null
      mediaErrors.value = {}
      mediaReloadKeys.value = {}
    }
    loadFirstPage()
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  historyController.cancelPending()
})
</script>

<style lang="scss" scoped>
.ai-creation-history {
  min-height: calc(100dvh - 143px);
  padding: 28px 32px 40px;
  color: #ffffff;
}

.history-header h1 {
  margin: 0 0 24px;
  font-size: 24px;
}

.history-message {
  min-height: 240px;
  display: grid;
  place-content: center;
  gap: 14px;
  margin: 0;
  color: #a7a7b0;
  text-align: center;

  p {
    margin: 0;
  }
}

.history-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 18px;
}

.history-card {
  overflow: hidden;
  border: 1px solid #34343d;
  border-radius: 14px;
  background: #111116;

  &.selected {
    border-color: #f4c680;
    box-shadow: 0 0 0 1px #f4c680;
  }
}

.history-media {
  position: relative;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: #1a1a21;

  img,
  video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.history-select-button {
  width: 100%;
  height: 100%;
  display: block;
  border: 0;
  padding: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: -2px;
  }
}

.media-unavailable, .media-error {
  padding: 20px;
  color: #a7a7b0;
  text-align: center;

  p {
    margin: 0 0 12px;
  }
}

.load-more-button,
.history-message button,
.media-error button {
  min-height: 44px;
  border: 1px solid #f4c680;
  border-radius: 9px;
  background: transparent;
  color: #f4c680;
  font: inherit;
  font-weight: 600;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid #ffffff;
    outline-offset: 2px;
  }

  &:disabled {
    border-color: #52525d;
    color: #777783;
    cursor: not-allowed;
  }
}

.history-message button,
.media-error button {
  padding-inline: 16px;
}

.history-pagination {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding-top: 28px;
}

.load-more-button {
  min-width: 132px;
  padding-inline: 18px;
}

.load-more-error,
.no-more {
  margin: 0;
  color: #a7a7b0;
  font-size: 14px;
}

.load-more-error {
  color: #f0b4b4;
}

@media (max-width: 767px) {
  .ai-creation-history {
    min-height: calc(100dvh - 173px);
    padding: 20px 14px 32px;
  }

  .history-header h1 {
    margin-bottom: 18px;
    font-size: 21px;
  }

  .history-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}
</style>

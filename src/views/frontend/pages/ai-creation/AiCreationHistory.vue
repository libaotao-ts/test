<template>
  <section class="ai-creation-history" data-testid="ai-creation-history">
    <header class="history-header">
      <h1>{{ t('aiCreation.history') }}</h1>
      <span
        v-if="pageState === 'loading' && displayItems.length"
        class="history-refreshing"
        role="status"
      >
        {{ t('common.loading') }}
      </span>
    </header>

    <!-- 首屏明确区分加载、失败和空数据；已有卡片时保留内容并在后台刷新。 -->
    <!-- 远端列表取完（定序）之前不铺网格：分页中间态的顺序不是最终顺序，上屏后再改就会跳变。 -->
    <!-- 定序前使用与真实卡片同尺寸的 Skeleton，避免文字占位切换为网格时发生跳变。 -->
    <div
      v-if="pageState === 'loading' && !displayItems.length"
      class="history-grid history-skeleton-grid"
      role="status"
      :aria-label="t('common.loading')"
      aria-busy="true"
    >
      <article v-for="index in 4" :key="index" class="history-card history-skeleton-card">
        <div class="history-skeleton-media" aria-hidden="true"></div>
      </article>
    </div>

    <!-- 首次请求失败状态 -->
    <div v-else-if="pageState === 'error' && !visibleItems.length" class="history-message" role="alert">
      <p>{{ t('common.unexpectedErrorTryLater') }}</p>
      <button type="button" @click="loadAllHistory">{{ t('aiCreation.retry') }}</button>
    </div>

    <!-- 服务端和当前用户本地任务都没有记录时的空状态 -->
    <p v-else-if="pageState === 'empty' && !visibleItems.length" class="history-message">
      {{ t('aiCreation.emptyHistory') }}
    </p>

    <template v-else>
      <!-- 卡片点击只改变选中态，右上角按钮才进入媒体预览。 -->
      <div class="history-grid" aria-live="polite">
        <article
          v-for="card in displayItems"
          :key="card.clientId"
          class="history-card"
          :class="{ selected: selectedCardId === card.clientId }"
        >
          <div class="history-media">
            <!-- 媒体缩略图：视频无 poster 时会在 metadata 就绪后尝试定位首帧。 -->
            <template v-if="!hasMediaError(card)">
              <button
                class="history-select-button"
                :class="{ 'is-media-loading': card.resultUrl && !isMediaReady(card) }"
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
                  :key="'img-' + getMediaIdentity(card)"
                  :src="card.resultUrl"
                  :data-media-identity="getMediaIdentity(card)"
                  :alt="t('aiCreation.generatedImage')"
                  :class="{ 'is-loaded': isMediaReady(card) }"
                  @load="markMediaReady($event, card)"
                  @error="markMediaError($event, card)"
                />
                <video
                  v-else-if="card.mediaType === MEDIA_TYPE.VIDEO && card.resultUrl"
                  :key="'video-' + getMediaIdentity(card)"
                  :ref="element => setHistoryVideoRef(element, card.clientId)"
                  :src="card.resultUrl"
                  :data-media-identity="getMediaIdentity(card)"
                  :poster="card.posterUrl"
                  :aria-label="t('aiCreation.generatedVideo')"
                  :class="{ 'is-loaded': isMediaReady(card) }"
                  :muted="playingCardId !== card.clientId"
                  playsinline
                  preload="metadata"
                  @loadedmetadata="prepareVideoCover($event, card)"
                  @loadeddata="markMediaReady($event, card)"
                  @play="handleInlineVideoPlay($event, card.clientId)"
                  @pause="handleInlineVideoPause($event, card.clientId)"
                  @ended="handleInlineVideoPause($event, card.clientId)"
                  @error="markMediaError($event, card)"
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
            <!-- 历史视频在小卡片内独立播放；按钮不会触发卡片选择或全屏预览。 -->
            <button
              v-if="card.mediaType === MEDIA_TYPE.VIDEO && card.resultUrl && !hasMediaError(card)"
              class="history-play-button"
              type="button"
              :aria-label="t(
                playingCardId === card.clientId
                  ? 'aiCreation.pauseVideo'
                  : 'aiCreation.playVideo'
              )"
              :aria-pressed="playingCardId === card.clientId"
              @click.stop="toggleCardPlayback(card)"
            >
              <svg
                v-if="playingCardId !== card.clientId"
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M8 5v14l11-7z"></path>
              </svg>
              <svg
                v-else
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M7 5h4v14H7zM13 5h4v14h-4z"></path>
              </svg>
            </button>
            <!-- 预览按钮与卡片选中事件分离。 -->
            <MediaPreviewButton
              v-if="card.resultUrl"
              @preview="openPreview(card)"
            />
          </div>
        </article>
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
import {
  createAiCreationHistoryController,
  createHistoryMediaIdentity,
  isCurrentHistoryMediaIdentity
} from '@/utils/aiCreation/aiCreationHistoryController'
import { filterDeletedGeneratedMedia } from '@/utils/aiCreation/generatedMediaSync'
import GenerationPreview from './components/GenerationPreview.vue'
import MediaPreviewButton from './components/MediaPreviewButton.vue'

/**
 * AI Creation 历史记录页。
 *
 * 组件职责：
 * - 分页读取服务端历史，并合并服务端尚未落库的当前用户本地完成任务。
 * - 展示图片/视频封面、视频卡片内播放、媒体加载失败与重试状态。
 * - 保持“卡片点击仅选中、播放按钮仅控制当前视频、预览按钮打开全屏”的分流交互。
 * - 将历史提示词排队写入对应 Image 或 Video 工作区。
 * - 只在远端列表取完后把定序结果铺到网格，分页中间态不上屏（否则顺序会跳变两次）。
 *
 * 边界：分页竞态和取消由 historyController 处理；全屏播放生命周期交给 GenerationPreview。
 */
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const aiStore = useAiCreationStore()
const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)
const initialUserId = String(user.value?.user_id || '')
const initialStoreUserId = String(user.value?.user_id || 'guest')
const cachedFirstPage = aiStore.historyFirstPageCache
const hasCachedFirstPage = aiStore.activeUserId === initialStoreUserId &&
  Boolean(cachedFirstPage?.loaded)
const cachedFirstPageItems = hasCachedFirstPage && Array.isArray(cachedFirstPage.items)
  ? cachedFirstPage.items.map(item => ({ ...item }))
  : []
/**
 * 网格只渲染「已定序」的远端列表。
 *
 * 合并顺序依赖「本地独有卡片落在远端列表的哪个位置」，而远端只按时间倒序返回、不带时间戳：
 * 远端只剩第一页时，本地独有卡片（尤其是较旧、要等后面几页才返回的那些）只能先被摆到
 * 末尾或最前，后续分页返回后再挪到真实位置 —— 这就是「进入历史记录时图片顺序变化两次」的来源。
 * 所以分页中间态不上屏：先取完得到定序结果，再一次性铺满网格。
 */
const hasSettledHistoryCache = hasCachedFirstPage && !cachedFirstPage.hasMore
const settledItems = ref(hasSettledHistoryCache ? cachedFirstPageItems : [])
const isDisplaySettled = ref(hasSettledHistoryCache)
const pageState = ref(hasSettledHistoryCache
  ? (cachedFirstPageItems.length ? 'success' : 'empty')
  : 'loading')
const items = ref(cachedFirstPageItems)
const currentPage = ref(1)
const hasMore = ref(hasCachedFirstPage ? Boolean(cachedFirstPage.hasMore) : true)
const isLoadingMore = ref(false)
const loadMoreError = ref(false)
const selectedCardId = ref('')
const previewTask = ref(null)
const mediaErrorIdentities = ref({})
const mediaReloadKeys = ref({})
const readyMediaIdentities = ref({})
const playingCardId = ref('')
const activeUserId = computed(() => String(user.value?.user_id || 'guest'))
const historyVideoRefs = new Map()
let playbackRequestVersion = 0
let pendingPlayback = null

// ---------- 本地任务与服务端历史合并 ----------
const visibleItems = computed(() => {
  // 服务端历史可能晚于任务完成写入；完整任务 ID 优先，缺少 ID 时才按精确 URL 去重。
  // 本地已完成任务（例如刚在 Create Center 生成完）在首屏列表定序后立刻并入；
  // 重复项由 mergeLocalAndRemoteHistoryCards 按 taskId/URL 去重。
  // 仅合并当前用户的本地任务，用户切换期间不展示旧 Store 作用域内容。
  const completedItems = aiStore.activeUserId === activeUserId.value
    ? [...aiStore.tasks]
      // 角色主页 / 聊天页（含右侧栏生成）的图片、视频都要进用户级创作历史：
      // 前者落库时带 source: 'character'，后者带 source: 'chat'；
      // 其余带 character 的记录（编辑角色等）仍由各自页面展示，不进这里。
      .filter(task => {
        const snapshot = task?.requestSnapshot || {}
        return snapshot.source === 'character' ||
          snapshot.source === 'chat' ||
          !snapshot.character
      })
      // 排序键取「完成时间，缺失时回落到创建时间」：只用 completedAt 的话，
      // 旧记录（completedAt 为 null）会被当成 0 沉到末尾，与个人中心相册的顺序对不上。
      .sort((left, right) =>
        Number(right.completedAt || right.createdAt || 0) -
        Number(left.completedAt || left.createdAt || 0)
      )
      .map(normalizeCompletedTaskHistoryCard)
      .filter(Boolean)
    : []
  // 在别处（角色主页 / 个人中心相册 / 聊天侧栏）删掉的媒体，服务端历史可能还没更新，
  // 本地任务也已经摘除：这里再按删除标记过滤一次，历史页不会留下取不到图的卡片。
  return filterDeletedGeneratedMedia(
    mergeLocalAndRemoteHistoryCards(completedItems, settledItems.value),
    activeUserId.value
  )
})

// 网格的实际渲染源：定序之前一张卡片都不铺，避免中间态顺序上屏。
const displayItems = computed(() => (isDisplaySettled.value ? visibleItems.value : []))

/**
 * 把当前远端列表定为可渲染快照。
 *
 * items 会随分页逐页增长，直接渲染等于把「本地卡片被临时摆在末尾 / 最前」的中间态上屏；
 * 只有一轮取数结束（取完所有分页、或确认没有下一页、或本轮结束）后的列表才是最终顺序。
 */
const settleDisplayItems = () => {
  settledItems.value = Array.isArray(items.value) ? [...items.value] : []
  isDisplaySettled.value = true
}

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
  onStateChange: applyHistoryState,
  initialUserId,
  initialState: hasCachedFirstPage
    ? {
      pageState: pageState.value,
      items: cachedFirstPageItems,
      currentPage: 1,
      hasMore: hasMore.value,
      isLoadingMore: false,
      loadMoreError: false
    }
    : null
})

const loadFirstPage = async() => {
  const requestUserId = user.value?.user_id || ''
  const targetUserId = String(requestUserId || '')
  const targetStoreUserId = targetUserId || 'guest'
  const state = await historyController.loadFirstPage(requestUserId)
  // Controller 状态更新后再次核对用户，避免旧请求把首屏缓存写入新用户 Store。
  if (
    String(user.value?.user_id || '') !== targetUserId ||
    aiStore.activeUserId !== targetStoreUserId
  ) return state
  if (state.currentPage === 1 && ['success', 'empty'].includes(state.pageState)) {
    aiStore.setHistoryFirstPageCache(state.items, state.hasMore)
  }
  return state
}
const loadMore = () => historyController.loadMore()

/**
 * 历史页不再需要手动「加载更多」：进入后先把首屏读出，再自动把剩余分页全部取回，
 * 这样网格直接展示该用户的完整创作记录。
 */
const loadAllHistory = async() => {
  const firstState = await loadFirstPage()
  // 首屏失败（含未登录）或接口已明确没有下一页时无需继续翻页。
  if (firstState.pageState === 'success' && firstState.hasMore) {
    let loadedPages = 1
    while (hasMore.value && loadedPages < 100) {
      loadedPages += 1
      const loadedCount = items.value.length
      const nextState = await loadMore()
      // 分页失败或该页没有带来新记录时结束，避免无效循环。
      if (!nextState.hasMore || nextState.items.length === loadedCount) break
    }
  }

  // 一轮取数结束才把定序结果铺到网格：中间分页先上屏的话，顺序还会再变一次。
  settleDisplayItems()

  if (pageState.value === 'success') {
    // 缓存完整结果，下次进入历史页时直接回放全部记录。
    aiStore.setHistoryFirstPageCache(items.value, hasMore.value)
  }
}

// ---------- 媒体封面、选中与预览 ----------
const getMediaIdentity = card => createHistoryMediaIdentity(
  card,
  mediaReloadKeys.value[card?.clientId] || 0
)

const getCurrentMediaCard = card => card?.clientId
  ? visibleItems.value.find(item => item.clientId === card.clientId) || null
  : null

const resolveCurrentMediaEvent = (event, card) => {
  const currentCard = getCurrentMediaCard(card)
  const eventIdentity = String(event?.currentTarget?.dataset?.mediaIdentity || '')
  const reloadGeneration = mediaReloadKeys.value[currentCard?.clientId] || 0
  if (!currentCard || !isCurrentHistoryMediaIdentity(eventIdentity, currentCard, reloadGeneration)) return null
  return { card: currentCard, identity: eventIdentity }
}

const isMediaReady = card => Boolean(card?.resultUrl) &&
  readyMediaIdentities.value[card.clientId] === getMediaIdentity(card)

const hasMediaError = card => Boolean(card?.resultUrl) &&
  mediaErrorIdentities.value[card.clientId] === getMediaIdentity(card)

const markMediaReady = (event, card) => {
  const currentMedia = resolveCurrentMediaEvent(event, card)
  if (!currentMedia) return
  readyMediaIdentities.value = {
    ...readyMediaIdentities.value,
    [currentMedia.card.clientId]: currentMedia.identity
  }
}

const clearMediaReady = clientId => {
  if (!Object.prototype.hasOwnProperty.call(readyMediaIdentities.value, clientId)) return
  const nextReadyMediaIdentities = { ...readyMediaIdentities.value }
  delete nextReadyMediaIdentities[clientId]
  readyMediaIdentities.value = nextReadyMediaIdentities
}

const clearMediaError = clientId => {
  if (!Object.prototype.hasOwnProperty.call(mediaErrorIdentities.value, clientId)) return
  const nextMediaErrorIdentities = { ...mediaErrorIdentities.value }
  delete nextMediaErrorIdentities[clientId]
  mediaErrorIdentities.value = nextMediaErrorIdentities
}

const markMediaError = (event, card) => {
  const currentMedia = resolveCurrentMediaEvent(event, card)
  if (!currentMedia) return
  pauseInlineVideo(currentMedia.card.clientId)
  clearMediaReady(currentMedia.card.clientId)
  mediaErrorIdentities.value = {
    ...mediaErrorIdentities.value,
    [currentMedia.card.clientId]: currentMedia.identity
  }
}

// 每张历史视频卡只保存自己的 DOM；元素卸载时立即暂停并清理引用。
const setHistoryVideoRef = (element, clientId) => {
  const current = historyVideoRefs.get(clientId)
  if (!element) {
    pauseInlineVideo(clientId)
    historyVideoRefs.delete(clientId)
    return
  }
  if (current && current !== element) pauseInlineVideo(clientId)
  historyVideoRefs.set(clientId, element)
}

// 单卡暂停同时使该卡仍未完成的 play() 请求失效。
const pauseInlineVideo = clientId => {
  if (pendingPlayback?.clientId === clientId) {
    playbackRequestVersion += 1
    pendingPlayback = null
  }
  const video = historyVideoRefs.get(clientId)
  if (video && !video.paused) video.pause()
  if (playingCardId.value === clientId) playingCardId.value = ''
}

// 预览、换用户和卸载必须暂停所有 DOM，并让尚未触发 @play 的旧请求失效。
const pauseAllInlineVideos = () => {
  playbackRequestVersion += 1
  pendingPlayback = null
  historyVideoRefs.forEach(video => {
    if (!video.paused) video.pause()
  })
  playingCardId.value = ''
}

const hasCurrentVideoIntent = (video, clientId) => {
  const hasPendingIntent = pendingPlayback?.version === playbackRequestVersion &&
    pendingPlayback?.clientId === clientId &&
    pendingPlayback?.video === video
  const isActiveVideo = playingCardId.value === clientId && historyVideoRefs.get(clientId) === video
  return hasPendingIntent || isActiveVideo
}

const handleInlineVideoPlay = (event, clientId) => {
  const video = event.currentTarget

  // 已被预览、切换或卸载失效的晚到 play 事件不能重新激活旧视频。
  if (!hasCurrentVideoIntent(video, clientId)) {
    video?.pause()
    return
  }

  historyVideoRefs.forEach(otherVideo => {
    if (otherVideo !== video && !otherVideo.paused) otherVideo.pause()
  })
  playingCardId.value = clientId
}

const handleInlineVideoPause = (event, clientId) => {
  const video = event.currentTarget
  if (historyVideoRefs.get(clientId) !== video) return
  // 同一 DOM 上旧的排队事件晚于新 play() 到达时，以当前媒体状态为准。
  if (event.type === 'pause' && !video.paused) return
  if (event.type === 'ended' && !video.ended) return
  if (pendingPlayback?.clientId === clientId && pendingPlayback?.video === video) {
    playbackRequestVersion += 1
    pendingPlayback = null
  }
  if (playingCardId.value === clientId) playingCardId.value = ''
}

const toggleCardPlayback = async card => {
  const video = historyVideoRefs.get(card.clientId)
  if (!video) return
  if (playingCardId.value === card.clientId && !video.paused) {
    pauseInlineVideo(card.clientId)
    return
  }

  pauseAllInlineVideos()
  const requestVersion = ++playbackRequestVersion
  pendingPlayback = {
    version: requestVersion,
    clientId: card.clientId,
    video
  }
  video.muted = false

  try {
    await video.play()
    const isCurrentRequest = pendingPlayback?.version === requestVersion &&
      pendingPlayback?.clientId === card.clientId &&
      pendingPlayback?.video === video
    if (!isCurrentRequest || previewTask.value) {
      // 同一视频上的新请求仍有效时，旧 Promise 只能退出，不能暂停最新播放意图。
      if (previewTask.value || !hasCurrentVideoIntent(video, card.clientId)) video.pause()
      return
    }
    playingCardId.value = card.clientId
    pendingPlayback = null
  } catch (error) {
    // 用户切换、打开预览或启动另一张视频导致的旧请求取消不应显示为播放故障。
    if (pendingPlayback?.version !== requestVersion) return
    pendingPlayback = null
    if (playingCardId.value === card.clientId) playingCardId.value = ''
    console.warn('历史视频播放失败：', error)
  }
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

const prepareVideoCover = (event, card) => {
  if (!resolveCurrentMediaEvent(event, card)) return
  showVideoCoverFrame(event, card)
  // 有 poster 时 metadata 就绪即可展示；无 poster 时等待 loadeddata 返回真实首帧。
  if (card.posterUrl) markMediaReady(event, card)
}

// 递增 key 强制仅重建失败卡片的媒体元素，不刷新整个历史列表。
const reloadCardMedia = card => {
  if (!card?.clientId) return
  pauseInlineVideo(card.clientId)
  clearMediaReady(card.clientId)
  clearMediaError(card.clientId)
  mediaReloadKeys.value = {
    ...mediaReloadKeys.value,
    [card.clientId]: (mediaReloadKeys.value[card.clientId] || 0) + 1
  }
}

// 卡片点击只记录选中项，不进入全屏，也不会启动视频播放。
const selectCard = card => {
  selectedCardId.value = card.clientId
  openPreview(card)
}

// 右上角预览按钮打开全屏前，先停止卡片内播放，避免两个播放器声音重叠。
const openPreview = card => {
  pauseAllInlineVideos()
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
      // 用户切换时同步清理选中、预览、卡片播放和媒体错误状态，避免状态跨账号复用。
      pauseAllInlineVideos()
      selectedCardId.value = ''
      previewTask.value = null
      mediaErrorIdentities.value = {}
      mediaReloadKeys.value = {}
      readyMediaIdentities.value = {}
      // 定序快照同样要丢弃：否则新账号会先看到上一账号的远端历史，等取完再整体换掉。
      settledItems.value = []
      isDisplaySettled.value = false
    }
    // 已有 Layout 预取结果时仍继续加载，首屏缓存只负责让完整列表更快出现。
    loadAllHistory()
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  pauseAllInlineVideos()
  historyVideoRefs.clear()
  historyController.cancelPending()
})
</script>

<style lang="scss" scoped>
.ai-creation-history {
  min-height: calc(100dvh - 143px);
  padding: 28px 32px 40px;
  color: #ffffff;
}

.history-header {
  min-height: 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.history-header h1 {
  margin: 0;
  font-size: 24px;
}

.history-refreshing {
  color: #a7a7b0;
  font-size: 13px;
}

.history-skeleton-card {
  pointer-events: none;
}

.history-skeleton-media {
  aspect-ratio: 1;
  background: linear-gradient(90deg, #1a1a21 25%, #292930 50%, #1a1a21 75%);
  background-size: 200% 100%;
  animation: history-skeleton-loading 1.4s ease-in-out infinite;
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
  position: relative;
  width: 100%;
  height: 100%;
  display: block;
  overflow: hidden;
  border: 0;
  padding: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;

  &::before {
    position: absolute;
    inset: 0;
    z-index: 0;
    content: '';
    background: linear-gradient(90deg, #1a1a21 25%, #292930 50%, #1a1a21 75%);
    background-size: 200% 100%;
    opacity: 0;
    pointer-events: none;
    transition: opacity 180ms ease;
  }

  &.is-media-loading::before {
    opacity: 1;
    animation: history-skeleton-loading 1.4s ease-in-out infinite;
  }

  img,
  video {
    position: relative;
    z-index: 1;
    opacity: 0;
    transition: opacity 180ms ease;
  }

  img.is-loaded,
  video.is-loaded {
    opacity: 1;
  }

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: -2px;
  }
}

.history-play-button {
  position: absolute;
  bottom: 10px;
  left: 10px;
  z-index: 4;
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border: 1px solid rgb(255 255 255 / 24%);
  border-radius: 50%;
  padding: 0;
  background: rgb(0 0 0 / 56%);
  color: #ffffff;
  opacity: 0.6;
  cursor: pointer;
  backdrop-filter: blur(4px);
  transition: opacity 160ms ease, background-color 160ms ease;

  // 视觉按钮保持轻量，额外热区保证触屏仍有 44px 点击范围。
  &::before {
    position: absolute;
    inset: -4px;
    content: '';
  }

  svg {
    width: 20px;
    height: 20px;
  }

  &:hover,
  &:focus-visible {
    background: rgb(0 0 0 / 72%);
    opacity: 1;
  }

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: 2px;
  }
}

// 桌面端默认弱化，用户关注卡片或视频播放中时完整显示。
.history-card:hover .history-play-button,
.history-card:focus-within .history-play-button,
.history-play-button[aria-pressed='true'] {
  background: rgb(0 0 0 / 72%);
  opacity: 1;
}

// 触屏没有 hover，播放入口必须保持可发现。
@media (hover: none), (pointer: coarse) {
  .history-play-button {
    opacity: 1;
  }
}

@keyframes history-skeleton-loading {
  from {
    background-position: 200% 0;
  }

  to {
    background-position: -200% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .history-play-button,
  .history-select-button::before,
  .history-select-button img,
  .history-select-button video {
    transition: none;
  }

  .history-skeleton-media,
  .history-select-button.is-media-loading::before {
    animation: none;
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

  .history-header {
    margin-bottom: 18px;
  }

  .history-header h1 {
    font-size: 21px;
  }

  .history-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}
</style>

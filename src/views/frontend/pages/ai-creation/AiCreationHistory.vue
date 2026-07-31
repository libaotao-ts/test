<template>
  <section class="ai-creation-history" data-testid="ai-creation-history">
    <header class="history-header">
      <h1>{{ t('aiCreation.history') }}</h1>
    </header>

    <p v-if="pageState === 'loading' && !items.length" class="history-message" role="status">
      {{ t('common.loading') }}
    </p>

    <div v-else-if="pageState === 'error' && !items.length" class="history-message" role="alert">
      <p>{{ t('common.unexpectedErrorTryLater') }}</p>
      <button type="button" @click="loadFirstPage">{{ t('aiCreation.retry') }}</button>
    </div>

    <p v-else-if="pageState === 'empty'" class="history-message">
      {{ t('aiCreation.emptyHistory') }}
    </p>

    <template v-else>
      <div class="history-grid" aria-live="polite">
        <article v-for="card in items" :key="card.clientId" class="history-card">
          <div class="history-media">
            <template v-if="!mediaErrors[card.clientId]">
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
                controls
                playsinline
                preload="metadata"
                @error="markMediaError(card)"
              ></video>
              <p v-else class="media-unavailable">{{ t('aiCreation.noPreview') }}</p>
            </template>
            <div v-else class="media-error" role="alert">
              <p>{{ t('aiCreation.mediaLoadError') }}</p>
              <button type="button" @click="reloadCardMedia(card)">
                {{ t('aiCreation.reloadMedia') }}
              </button>
            </div>
          </div>

          <button
            class="preview-button"
            type="button"
            :disabled="!card.resultUrl"
            @click="selectedTask = card"
          >
            {{ t('aiCreation.preview') }}
          </button>
        </article>
      </div>

      <div class="history-pagination">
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

    <GenerationPreview
      :task="selectedTask"
      :open="Boolean(selectedTask)"
      @close="selectedTask = null"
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
import { onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import {
  getCreateCenterFlowQuery,
  MEDIA_TYPE
} from '@/utils/aiCreation/aiCreationModels'
import { createAiCreationHistoryController } from '@/utils/aiCreation/aiCreationHistoryController'
import GenerationPreview from './components/GenerationPreview.vue'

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
const selectedTask = ref(null)
const mediaErrors = ref({})
const mediaReloadKeys = ref({})

const applyHistoryState = state => {
  items.value = state.items
  currentPage.value = state.currentPage
  hasMore.value = state.hasMore
  pageState.value = state.pageState
  isLoadingMore.value = state.isLoadingMore
  loadMoreError.value = state.loadMoreError
}

const historyController = createAiCreationHistoryController({
  requestHistory: getAiCreationHistory,
  onStateChange: applyHistoryState
})

const loadFirstPage = () => historyController.loadFirstPage(user.value?.user_id || '')
const loadMore = () => historyController.loadMore()

const markMediaError = card => {
  mediaErrors.value = { ...mediaErrors.value, [card.clientId]: true }
}

const reloadCardMedia = card => {
  if (!card?.clientId) return
  mediaErrors.value = { ...mediaErrors.value, [card.clientId]: false }
  mediaReloadKeys.value = {
    ...mediaReloadKeys.value,
    [card.clientId]: (mediaReloadKeys.value[card.clientId] || 0) + 1
  }
}

const reusePreviewPrompt = async prompt => {
  const task = selectedTask.value
  if (!task) return
  aiStore.queuePromptReuse(task.mediaType, prompt)
  selectedTask.value = null
  await router.push({
    name: task.mediaType === MEDIA_TYPE.VIDEO
      ? 'ai-creation-video'
      : 'ai-creation-image',
    params: { lang: route.params.lang },
    query: getCreateCenterFlowQuery(route.query)
  })
}

watch(
  () => user.value?.user_id || '',
  () => loadFirstPage(),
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

  p { margin: 0; }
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
}

.history-media {
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: #1a1a21;

  img, video { width: 100%; height: 100%; object-fit: cover; }
}

.media-unavailable, .media-error {
  padding: 20px;
  color: #a7a7b0;
  text-align: center;

  p { margin: 0 0 12px; }
}

.preview-button, .load-more-button, .history-message button, .media-error button {
  min-height: 44px;
  border: 1px solid #f4c680;
  border-radius: 9px;
  background: transparent;
  color: #f4c680;
  font: inherit;
  font-weight: 600;
  cursor: pointer;

  &:focus-visible { outline: 2px solid #ffffff; outline-offset: 2px; }
  &:disabled { border-color: #52525d; color: #777783; cursor: not-allowed; }
}

.preview-button { width: calc(100% - 24px); margin: 12px; }
.history-message button, .media-error button { padding-inline: 16px; }

.history-pagination {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding-top: 28px;
}

.load-more-button { min-width: 132px; padding-inline: 18px; }
.load-more-error, .no-more { margin: 0; color: #a7a7b0; font-size: 14px; }
.load-more-error { color: #f0b4b4; }

@media (max-width: 767px) {
  .ai-creation-history { min-height: calc(100dvh - 173px); padding: 20px 14px 32px; }
  .history-header h1 { margin-bottom: 18px; font-size: 21px; }
  .history-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
}
</style>

<template>
  <section class="generation-gallery" :aria-label="t('aiCreation.generationTasks')">
    <div class="generation-grid">
      <!-- 同一卡片覆盖提交中、生成中、完成、失败和轮询中断五类任务状态。 -->
      <article
        v-for="task in orderedTasks"
        :key="task.clientId"
        :ref="element => setTaskCard(task.clientId, element)"
        class="generation-card"
        :data-client-id="task.clientId"
      >
        <div
          class="generation-media"
          :class="{
            'is-image': task.mediaType === MEDIA_TYPE.IMAGE,
            'is-video': task.mediaType === MEDIA_TYPE.VIDEO
          }"
        >
          <!-- 可恢复错误统一使用失败背景；恢复动作仍按任务、轮询和媒体错误分别处理。 -->
          <div
            v-if="hasRecoveryError(task)"
            class="generation-placeholder is-failed-task"
            aria-hidden="true"
          ></div>
          <!-- 完成任务使用可点击媒体按钮；点击只更新当前选中项。 -->
          <button
            v-else-if="hasPreviewMedia(task)"
            class="generation-media-button"
            :class="{ 'is-selected': task.clientId === selectedTaskId }"
            type="button"
            :aria-pressed="task.clientId === selectedTaskId"
            :aria-label="t(
              task.mediaType === MEDIA_TYPE.VIDEO
                ? 'aiCreation.generatedVideo'
                : 'aiCreation.generatedImage'
            )"
            @click="selectTask(task)"
          >
            <img
              v-if="task.mediaType === MEDIA_TYPE.IMAGE"
              :key="'img-' + mediaKey(task)"
              :src="task.resultUrl || task.posterUrl"
              :alt="t('aiCreation.generatedImage')"
              @error="mediaFailed(task)"
            />
            <video
              v-else
              :key="'video-' + mediaKey(task)"
              :src="task.resultUrl"
              :poster="safePosterUrl(task)"
              :aria-label="t('aiCreation.generatedVideo')"
              muted
              playsinline
              preload="metadata"
              @loadedmetadata="seekVideoCoverFrame($event.currentTarget, hasVideoPoster(task))"
              @error="mediaFailed(task)"
            ></video>
          </button>
          <!-- 未完成任务可显示请求快照或占位封面，但不能被选中和预览。 -->
          <img
            v-else-if="task.mediaType === MEDIA_TYPE.IMAGE && (task.resultUrl || task.posterUrl)"
            :key="'img-' + mediaKey(task)"
            :src="task.resultUrl || task.posterUrl"
            :alt="t('aiCreation.generatedImage')"
            @error="mediaFailed(task)"
          />
          <video
            v-else-if="task.mediaType === MEDIA_TYPE.VIDEO && task.resultUrl"
            :key="'video-' + mediaKey(task)"
            :src="task.resultUrl"
            :poster="safePosterUrl(task)"
            :aria-label="t('aiCreation.generatedVideo')"
            controls
            playsinline
            preload="metadata"
            @loadedmetadata="seekVideoCoverFrame($event.currentTarget, hasVideoPoster(task))"
            @error="mediaFailed(task)"
          ></video>
          <div v-else class="generation-placeholder" aria-hidden="true"></div>
          <!-- 只有已完成、媒体正常且存在真实地址时显示全屏预览入口。 -->
          <MediaPreviewButton
            v-if="!hasRecoveryError(task) && hasPreviewMedia(task)"
            @preview="previewTask(task)"
          />

          <!-- 生成阶段显示任务进度；后端无百分比时退化为不定进度条。 -->
          <div v-if="isActive(task)" class="generation-progress">
            <div
              :ref="element => setLottieRef(element, task.clientId)"
              class="generation-loader"
              aria-hidden="true"
            ></div>
            <span class="generation-progress-label">{{ t('aiCreation.generating') }}</span>
            <strong v-if="Number.isFinite(task.progress)">{{ task.progress }}%</strong>
            <span v-else class="generation-progress-fallback">{{ t('aiCreation.generating') }}</span>
            <div
              class="progress-track"
              :class="{ indeterminate: !Number.isFinite(task.progress) }"
              role="progressbar"
              aria-valuemin="0"
              aria-valuemax="100"
              :aria-valuenow="Number.isFinite(task.progress) ? task.progress : undefined"
              :aria-valuetext="Number.isFinite(task.progress) ? `${task.progress}%` : t('aiCreation.generating')"
            >
              <span v-if="Number.isFinite(task.progress)" :style="{ width: `${task.progress}%` }"></span>
            </div>
          </div>
        </div>
        <!-- 所有可恢复错误只展示一个 Retry；点击后按错误类型执行对应安全动作。 -->
        <div class="generation-actions">
          <button v-if="hasRecoveryError(task)" type="button" @click="retryRecovery(task)">
            {{ t('aiCreation.retry') }}
          </button>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import lottie from 'lottie-web'
import starLoaderAnimation from '@/assets/anims/star-loader.json'
import {
  MEDIA_TYPE,
  TASK_STATUS,
  sortGenerationTasksNewestFirst
} from '@/utils/aiCreation/aiCreationModels'
import { getVideoPosterUrl } from '@/utils/aiCreation/aiVideoWorkspaceModels'
import { seekVideoCoverFrame } from '@/utils/aiCreation/videoCoverFrame'
import MediaPreviewButton from './MediaPreviewButton.vue'

/**
 * 图片/视频生成任务画廊。
 *
 * Props：tasks 为任务管理器快照，selectedTaskId 只控制完成结果的选中样式。
 * Emits：向父工作区上报重试、恢复轮询、选择、全屏预览和媒体重载意图。
 * Expose：scrollToTask 供任务创建后把最新卡片滚动进可视区域。
 *
 * 边界：组件不创建或轮询任务；缩略视频不承担普通播放器职责，卡片点击也不会打开全屏。
 */
const { t } = useI18n()
const props = defineProps({
  tasks: { type: Array, default: () => [] },
  selectedTaskId: { type: String, default: '' }
})

const emit = defineEmits(['retry', 'resume-polling', 'select', 'preview', 'reload-media'])

// 仅调整展示顺序，不改写 store 任务；最新创建的生成任务始终排在最前。
const orderedTasks = computed(() =>
  sortGenerationTasksNewestFirst(props.tasks)
)
const failedMedia = ref(new Set())
const mediaReloadVersions = ref({})
const taskCards = new Map()
const lottieInstances = new Map()

// ---------- 任务排序、状态和媒体容错 ----------
const isActive = task => [TASK_STATUS.SUBMITTING, TASK_STATUS.PROCESSING].includes(task.status)
const hasRecoveryError = task =>
  [TASK_STATUS.FAILED, TASK_STATUS.POLLING_INTERRUPTED].includes(task.status) ||
  failedMedia.value.has(task.clientId)

// 每个生成中任务独立持有动画实例，状态结束时由模板 ref 回调立即销毁。
const setLottieRef = (element, clientId) => {
  const current = lottieInstances.get(clientId)
  if (!element) {
    current?.animation.destroy()
    lottieInstances.delete(clientId)
    return
  }
  if (current?.element === element) return
  current?.animation.destroy()
  const animation = lottie.loadAnimation({
    container: element,
    renderer: 'svg',
    loop: true,
    autoplay: true,
    animationData: JSON.parse(JSON.stringify(starLoaderAnimation))
  })
  lottieInstances.set(clientId, { element, animation })
}

onBeforeUnmount(() => {
  lottieInstances.forEach(({ animation }) => animation.destroy())
  lottieInstances.clear()
})

// 完成结果卡只负责选中任务和打开全屏；右侧可播放的普通预览由 AiVideoWorkspace 统一承载。
const hasPreviewMedia = task => {
  if (task.status !== TASK_STATUS.COMPLETED) return false
  // 视频必须有真实 resultUrl 才能播放；图片允许退到 posterUrl 作为占位。
  return task.mediaType === MEDIA_TYPE.VIDEO
    ? Boolean(task.resultUrl)
    : Boolean(task.resultUrl || task.posterUrl)
}

const safePosterUrl = task => getVideoPosterUrl(task)
// 没有真实封面时才需要 seek 首帧，避免有封面时多做一次多余的请求。
const hasVideoPoster = task => Boolean(safePosterUrl(task))

// 媒体错误按 clientId 独立记录，不把任务业务状态改成 FAILED。
const mediaFailed = task => failedMedia.value.add(task.clientId)
const mediaKey = task => `${task.clientId}-${mediaReloadVersions.value[task.clientId] || 0}`

// ---------- 卡片选择与全屏预览事件 ----------
// 卡片点击只更新当前结果，避免缩略视频承担普通播放器的状态和声音管理。
const selectTask = task => {
  emit('select', task.clientId)
}
// 右上角预览按钮只上报任务；全屏 dialog 的播放生命周期由父级和 GenerationPreview 协调。
const previewTask = task => {
  emit('preview', task)
}

// 通过版本 key 重建媒体节点，并通知父页面同步其独立预览错误状态。
const reloadMedia = task => {
  mediaReloadVersions.value[task.clientId] = (mediaReloadVersions.value[task.clientId] || 0) + 1
  failedMedia.value.delete(task.clientId)
  emit('reload-media', task)
}

// 统一使用 Retry 文案；按错误来源恢复原任务，避免断网或媒体错误误触发重新生成。
const retryRecovery = task => {
  if (task.status === TASK_STATUS.FAILED) {
    emit('retry', task.clientId)
    return
  }
  if (task.status === TASK_STATUS.POLLING_INTERRUPTED) {
    emit('resume-polling', task.clientId)
    return
  }
  if (failedMedia.value.has(task.clientId)) reloadMedia(task)
}

// ---------- 新任务定位 ----------
// v-for ref 使用 Map 保存真实卡片 DOM；元素卸载时同步删除旧引用。
const setTaskCard = (clientId, element) => {
  if (element) taskCards.set(clientId, element)
  else taskCards.delete(clientId)
}

/**
 * 等待新卡片渲染后滚动到最近可视位置，不接管外层滚动容器的具体实现。
 */
const scrollToTask = async clientId => {
  await nextTick()
  const card = taskCards.get(clientId)
  if (!card) return false
  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  return true
}
defineExpose({ scrollToTask })
</script>

<style lang="scss" scoped>
// 任务卡片网格
.generation-gallery {
  padding: 24px;
}

.generation-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
}

.generation-card {
  overflow: hidden;
  border: 1px solid #303039;
  border-radius: 12px;
  background: #16161c;
}

// 图片与视频媒体区域
.generation-media {
  position: relative;
  background: #25252c;
}

.generation-media.is-image {
  overflow: hidden;
  aspect-ratio: 175 / 252;
}

.generation-media img,
.generation-media video,
.generation-placeholder {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  background: #25252c;
}

.generation-media.is-image img,
.generation-media.is-image .generation-placeholder {
  height: 100%;
  aspect-ratio: auto;
}

// 图片与视频失败任务共用角色剪影和纹理，只补足空白媒体区，不伪装成可选结果。
.generation-placeholder.is-failed-task {
  background-color: #4d4d5a;
  background-image:
    linear-gradient(rgba(8, 8, 12, 0.42), rgba(8, 8, 12, 0.42)),
    url('@/assets/images/ai-creation/failed-generation-character.png'),
    url('@/assets/images/ai-creation/failed-generation-pattern.png');
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
}

.generation-media-button {
  display: block;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 0;
  border: 2px solid transparent;
  background: transparent;
}

.generation-media-button.is-selected {
  border-color: #f4c680;
}

// 生成进度
.generation-progress {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(3, 3, 3, 0.68);
  color: #ffffff;
  font-size: 13px;
  text-align: center;
  backdrop-filter: blur(3px);
}

.generation-progress-label {
  display: inline;
  font-size: 13px;
  font-weight: 600;
}

.generation-progress strong {
  margin-top: 8px;
  color: #f4c680;
  font-size: 30px;
  font-weight: 700;
  line-height: 1;
}

.generation-progress-fallback {
  display: none;
}

.progress-track {
  width: min(132px, 72%);
  height: 5px;
  margin-top: 14px;
  overflow: hidden;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.24);
}

.generation-loader {
  width: 64px;
  height: 64px;
  margin-bottom: 4px;
}

.progress-track span {
  display: block;
  height: 100%;
  background: #f4c680;
}

.progress-track.indeterminate::after {
  display: block;
  width: 40%;
  height: 100%;
  content: '';
  background: #f4c680;
  animation: loading 1s infinite ease-in-out;
}

// 重试与恢复操作
.generation-actions {
  display: flex;
  gap: 8px;
  padding: 10px 12px;
}

.generation-actions:empty {
  display: none;
}

.generation-actions button {
  min-width: 44px;
  min-height: 44px;
  border: 0;
  border-radius: 7px;
  padding: 7px 9px;
  background: #303039;
  color: #ffffff;
  font: inherit;
}

.generation-actions button.is-selected {
  background: #2d281e;
  color: #f8d8a8;
}

.generation-actions button:focus-visible,
.generation-media-button:focus-visible {
  outline: 2px solid #f4c680;
  outline-offset: 2px;
}

@keyframes loading {
  from {
    transform: translateX(-100%);
  }

  to {
    transform: translateX(250%);
  }
}
</style>

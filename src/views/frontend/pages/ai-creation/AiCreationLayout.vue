<template>
  <div class="ai-creation-shell" :class="{ 'is-mobile': isMobile }">
    <!-- 复用站点侧边栏和顶部消息栏，AI Creation 只维护自身工作区导航。 -->
    <side-menu v-model="isShowSide" />

    <div class="ai-creation-main">
      <TopMessage @showSideMenu="isShowSide = true" />

      <!-- Image、Video、History 共用 Header，并持续携带 Create Center 草稿参数。 -->
      <header class="workspace-header">
        <div class="workspace-navigation">
          <!-- 从 Create Center 进入时显示专用返回入口，普通 AI Creation 流程不展示。 -->
          <button
            v-if="isCreateCenterFlow"
            class="create-center-back"
            data-testid="ai-creation-back-to-create"
            type="button"
            :aria-label="t('aiCreation.backToCreateCenter')"
            @click="returnToCreateCenter"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="m15 18-6-6 6-6"></path>
            </svg>
            <span>{{ t('aiCreation.backToCreateCenter') }}</span>
          </button>

          <!-- 生图和生视频使用 replace 切换，避免标签切换不断堆叠浏览器历史。 -->
          <nav class="workspace-tabs" :aria-label="t('aiCreation.title')">
            <router-link
              replace
              class="workspace-tab"
              :to="{
                name: 'ai-creation-image',
                params: { lang: route.params.lang },
                query: flowQuery
              }"
            >
              {{ t('aiCreation.image') }}
            </router-link>
            <router-link
              replace
              class="workspace-tab"
              :to="{
                name: 'ai-creation-video',
                params: { lang: route.params.lang },
                query: flowQuery
              }"
            >
              {{ t('aiCreation.video') }}
            </router-link>
          </nav>
        </div>

        <!-- History 继续携带草稿参数，返回 Image/Video 后 Create Center 链路不会中断。 -->
        <router-link
          replace
          class="history-link"
          data-testid="ai-creation-history-link"
          :aria-label="t('aiCreation.history')"
          :to="{
            name: 'ai-creation-history',
            params: { lang: route.params.lang },
            query: flowQuery
          }"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path>
            <path d="M3 3v5h5"></path>
            <path d="M12 7v5l3 2"></path>
          </svg>
          <span>{{ t('aiCreation.history') }}</span>
        </router-link>
      </header>

      <!-- 子路由只负责各自页面；任务会话由本 Layout 持有，切换标签不会重新创建。 -->
      <main class="workspace-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import TopMessage from '@/components/mine/top-message.vue'
import { useAiCreationStore } from '@/store/aiCreation'
import { useCreateCharacterDraftStore } from '@/store/createCharacterDraft'
import { useMainStore } from '@/store/main'
import { getAiCreationHistory } from '@/utils/api'
import { requestAiCreationHistoryFirstPage } from '@/utils/aiCreation/aiCreationHistoryController'
import { useMediaQuery } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import 'vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css'
import { getCreateCenterFlowQuery } from '@/utils/aiCreation/aiCreationModels'
import { useCharacterMediaSync } from '@/utils/aiCreation/useCharacterMediaSync'
import { AI_CREATION_TASKS_KEY, useAiGenerationTasks } from '@/utils/aiCreation/useAiGenerationTasks'

/**
 * AI Creation 页面外壳。
 *
 * 组件职责：
 * - 统一承载 Image、Video、History 子路由和导航。
 * - 保留 Create Center 的 draftToken，保证跨子路由后仍能返回原草稿。
 * - 向子页面提供同一个任务管理器，并处理用户切换、页面可见性和轮询暂停。
 *
 * 边界：具体表单、模板和媒体预览由各子页面负责，本组件不组装生成请求。
 */
const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const isMobile = useMediaQuery('(max-width: 767px)')
const isShowSide = ref(false)
const mainStore = useMainStore()
const aiStore = useAiCreationStore()
const draftStore = useCreateCharacterDraftStore()
const { user } = storeToRefs(mainStore)
const taskManager = useAiGenerationTasks()
const flowQuery = computed(() => getCreateCenterFlowQuery(route.query))
const isCreateCenterFlow = computed(() => Boolean(flowQuery.value.draftToken))

// Layout 作为任务会话唯一所有者，Image 与 Video 通过 inject 共享任务实例。
provide(AI_CREATION_TASKS_KEY, taskManager)

const prefetchHistoryFirstPage = async userId => {
  const targetUserId = String(userId || '')
  if (
    !targetUserId ||
    aiStore.activeUserId !== targetUserId ||
    aiStore.historyFirstPageCache.loaded
  ) return

  try {
    const page = await requestAiCreationHistoryFirstPage({
      requestHistory: getAiCreationHistory,
      userId
    })
    // 用户切换后旧请求可以结束，但不能把旧账号首屏写入当前 Store。
    if (
      String(mainStore.user?.user_id || '') !== targetUserId ||
      aiStore.activeUserId !== targetUserId
    ) return
    aiStore.setHistoryFirstPageCache(page.items, page.hasMore)
  } catch {
    // 后台预取失败时保持未加载状态，进入 History 后仍沿用原错误与重试流程。
  }
}

/**
 * 返回 Create Center 时优先使用浏览器 back 保留原表单实例；没有有效来源页时才 replace。
 */
const returnToCreateCenter = () => {
  if (!isCreateCenterFlow.value) return
  const createCenterLocation = {
    name: 'create-center',
    params: { lang: route.params.lang }
  }
  const createCenterPath = router.resolve(createCenterLocation).path
  const previousPath = window.history.state?.back

  if (
    typeof previousPath === 'string' &&
    previousPath.split('?')[0] === createCenterPath
  ) {
    router.back()
    return
  }
  router.replace(createCenterLocation)
}

// 用户身份变化由持久 Layout 统一同步，防止子路由切换时替换当前任务作用域。
watch(
  () => mainStore.user?.user_id,
  userId => {
    taskManager.handleUserChange(userId)
    void prefetchHistoryFirstPage(userId)
  },
  { immediate: true }
)

// 角色主页「自定义」进来时，本次生成完成的图片 / 视频要补写回该角色的本地媒体记录。
useCharacterMediaSync({
  onSynced: (added, target) => {
    console.log('[AI创作] 已同步到角色媒体列表:', target.characterId, added.length)
  }
})

onBeforeRouteLeave(to => {
  // 离开 AI Creation（子页面之间切换不算）时，撤回角色主页「自定义」带进来的参考图。
  // 热更新后内存里的旧 store 可能没有该 action，缺了只跳过清理，不能阻断跳转。
  if (!String(to?.name || '').startsWith('ai-creation')) {
    aiStore.clearReusedReference?.()
    aiStore.clearCharacterMediaTarget?.()
  }

  // 只有真正返回 Create Center 时才标记 returning，普通离开 AI Creation 不消费草稿。
  if (
    to.name === 'create-center' &&
    flowQuery.value.draftToken
  ) {
    draftStore.markReturning(user.value?.user_id || '', flowQuery.value.draftToken)
  }
})

// 窄屏（<960px）下这一页滚的是 document，会给 html 挂一个类把原生滚动条
// 换成深色细条（规则见 global.css），和宽屏下面板内部那条同款。
// 挂/摘和 home.vue 的 stable-scrollbar 同一套做法：只在停留本页期间生效。
const PAGE_SCROLLBAR_CLASS = 'ai-creation-scrollbar'

// 浏览器隐藏时暂停轮询，重新可见后的恢复逻辑由任务管理器统一处理。
onMounted(() => {
  document.documentElement.classList.add(PAGE_SCROLLBAR_CLASS)
  taskManager.resumePendingPolling()
  document.addEventListener('visibilitychange', taskManager.handleVisibilityChange)
  // 数据预取由用户 watcher 负责；模块预热继续减少首次进入时的组件解析开销。
  void import('@/views/frontend/pages/ai-creation/AiCreationHistory.vue').catch(() => undefined)
})

onBeforeUnmount(() => {
  document.documentElement.classList.remove(PAGE_SCROLLBAR_CLASS)
  document.removeEventListener('visibilitychange', taskManager.handleVisibilityChange)
  taskManager.pauseAllPolling()
})
</script>

<style lang="scss" scoped>
.ai-creation-shell {
  --app-header-height: 4.375rem;

  min-height: 100dvh;
  background: #0b0b0e;
  color: #ffffff;
}

.ai-creation-main {
  min-height: 100dvh;
  margin-left: 200px;
  &:dir(rtl) {
    margin-left: unset;
    margin-right: 200px;
  }
  padding-top: var(--app-header-height);
  background: #0b0b0e;
}

.ai-creation-main :deep(.top-message) {
  left: 200px;
  &:dir(rtl) {
    left: 0;
    right: 200px;
  }
  height: var(--app-header-height);
  background-color: #111116;
}

.workspace-header {
  position: sticky;
  top: var(--app-header-height);
  z-index: 10;
  min-height: 73px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 14px 24px;
  border-bottom: 1px solid #25252c;
  background: #111116;
}

.workspace-navigation {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.create-center-back {
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  border: 1px solid #34343d;
  border-radius: 10px;
  padding: 8px 12px;
  background: #0b0b0e;
  color: #d8d8df;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;

  svg {
    width: 20px;
    height: 20px;
  }

  &:hover {
    border-color: #f4c680;
    color: #f4c680;
  }

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: 2px;
  }
}

.workspace-tabs {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px;
  border: 1px solid #25252c;
  border-radius: 999px;
  background: #0b0b0e;
}

.workspace-tab {
  min-width: 112px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  // padding: 9px 18px;
  border-radius: 999px;
  color: #a7a7b0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
  text-decoration: none;
  transition: color 0.2s ease, background-color 0.2s ease;

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: 2px;
  }

  &.active {
    background: #f4c680;
    color: #17130d;
  }
}

.history-link {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 14px;
  border: 1px solid #25252c;
  border-radius: 10px;
  color: #d8d8df;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: 2px;
  }

  svg {
    width: 19px;
    height: 19px;
  }

  &.active {
    border-color: #f4c680;
    color: #f4c680;
  }
}

.workspace-content {
  min-height: calc(100dvh - 143px);
}

.ai-creation-shell :deep(.ai-pane-scroll > .ps__rail-y) {
  width: 8px;
  right: 4px;
  // 上下各让出圆角的距离。面板是 border-radius: 18px + overflow: hidden，
  // 轨道铺满整个容器高度的话，两端会伸进圆角区域被裁掉一截，
  // 滑块看着就像被「咬」掉一块。
  // perfect-scrollbar 会读这两个 margin 来算轨道高度
  // （railYHeight = 容器高 − 上下 margin，见 perfect-scrollbar.js 的构造函数），
  // 所以这里写 18px 就等于把整条轨道从圆角里缩进来，不用改 JS。
  // 数值要和面板的 border-radius 一致，改圆角时记得同步。
  margin: 18px 0;
  border-radius: 999px;
  background: transparent !important;
  opacity: 0;
  transition: opacity 0.2s ease, background-color 0.2s ease;
}

.ai-creation-shell :deep(.ai-pane-scroll.ps--active-y:hover > .ps__rail-y),
.ai-creation-shell :deep(.ai-pane-scroll.ps--scrolling-y > .ps__rail-y) {
  opacity: 1;
}

.ai-creation-shell :deep(.ai-pane-scroll > .ps__rail-y > .ps__thumb-y) {
  width: 5px;
  right: 1px;
  border-radius: 999px;
  background: #3f3f4b !important;
  transition: width 0.2s ease, background-color 0.2s ease;
}

.ai-creation-shell :deep(.ai-pane-scroll > .ps__rail-y:hover) {
  background: rgba(255, 255, 255, 0.05) !important;
}

.ai-creation-shell :deep(.ai-pane-scroll > .ps__rail-y:hover > .ps__thumb-y) {
  width: 6px;
  background: #826efe !important;
}

@media (max-width: 1199px) {
  .create-center-back {
    width: 44px;
    padding: 0;

    span {
      display: none;
    }
  }
}

@media (max-width: 767px) {
  .ai-creation-shell {
    --app-header-height: 6.25rem;
  }

  .ai-creation-main {
    margin-left: 0;
    &:dir(rtl) {
      margin-right: 0;
    }
  }

  .ai-creation-main :deep(.top-message) {
    left: 0;
    &:dir(rtl) {
      right: 0;
    }
  }

  .workspace-header {
    gap: 8px;
    padding: 12px 10px;
  }

  .workspace-navigation {
    flex: 1;
    gap: 7px;
  }

  .workspace-tabs {
    flex: 1;
  }

  .workspace-tab {
    min-width: 0;
    flex: 1;
    padding-inline: 8px;
    font-size: 14px;
  }

  .history-link {
    width: 44px;
    flex: 0 0 44px;
    padding: 0;

    span {
      display: none;
    }
  }

  .workspace-content,
  .workspace-content :deep(.ai-workspace-empty) {
    min-height: calc(100dvh - 173px);
  }
}
</style>

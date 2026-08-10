<template>
  <div class="ai-creation-shell" :class="{ 'is-mobile': isMobile }">
    <side-menu v-model="isShowSide" />

    <div class="ai-creation-main">
      <TopMessage @showSideMenu="isShowSide = true" />

      <header class="workspace-header">
        <div class="workspace-navigation">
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

      <main class="workspace-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import TopMessage from '@/components/mine/top-message.vue'
import { useCreateCharacterDraftStore } from '@/store/createCharacterDraft'
import { useMainStore } from '@/store/main'
import { useMediaQuery } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import 'vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css'
import { getCreateCenterFlowQuery } from '@/utils/aiCreation/aiCreationModels'
import { AI_CREATION_TASKS_KEY, useAiGenerationTasks } from '@/utils/aiCreation/useAiGenerationTasks'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const isMobile = useMediaQuery('(max-width: 767px)')
const isShowSide = ref(false)
const mainStore = useMainStore()
const draftStore = useCreateCharacterDraftStore()
const { user } = storeToRefs(mainStore)
const taskManager = useAiGenerationTasks()
const flowQuery = computed(() => getCreateCenterFlowQuery(route.query))
const isCreateCenterFlow = computed(() => Boolean(flowQuery.value.draftToken))

provide(AI_CREATION_TASKS_KEY, taskManager)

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

// Own task-session hydration in the persistent parent so child route switches
// cannot replace the active user's task manager.
watch(
  () => mainStore.user?.user_id,
  userId => taskManager.handleUserChange(userId),
  { immediate: true }
)

onBeforeRouteLeave(to => {
  if (
    to.name === 'create-center' &&
    flowQuery.value.draftToken
  ) {
    draftStore.markReturning(user.value?.user_id || '', flowQuery.value.draftToken)
  }
})

onMounted(() => {
  taskManager.resumePendingPolling()
  document.addEventListener('visibilitychange', taskManager.handleVisibilityChange)
})

onBeforeUnmount(() => {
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
  padding: 9px 18px;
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

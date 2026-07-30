<template>
  <div class="ai-creation-shell" :class="{ 'is-mobile': isMobile }">
    <side-menu v-model="isShowSide" />

    <div class="ai-creation-main">
      <TopMessage class="top-message" @showSideMenu="isShowSide = true" />

      <header class="workspace-header">
        <nav class="workspace-tabs" aria-label="AI Creation">
          <router-link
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

        <router-link
          class="history-link"
          data-testid="ai-creation-history-link"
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
import { onBeforeRouteLeave, useRoute } from 'vue-router'
import { getCreateCenterFlowQuery } from './aiCreationModels.mjs'
import { AI_CREATION_TASKS_KEY, useAiGenerationTasks } from './useAiGenerationTasks'

const route = useRoute()
const { t } = useI18n()
const isMobile = useMediaQuery('(max-width: 767px)')
const isShowSide = ref(false)
const mainStore = useMainStore()
const draftStore = useCreateCharacterDraftStore()
const { user } = storeToRefs(mainStore)
const taskManager = useAiGenerationTasks()
const flowQuery = computed(() => getCreateCenterFlowQuery(route.query))

provide(AI_CREATION_TASKS_KEY, taskManager)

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
  min-height: 100dvh;
  background: #0b0b0e;
  color: #ffffff;
}

.ai-creation-main {
  min-height: 100dvh;
  margin-left: 200px;
  padding-top: 70px;
  background: #0b0b0e;
}

.top-message {
  left: 200px;
  background-color: #111116;
}

.workspace-header {
  position: sticky;
  top: 70px;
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

@media (max-width: 767px) {
  .ai-creation-main {
    margin-left: 0;
    padding-top: 100px;
  }

  .top-message {
    left: 0;
  }

  .workspace-header {
    top: 100px;
    gap: 10px;
    padding: 12px 14px;
  }

  .workspace-tabs {
    flex: 1;
  }

  .workspace-tab {
    min-width: 0;
    flex: 1;
    padding-inline: 12px;
  }

  .history-link {
    padding-inline: 10px;
  }

  .workspace-content,
  .workspace-content :deep(.ai-workspace-empty) {
    min-height: calc(100dvh - 173px);
  }
}
</style>

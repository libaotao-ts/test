import { useAiCreationStore } from '@/store/aiCreation'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { createAiGenerationTask, getAiGenerationTaskStatus } from '@/utils/api'
import { openGemsInsufficientPurchase } from '@/utils/gemsInsufficientPurchase'
import { inject, watch } from 'vue'
import { createAiGenerationTasks } from './aiGenerationTaskManager'

export const AI_CREATION_TASKS_KEY = Symbol('ai-creation-tasks')

export const useAiGenerationTasks = () => {
  const aiStore = useAiCreationStore()
  const mainStore = useMainStore()
  const settings = settingStore()
  return createAiGenerationTasks({
    aiStore,
    createTask: createAiGenerationTask,
    getTaskStatus: getAiGenerationTaskStatus,
    refreshUser: () => mainStore.updateUser(),
    settings,
    openGemsPurchase: openGemsInsufficientPurchase,
    observeGemsDialog: callback => watch(() => settings.showGemsDialog, callback)
  })
}

export const useProvidedAiGenerationTasks = () => inject(AI_CREATION_TASKS_KEY)

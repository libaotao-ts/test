import { defineStore } from 'pinia'
import pinia from '@/store'
import {
  readUserSession,
  removeUserSession,
  writeUserSession
} from './session.mjs'
import {
  createAiCreationPersistedState,
  createAiCreationUserState,
  normalizeConfigMediaType,
  normalizeTaskRecord,
  patchAiCreationTasks
} from './state.mjs'

const TASK_SCOPE = 'tasks'

const getUserId = userId => String(userId || 'guest')

const getSessionStorage = () =>
  typeof sessionStorage === 'undefined' ? null : sessionStorage

const aiCreationStoreHook = defineStore('ai-creation', {
  state: () => createAiCreationUserState('', {}),

  actions: {
    hydrateForUser(userId) {
      const activeUserId = getUserId(userId)
      if (this.activeUserId === activeUserId) return

      const stored = getSessionStorage()
      const saved = stored
        ? readUserSession(stored, TASK_SCOPE, activeUserId, { tasks: [], selectedTaskId: '' })
        : { tasks: [], selectedTaskId: '' }
      this.$patch(createAiCreationUserState(activeUserId, saved))
    },

    persist() {
      const stored = getSessionStorage()
      if (!stored || !this.activeUserId) return
      const persisted = createAiCreationPersistedState(this)
      this.tasks = persisted.tasks
      this.selectedTaskId = persisted.selectedTaskId
      writeUserSession(stored, TASK_SCOPE, this.activeUserId, persisted)
    },

    setConfig(mediaType, state, config) {
      const configMediaType = normalizeConfigMediaType(mediaType)
      if (!configMediaType) return
      this.configState[configMediaType] = state
      this[`${configMediaType}Config`] = config
    },

    addTask(task) {
      const record = normalizeTaskRecord(task)
      if (!record) return
      this.tasks.push(record)
      this.persist()
      return record
    },

    patchTask(clientId, patch) {
      this.tasks = patchAiCreationTasks(this.tasks, clientId, patch)
      this.persist()
    },

    selectTask(clientId) {
      this.selectedTaskId = this.tasks.some(task => task.clientId === clientId)
        ? clientId
        : ''
      this.persist()
    },

    clearUserSession() {
      const stored = getSessionStorage()
      if (stored && this.activeUserId) {
        removeUserSession(stored, TASK_SCOPE, this.activeUserId)
      }
      this.$patch(createAiCreationUserState('', {}))
    }
  }
})

export function useAiCreationStore() {
  return aiCreationStoreHook(pinia)
}

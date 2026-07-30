import { defineStore } from 'pinia'
import pinia from '@/store'
import {
  readUserSession,
  removeUserSession,
  writeUserSession
} from '@/store/aiCreation/session.mjs'
import {
  copyDraft,
  createDraftPersistedState,
  createDraftReturnTransition,
  hydrateDraftState
} from './state.mjs'

const DRAFT_SCOPE = 'draft'
const getUserId = userId => String(userId || 'guest')

const getSessionStorage = () =>
  typeof sessionStorage === 'undefined' ? null : sessionStorage

const createToken = () => {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

const createCharacterDraftStoreHook = defineStore('create-character-draft', {
  state: () => hydrateDraftState('', {}),

  actions: {
    hydrateForUser(userId) {
      const activeUserId = getUserId(userId)
      if (this.activeUserId === activeUserId) return

      const stored = getSessionStorage()
      const saved = stored
        ? readUserSession(stored, DRAFT_SCOPE, activeUserId, {})
        : {}
      this.$patch(hydrateDraftState(activeUserId, saved))
    },

    persist() {
      const stored = getSessionStorage()
      if (!stored || !this.activeUserId) return
      const persisted = createDraftPersistedState(this)
      this.$patch(persisted)
      writeUserSession(stored, DRAFT_SCOPE, this.activeUserId, persisted)
    },

    saveDraft(userId, draft) {
      this.hydrateForUser(userId)
      this.token = createToken()
      this.draft = copyDraft(draft)
      this.selectedGeneration = null
      this.pendingReturnToken = ''
      this.persist()
      return this.token
    },

    markReturning(userId, token) {
      this.hydrateForUser(userId)
      if (this.token !== token) return
      this.pendingReturnToken = token
      this.persist()
    },

    setSelectedGeneration(userId, token, result) {
      this.hydrateForUser(userId)
      if (this.token !== token) return
      this.selectedGeneration = createDraftPersistedState({ selectedGeneration: result }).selectedGeneration
      this.persist()
    },

    takeReturnContext(userId) {
      this.hydrateForUser(userId)
      const transition = createDraftReturnTransition(this)
      this.$patch(transition.state)
      this.persist()
      return transition.context
    },

    clearDraft(userId) {
      this.hydrateForUser(userId)
      const stored = getSessionStorage()
      if (stored) removeUserSession(stored, DRAFT_SCOPE, this.activeUserId)
      this.$patch(hydrateDraftState(this.activeUserId, {}))
    }
  }
})

export function useCreateCharacterDraftStore() {
  return createCharacterDraftStoreHook(pinia)
}

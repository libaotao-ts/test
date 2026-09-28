import { defineStore } from 'pinia'
import pinia from '@/store'
import {
  makeSessionKey,
  readUserSession,
  removeUserSession,
  writeUserSession
} from './session'
import {
  createAiCreationPersistedState,
  createAiCreationUserState,
  normalizeCharacterMediaTargets,
  normalizeConfigMediaType,
  normalizeReferenceReuse,
  normalizeReferenceUploads,
  normalizeTaskRecord,
  patchAiCreationTasks
} from './state'
import { TASK_STATUS } from '@/utils/aiCreation/aiCreationModels'

const TASK_SCOPE = 'tasks'
const TEMP_CACHE_KEY = 'ai_creation_temp_cache'

const getUserId = userId => String(userId || 'guest')

const getPersistentStorage = () =>
  typeof localStorage === 'undefined' ? null : localStorage

const saveTempCache = data => {
  try {
    localStorage.setItem(TEMP_CACHE_KEY, JSON.stringify(data))
  } catch {}
}

const getTempCache = () => {
  try {
    const d = localStorage.getItem(TEMP_CACHE_KEY)
    return d ? JSON.parse(d) : null
  } catch {
    return null
  }
}

const clearTempCache = () => {
  try {
    localStorage.removeItem(TEMP_CACHE_KEY)
  } catch {}
}

const getLegacySessionStorage = () =>
  typeof sessionStorage === 'undefined' ? null : sessionStorage

const hasStoredUserState = (storage, userId) => {
  if (!storage) return false
  try {
    return storage.getItem(makeSessionKey(TASK_SCOPE, userId)) !== null
  } catch {
    return false
  }
}

// 优先读取跨浏览器会话缓存；首次升级时兼容并迁移旧 sessionStorage 数据。
const getSavedUserState = userId => {
  const fallback = {
    tasks: [],
    selectedTaskId: '',
    referenceUploads: { image: [], video: [] }
  }
  const persistentStorage = getPersistentStorage()
  if (hasStoredUserState(persistentStorage, userId)) {
    return readUserSession(persistentStorage, TASK_SCOPE, userId, fallback)
  }

  const legacyStorage = getLegacySessionStorage()
  if (!hasStoredUserState(legacyStorage, userId)) return fallback

  const saved = readUserSession(legacyStorage, TASK_SCOPE, userId, fallback)
  if (persistentStorage) {
    // 升级后迁移当前会话任务，避免用户刷新时丢失尚未写入服务端的视频记录。
    writeUserSession(persistentStorage, TASK_SCOPE, userId, saved)
    removeUserSession(legacyStorage, TASK_SCOPE, userId)
  }
  return saved
}

const normalizePromptReuse = (mediaType, prompt) => {
  const normalizedMediaType = normalizeConfigMediaType(mediaType)
  const normalizedPrompt = typeof prompt === 'string'
    ? prompt.trim().slice(0, 1500)
    : ''
  return normalizedMediaType && normalizedPrompt
    ? { mediaType: normalizedMediaType, prompt: normalizedPrompt }
    : null
}

const aiCreationStoreHook = defineStore('ai-creation', {
  state: () => createAiCreationUserState('', {}),

  actions: {
    hydrateForUser(userId) {
      const activeUserId = getUserId(userId)
      const prevUserId = this.activeUserId
      if (prevUserId === activeUserId) return

      const saved = getSavedUserState(activeUserId)
      this.$patch(createAiCreationUserState(activeUserId, saved))

      // ✅ 登录后恢复临时输入（仅从 guest -> 登录态）
      if (prevUserId === 'guest' && activeUserId !== 'guest') {
        const cache = getTempCache()
        if (cache?.prompt && cache?.mediaType) {
          this.pendingPromptReuse = normalizePromptReuse(
            cache.mediaType,
            cache.prompt
          )
        }
        clearTempCache()
      }
    },

    persist() {
      const stored = getPersistentStorage()
      if (!stored || !this.activeUserId) return
      // 写入前统一做字段归一化和终态任务裁剪，避免长期使用后缓存无限增长。
      const persisted = createAiCreationPersistedState(this)
      this.tasks = persisted.tasks
      this.selectedTaskId = persisted.selectedTaskId
      this.referenceUploads = persisted.referenceUploads
      this.pendingReferenceReuse = persisted.pendingReferenceReuse
      this.pendingCharacterMediaTargets = persisted.pendingCharacterMediaTargets
      writeUserSession(stored, TASK_SCOPE, this.activeUserId, persisted)
    },

    setConfig(mediaType, state, config, cacheKey = '') {
      const configMediaType = normalizeConfigMediaType(mediaType)
      if (!configMediaType) return
      // 缓存键绑定用户与语言，页面切换时可复用，同时阻止跨作用域读取旧配置。
      this.configState[configMediaType] = state
      this[`${configMediaType}Config`] = config
      this.configCacheKeys[configMediaType] = String(cacheKey || '')
    },

    setQuickImageTemplates(state, templates, cacheKey = '') {
      this.quickImageTemplatesState = state
      this.quickImageTemplates = Array.isArray(templates) ? templates : []
      this.quickImageTemplatesCacheKey = String(cacheKey || '')
    },

    setReferenceUploads(mediaType, urls) {
      const configMediaType = normalizeConfigMediaType(mediaType)
      if (!configMediaType) return
      this.referenceUploads = normalizeReferenceUploads({
        ...this.referenceUploads,
        [configMediaType]: urls
      })
      this.persist()
    },

    /**
     * 角色主页「自定义」带过来的参考图：立刻写进工作区槽位展示，同时记住来源，
     * 等离开 AI Creation 时用 clearReusedReference 撤回（用户手动改过就不撤回）。
     */
    queueReferenceReuse(mediaType, url) {
      const reused = normalizeReferenceReuse({ mediaType, url })
      this.pendingReferenceReuse = reused
      if (!reused) {
        this.persist()
        return ''
      }
      this.setReferenceUploads(reused.mediaType, [reused.url])
      return reused.url
    },

    // 仅清理本次自动带入且未被用户替换 / 删除的那张参考图，其余情况只丢掉标记。
    clearReusedReference() {
      const pending = normalizeReferenceReuse(this.pendingReferenceReuse)
      // 生成中的任务还在用这张参考图，先保留；等任务结束后再次离开 AI Creation 时再撤回
      const hasActiveTask = this.tasks.some(task =>
        [TASK_STATUS.SUBMITTING, TASK_STATUS.PROCESSING].includes(task.status)
      )
      if (hasActiveTask) return

      this.pendingReferenceReuse = null
      this.persist()
      if (!pending) return
      const current = Array.isArray(this.referenceUploads?.[pending.mediaType])
        ? this.referenceUploads[pending.mediaType]
        : []
      if (current.length !== 1 || current[0] !== pending.url) return
      this.setReferenceUploads(pending.mediaType, [])
    },

    /**
     * 角色主页「自定义」进入工作区时登记生成归属：
     * 这次流程里生成的图片 / 视频要补写进该角色的本地媒体记录（角色主页的图片 / 视频列表）。
     *
     * 是追加而不是覆盖：连续给多个角色点「自定义」时，先来的那一单不能因为后一次
     * 登记而丢掉归属（原来的单槽位实现就会丢）。
     */
    queueCharacterMediaTarget(target) {
      this.pendingCharacterMediaTargets = normalizeCharacterMediaTargets([
        ...(Array.isArray(this.pendingCharacterMediaTargets) ? this.pendingCharacterMediaTargets : []),
        target
      ])
      this.persist()
    },

    // 离开 AI Creation 时撤销归属；还有生成中的任务就先保留，等任务结束再次离开时再撤销。
    clearCharacterMediaTarget() {
      const hasActiveTask = this.tasks.some(task =>
        [TASK_STATUS.SUBMITTING, TASK_STATUS.PROCESSING].includes(task.status)
      )
      if (hasActiveTask) return

      this.pendingCharacterMediaTargets = []
      this.persist()
    },

    // History 首屏只做当前用户运行时缓存；切换用户时由 createAiCreationUserState 自动清空。
    setHistoryFirstPageCache(items, hasMore) {
      this.historyFirstPageCache = {
        loaded: true,
        items: (Array.isArray(items) ? items : []).map(item => ({ ...item })),
        hasMore: Boolean(hasMore)
      }
    },

    addTask(task) {
      const record = normalizeTaskRecord(task)
      if (!record) return

      // 按 clientId 幂等：同一个任务重复写入时复用已有记录。
      // 否则会插入重复卡片，并占满终态裁剪额度
      //（每种媒体只保留最近 N 条），把其他有效记录挤出去。
      const existing = record.clientId
        ? this.tasks.find(item => item.clientId === record.clientId)
        : null
      if (existing) return existing

      this.tasks.push(record)
      // ✅ 在点击 generate（创建任务）时缓存一次（未登录）
      if (this.activeUserId === 'guest') {
        const cache = normalizePromptReuse(record.mediaType, record.prompt)
        if (cache) saveTempCache(cache)
      }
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

    queuePromptReuse(mediaType, prompt) {
      this.pendingPromptReuse = normalizePromptReuse(mediaType, prompt)
    },

    consumePromptReuse(mediaType) {
      const normalizedMediaType = normalizeConfigMediaType(mediaType)
      if (
        !normalizedMediaType ||
        this.pendingPromptReuse?.mediaType !== normalizedMediaType
      ) {
        return ''
      }
      const prompt = this.pendingPromptReuse.prompt
      this.pendingPromptReuse = null
      return prompt
    },

    clearUserSession() {
      if (this.activeUserId) {
        const persistentStorage = getPersistentStorage()
        const legacyStorage = getLegacySessionStorage()
        if (persistentStorage) removeUserSession(persistentStorage, TASK_SCOPE, this.activeUserId)
        if (legacyStorage) removeUserSession(legacyStorage, TASK_SCOPE, this.activeUserId)
      }
      this.$patch(createAiCreationUserState('', {}))
    }
  }
})

export function useAiCreationStore() {
  return aiCreationStoreHook(pinia)
}

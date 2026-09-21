import { TASK_STATUS, createTaskRecord } from '@/utils/aiCreation/aiCreationModels'
import { copySessionValue, normalizeRemoteMediaUrl } from './session'

export const TERMINAL_TASK_CACHE_LIMIT_PER_MEDIA = 20

const ACTIVE_TASK_STATUSES = new Set([
  TASK_STATUS.SUBMITTING,
  TASK_STATUS.PROCESSING
])
const REFERENCE_UPLOAD_LIMITS = Object.freeze({ image: 1, video: 2 })

export const TASK_FIELDS = Object.freeze([
  'clientId',
  'taskId',
  'mediaType',
  'status',
  'progress',
  'requestSnapshot',
  'resultUrl',
  'posterUrl',
  'errorKind',
  'createdAt',
  'completedAt'
])

const emptyTaskState = () => ({
  activeUserId: '',
  imageConfig: null,
  videoConfig: null,
  configState: { image: 'idle', video: 'idle' },
  configCacheKeys: { image: '', video: '' },
  quickImageTemplates: [],
  quickImageTemplatesState: 'idle',
  quickImageTemplatesCacheKey: '',
  referenceUploads: { image: [], video: [] },
  historyFirstPageCache: { loaded: false, items: [], hasMore: true },
  tasks: [],
  selectedTaskId: '',
  pendingPromptReuse: null,
  // 角色主页「自定义」自动带入工作区的参考图，离开 AI Creation 后需要撤回
  pendingReferenceReuse: null
})

export const normalizeConfigMediaType = mediaType => ({
  image: 'image',
  oc_image: 'image',
  video: 'video',
  oc_video: 'video'
})[mediaType] || ''

const readText = (value, fallback = '') =>
  typeof value === 'string' ? copySessionValue(value) : fallback

const readNumber = (value, fallback = null) =>
  Number.isFinite(value) ? value : fallback

export const normalizeTaskRecord = task => {
  if (!task || typeof task !== 'object') return null
  const clientId = readText(task.clientId)
  const mediaType = readText(task.mediaType)
  if (!clientId || !mediaType) return null

  const createdAt = readNumber(task.createdAt, Date.now())
  const record = createTaskRecord({
    clientId,
    mediaType,
    requestSnapshot: task.requestSnapshot,
    posterUrl: normalizeRemoteMediaUrl(task.posterUrl),
    now: createdAt
  })
  return {
    clientId: record.clientId,
    taskId: readText(task.taskId),
    mediaType: record.mediaType,
    status: readText(task.status, record.status),
    progress: readNumber(task.progress),
    requestSnapshot: record.requestSnapshot,
    resultUrl: normalizeRemoteMediaUrl(task.resultUrl),
    posterUrl: record.posterUrl,
    errorKind: readText(task.errorKind),
    createdAt: record.createdAt,
    completedAt: readNumber(task.completedAt)
  }
}

export const normalizeTaskRecords = tasks =>
  (Array.isArray(tasks) ? tasks : []).flatMap(task => {
    try {
      const normalized = normalizeTaskRecord(task)
      return normalized ? [normalized] : []
    } catch {
      return []
    }
  })

// 仅持久化成功的远端 URL，并按 Image/Video 的产品上限去重裁剪。
export const normalizeReferenceUploads = referenceUploads =>
  Object.fromEntries(
    Object.entries(REFERENCE_UPLOAD_LIMITS).map(([mediaType, limit]) => {
      const urls = (Array.isArray(referenceUploads?.[mediaType]) ? referenceUploads[mediaType] : [])
        .map(normalizeRemoteMediaUrl)
        .filter(Boolean)
      return [mediaType, [...new Set(urls)].slice(0, limit)]
    })
  )

// 自动带入的参考图只认远程 http(s) 地址，非法值直接丢弃，避免污染工作区状态。
export const normalizeReferenceReuse = value => {
  const mediaType = normalizeConfigMediaType(value?.mediaType)
  const [url] = mediaType
    ? normalizeReferenceUploads({ [mediaType]: [value?.url] })[mediaType]
    : []
  return mediaType && url ? { mediaType, url } : null
}

// 活跃任务全部保留；每种媒体只缓存最近的终态任务作为服务端历史尚未同步时的兜底。
export const pruneAiCreationTasksForSession = tasks => {
  const normalizedTasks = normalizeTaskRecords(tasks)
  const retainedClientIds = new Set()
  const terminalTasksByMedia = new Map()

  for (const task of normalizedTasks) {
    if (ACTIVE_TASK_STATUSES.has(task.status)) {
      retainedClientIds.add(task.clientId)
      continue
    }
    const mediaTasks = terminalTasksByMedia.get(task.mediaType) || []
    mediaTasks.push(task)
    terminalTasksByMedia.set(task.mediaType, mediaTasks)
  }

  for (const mediaTasks of terminalTasksByMedia.values()) {
    mediaTasks
      .sort((left, right) =>
        (right.completedAt || right.createdAt) - (left.completedAt || left.createdAt)
      )
      .slice(0, TERMINAL_TASK_CACHE_LIMIT_PER_MEDIA)
      .forEach(task => retainedClientIds.add(task.clientId))
  }

  // 保留原任务顺序，只裁剪每种媒体最旧的终态记录；活跃轮询任务永不淘汰。
  return normalizedTasks.filter(task => retainedClientIds.has(task.clientId))
}

// 生成可安全写入 Storage 的最小用户态，避免把运行时配置和临时交互状态持久化。
export const createAiCreationPersistedState = state => {
  const tasks = pruneAiCreationTasksForSession(state?.tasks)
  const selectedTaskId = tasks.some(task => task.clientId === state?.selectedTaskId)
    ? state.selectedTaskId
    : ''
  return {
    tasks,
    selectedTaskId,
    referenceUploads: normalizeReferenceUploads(state?.referenceUploads),
    // 标记需要跨刷新保留，否则刷新后再离开 AI Creation 就撤不回带进来的参考图。
    pendingReferenceReuse: normalizeReferenceReuse(state?.pendingReferenceReuse)
  }
}

// 重载后只有携带服务端 taskId 的处理中任务能够续查；提交中任务无法安全重放，直接丢弃以避免永久生成或重复扣费。
export const restoreAiCreationTasksForSession = tasks =>
  normalizeTaskRecords(tasks).filter(task =>
    task.status !== TASK_STATUS.SUBMITTING &&
    (task.status !== TASK_STATUS.PROCESSING || Boolean(task.taskId))
  )

export const createAiCreationUserState = (userId, savedState) => {
  const persisted = createAiCreationPersistedState(savedState)
  const tasks = restoreAiCreationTasksForSession(persisted.tasks)
  const selectedTaskId = tasks.some(task => task.clientId === persisted.selectedTaskId)
    ? persisted.selectedTaskId
    : ''

  return {
    ...emptyTaskState(),
    activeUserId: userId === '' ? '' : String(userId || 'guest'),
    ...persisted,
    tasks,
    selectedTaskId
  }
}

export const patchAiCreationTasks = (tasks, clientId, patch) => {
  const index = tasks.findIndex(task => task.clientId === clientId)
  if (index < 0) return tasks
  const current = tasks[index]
  const allowedPatch = Object.fromEntries(
    TASK_FIELDS
      .filter(field => Object.prototype.hasOwnProperty.call(patch || {}, field))
      .map(field => [field, patch[field]])
  )
  const next = normalizeTaskRecord({
    ...current,
    ...allowedPatch,
    clientId: current.clientId,
    mediaType: current.mediaType
  })
  if (!next) throw new TypeError('AI Creation task must include clientId and mediaType')
  return tasks.map((task, taskIndex) => taskIndex === index ? next : task)
}

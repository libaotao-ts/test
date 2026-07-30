import { createTaskRecord } from '../../views/frontend/pages/ai-creation/aiCreationModels.mjs'
import { copySessionValue, normalizeRemoteMediaUrl } from './session.mjs'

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
  tasks: [],
  selectedTaskId: ''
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

export const createAiCreationPersistedState = state => {
  const tasks = normalizeTaskRecords(state?.tasks)
  const selectedTaskId = tasks.some(task => task.clientId === state?.selectedTaskId)
    ? state.selectedTaskId
    : ''
  return { tasks, selectedTaskId }
}

export const createAiCreationUserState = (userId, savedState) => ({
  ...emptyTaskState(),
  activeUserId: userId === '' ? '' : String(userId || 'guest'),
  ...createAiCreationPersistedState(savedState)
})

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

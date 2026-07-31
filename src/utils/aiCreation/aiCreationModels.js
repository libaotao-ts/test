import { normalizeRemoteMediaUrl } from '@/store/aiCreation/session'

export const MEDIA_TYPE = Object.freeze({
  IMAGE: 'oc_image',
  VIDEO: 'oc_video'
})

export const PREVIEW_SCALE = Object.freeze({
  MIN: 1,
  MAX: 4,
  STEP: 0.25,
  DOUBLE_TAP: 2
})

export const clampPreviewScale = value => {
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) return PREVIEW_SCALE.MIN
  return Math.min(
    PREVIEW_SCALE.MAX,
    Math.max(PREVIEW_SCALE.MIN, Math.round(numericValue * 100) / 100)
  )
}

export const resolvePreviewPrompt = (source = {}, maxLength = 1500) => {
  const safeMaxLength = Number.isFinite(Number(maxLength))
    ? Math.max(0, Math.floor(Number(maxLength)))
    : 1500
  const candidates = [
    source?.requestSnapshot?.description,
    source?.prompt,
    source?.description
  ]

  for (const candidate of candidates) {
    if (typeof candidate !== 'string') continue
    const prompt = candidate.trim()
    if (prompt) return prompt.slice(0, safeMaxLength)
  }
  return ''
}

export const TASK_STATUS = Object.freeze({
  SUBMITTING: 'submitting',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  POLLING_INTERRUPTED: 'polling_interrupted'
})

export const getConcurrencyLimit = mediaType =>
  mediaType === MEDIA_TYPE.IMAGE ? 5 : 3

export const getCreateCenterFlowQuery = query => {
  const draftToken = query?.draftToken
  if (
    query?.source !== 'create-center' ||
    typeof draftToken !== 'string' ||
    !draftToken.trim()
  ) {
    return {}
  }
  return {
    source: 'create-center',
    draftToken: draftToken.trim()
  }
}

export const countActiveTasks = (tasks, mediaType) =>
  tasks.filter(task =>
    task.mediaType === mediaType &&
    [TASK_STATUS.SUBMITTING, TASK_STATUS.PROCESSING].includes(task.status)
  ).length

const firstRemoteUrl = values => {
  for (const value of values) {
    if (Array.isArray(value)) {
      const nested = firstRemoteUrl(value)
      if (nested) return nested
    } else {
      const url = normalizeRemoteMediaUrl(value)
      if (url) return url
    }
  }
  return ''
}

export const normalizeMediaUrl = (payload = {}, mediaType) =>
  mediaType === MEDIA_TYPE.VIDEO
    ? firstRemoteUrl([payload.video, payload.url, payload.mp4])
    : firstRemoteUrl([payload.image, payload.url, payload.video, payload.mp4])

export const normalizePosterUrl = (payload = {}, request = {}) =>
  firstRemoteUrl([
    payload.poster,
    payload.cover,
    payload.thumbnail,
    payload.default_image,
    payload.defaultImage,
    request.poster,
    request.cover,
    request.image
  ])

export const normalizeTaskResponse = (payload = {}, mediaType) => {
  const resultUrl = normalizeMediaUrl(payload, mediaType)
  const completed = payload.status === 'completed' || payload.code === 200
  const failed = payload.status === 'failed' || payload.code === 400 || payload.code === 500
  const progress = Number.isFinite(payload.progress)
    ? Math.max(0, Math.min(100, payload.progress))
    : null

  if (completed && resultUrl) {
    return { status: TASK_STATUS.COMPLETED, progress: 100, resultUrl }
  }
  if (failed) {
    return { status: TASK_STATUS.FAILED, progress, resultUrl: '' }
  }
  return { status: TASK_STATUS.PROCESSING, progress, resultUrl: '' }
}

export const normalizeHistoryPage = (payload = {}) => {
  const items = Array.isArray(payload)
    ? payload
    : payload.images || payload.list || payload.data || []
  return {
    items: Array.isArray(items) ? items : [],
    hasMore: Array.isArray(payload) ? payload.length > 0 : payload.hasMore ?? items.length > 0
  }
}

const normalizeHistoryIdentifier = value =>
  value === undefined || value === null ? '' : String(value).trim()

const isVideoMediaUrl = value => /\.mp4(?:[?#]|$)/i.test(value)

export const normalizeHistoryCard = (payload = {}) => {
  const taskId = normalizeHistoryIdentifier(payload.taskId ?? payload.task_id)
  const id = normalizeHistoryIdentifier(payload.id)
  const videoUrl = normalizeMediaUrl(payload, MEDIA_TYPE.VIDEO)
  const mediaType =
    (typeof payload.type === 'string' && payload.type.toLowerCase().includes('video')) ||
    isVideoMediaUrl(videoUrl)
      ? MEDIA_TYPE.VIDEO
      : MEDIA_TYPE.IMAGE
  const resultUrl = mediaType === MEDIA_TYPE.VIDEO
    ? (isVideoMediaUrl(videoUrl) ? videoUrl : '')
    : normalizeMediaUrl(payload, MEDIA_TYPE.IMAGE)
  const stableKey = getHistoryCardKey({ taskId, id, resultUrl })
  if (!stableKey) return null

  return {
    clientId: `history-${encodeURIComponent(stableKey)}`,
    taskId,
    id,
    mediaType,
    resultUrl,
    posterUrl: normalizePosterUrl(payload),
    prompt: resolvePreviewPrompt(payload)
  }
}

export const getHistoryCardAliases = card => {
  const aliases = []
  const taskId = normalizeHistoryIdentifier(card?.taskId)
  if (taskId) aliases.push(`task:${taskId}`)
  const id = normalizeHistoryIdentifier(card?.id)
  if (id) aliases.push(`id:${id}`)
  const mediaUrl = normalizeRemoteMediaUrl(card?.resultUrl)
  if (mediaUrl) aliases.push(`url:${mediaUrl}`)
  return aliases
}

const getHistoryCardKey = card => getHistoryCardAliases(card)[0] || ''

export const mergeHistoryCards = (existing = [], incoming = []) => {
  const seen = new Set()
  const merged = []

  for (const card of [...existing, ...incoming]) {
    const aliases = getHistoryCardAliases(card)
    if (aliases.some(alias => seen.has(alias))) continue
    aliases.forEach(alias => seen.add(alias))
    merged.push(card)
  }
  return merged
}

export const resolveHistoryPage = (state = {}, page = {}, pageNumber = 1) => {
  const pageItems = Array.isArray(page.items) ? page.items : []
  const items = pageNumber === 1
    ? mergeHistoryCards([], pageItems)
    : mergeHistoryCards(Array.isArray(state.items) ? state.items : [], pageItems)
  return {
    items,
    currentPage: pageNumber,
    hasMore: Boolean(page.hasMore),
    pageState: items.length ? 'success' : 'empty',
    loadMoreError: false
  }
}

export const resolveHistoryLoadFailure = (state = {}, isFirstPage) => {
  const hasItems = Array.isArray(state.items) && state.items.length > 0
  if (isFirstPage && !hasItems) {
    return { ...state, pageState: 'error', loadMoreError: false }
  }
  return {
    ...state,
    pageState: isFirstPage ? 'success' : state.pageState,
    loadMoreError: !isFirstPage
  }
}

export const classifyPollingError = (error, consecutiveErrors) => {
  const status = error?.response?.status
  if (Number.isFinite(status) && status >= 400 && status < 500) {
    return { shouldContinue: false, errorKind: 'client_error' }
  }
  if (consecutiveErrors >= 3) {
    return { shouldContinue: false, errorKind: 'polling_interrupted' }
  }
  return { shouldContinue: true, errorKind: 'temporary' }
}

const isLocalPreviewUrl = value => /^(?:data|blob|file):/i.test(value.trim())

// 任务快照会写入会话存储，不能包含 Blob、循环引用或仅当前页面有效的预览地址。
const copyPersistableSnapshot = (value, seen = new WeakSet()) => {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    if (typeof value === 'string' && isLocalPreviewUrl(value)) {
      throw new TypeError('requestSnapshot cannot contain local preview data')
    }
    return value
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new TypeError('requestSnapshot must contain only JSON-safe plain values')
    }
    return value
  }
  if (typeof value !== 'object') {
    throw new TypeError('requestSnapshot must contain only JSON-safe plain values')
  }
  if (seen.has(value)) {
    throw new TypeError('requestSnapshot must contain only JSON-safe plain values')
  }
  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    throw new TypeError('requestSnapshot must contain only JSON-safe plain values')
  }

  seen.add(value)
  if (Array.isArray(value)) {
    const copy = value.map(item => copyPersistableSnapshot(item, seen))
    seen.delete(value)
    return copy
  }

  const prototype = Object.getPrototypeOf(value)
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError('requestSnapshot must contain only JSON-safe plain values')
  }
  const copy = Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, copyPersistableSnapshot(item, seen)])
  )
  seen.delete(value)
  return copy
}

const normalizePersistentPosterUrl = posterUrl => {
  if (posterUrl === undefined || posterUrl === null || posterUrl === '') return ''
  if (typeof posterUrl !== 'string') {
    throw new TypeError('posterUrl must be a remote HTTP(S) URL')
  }
  const url = normalizeRemoteMediaUrl(posterUrl)
  if (url) return url
  throw new TypeError('posterUrl must be a remote HTTP(S) URL')
}

export const createTaskRecord = ({ clientId, mediaType, requestSnapshot = {}, posterUrl = '', now = Date.now() }) => ({
  clientId,
  taskId: '',
  mediaType,
  status: TASK_STATUS.SUBMITTING,
  progress: null,
  requestSnapshot: copyPersistableSnapshot(requestSnapshot),
  resultUrl: '',
  posterUrl: normalizePersistentPosterUrl(posterUrl),
  errorKind: '',
  createdAt: now,
  completedAt: null
})

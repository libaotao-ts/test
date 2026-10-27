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

// 返回副本而非原地排序，保证 Gallery 展示顺序不会反向修改 Store。
export const sortGenerationTasksNewestFirst = tasks =>
  [...(Array.isArray(tasks) ? tasks : [])].sort((left, right) =>
    Number(right?.createdAt || 0) - Number(left?.createdAt || 0)
  )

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

// 拍平嵌套数组后收集全部合法远端地址（用于「封面是不是参考图」这类包含判断）。
// 深度给到 3：外层包装 + 参考图数组 + 偶发的再包一层，都要能挖到。
const collectRemoteUrls = (value, depth = 3) => {
  if (depth < 0 || value === undefined || value === null) return []
  if (Array.isArray(value)) return value.flatMap(item => collectRemoteUrls(item, depth - 1))
  const url = normalizeRemoteMediaUrl(value)
  return url ? [url] : []
}

/**
 * 候选链里不能出现 request.image / payload.requestSnapshot?.image：
 * 视频请求只带 image、不带 cover（见 buildAiVideoRequest），一旦把参考图算成封面，
 * 工作区里所有视频卡片都会显示同一张参考图。
 * 图片请求同时带 cover 和 image（AiImageWorkspace.vue 的 cover: referenceUrl），
 * 去掉 image 不影响「生成中显示参考图占位」。
 */
export const normalizePosterUrl = (payload = {}, request = {}) =>
  firstRemoteUrl([
    payload.poster,
    payload.static_cover,
    payload.staticCover,
    payload.thumbnail,
    payload.cover,
    payload.default_image,
    payload.defaultImage,
    request.poster,
    request.static_cover,
    request.cover,
    payload.requestSnapshot?.poster,
    payload.requestSnapshot?.static_cover,
    payload.requestSnapshot?.cover
  ])

// 同源同路径：签名 URL 每次读取都会换 exp / 签名，只有 origin + pathname 是稳定身份。
const mediaResourcePath = value => {
  try {
    const url = new URL(value)
    return `${url.origin}${url.pathname}`
  } catch {
    return ''
  }
}

// 签名 URL 一定带 exp / sig / signature / token 之类的查询参数（口径见 signedMediaUrl.js）。
// 只有这类地址才存在「后端重新签发 → 同源同路径、查询串不同」的情况；
// requestSnapshot.cover 之类可能只是普通兜底地址，不能拿来做同源同路径比对。
const SIGNED_MEDIA_URL_PATTERN = /[?&](?:sig|exp|signature|token)=/i
const isSignedMediaUrl = value => SIGNED_MEDIA_URL_PATTERN.test(String(value || ''))

/**
 * 视频封面是不是「发起生成时带的参考图」。
 *
 * 旧版本把 request.image / requestSnapshot.image 放进了 normalizePosterUrl 的候选链，
 * 于是本地已持久化的视频任务 posterUrl 可能就是参考图。这类值不是这条视频的封面，
 * 加载时需要清掉，否则整列视频会一直显示同一张参考图。
 *
 * 只比对完整地址会漏掉「同一张图换了签名」：角色主页「让他动起来」带进来的参考图是带
 * exp 的签名地址，后端存下来再读出来会重新签发（同源同路径、查询串不同），于是这类
 * 影片的封面会留下来 —— 表现为只有从角色页生成的影片会闪出那张角色大图。
 * 签名/有效期只体现在查询串里，路径才是图片本身的身份，所以这里同时比对同源同路径。
 */
export const isReferenceImagePoster = (posterUrl, requestSnapshot = {}) => {
  const poster = normalizeRemoteMediaUrl(posterUrl)
  if (!poster) return false
  const references = collectRemoteUrls([requestSnapshot?.image, requestSnapshot?.cover])
  if (references.includes(poster)) return true

  const posterPath = mediaResourcePath(poster)
  if (!posterPath) return false
  // 只对确认是签名地址的参考图做同源同路径比对：签名地址续期后会换 exp，只有 path 稳定。
  // 非签名地址按完整地址比对即可，否则真实封面与某张兜底图恰好同路径时会被误判成参考图而清空。
  return references.some(reference =>
    isSignedMediaUrl(reference) && mediaResourcePath(reference) === posterPath
  )
}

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

const isVideoMediaUrl = value => /\.(?:mp4|mov|webm|avi|mkv|m4v)(?:[?#]|$)/i.test(value)

// 历史接口字段与生成轮询不同，兼容 cover/src/video_url，且允许无扩展名的签名视频 URL。
const normalizeHistoryMediaUrl = (payload = {}, mediaType) =>
  mediaType === MEDIA_TYPE.VIDEO
    ? firstRemoteUrl([
      payload.video_url,
      payload.video,
      payload.mp4,
      payload.url,
      payload.src,
      payload.cover
    ])
    : firstRemoteUrl([
      payload.image,
      payload.cover,
      payload.src,
      payload.url,
      payload.video_url,
      payload.video,
      payload.mp4
    ])

export const normalizeHistoryCard = (payload = {}) => {
  const taskId = normalizeHistoryIdentifier(payload.taskId ?? payload.task_id)
  const id = normalizeHistoryIdentifier(payload.id)
  const videoUrl = normalizeHistoryMediaUrl(payload, MEDIA_TYPE.VIDEO)
  const hasExplicitVideoType =
    typeof payload.type === 'string' && payload.type.toLowerCase().includes('video')
  const hasExplicitVideoUrl = Boolean(firstRemoteUrl([
    payload.video_url,
    payload.video,
    payload.mp4
  ]))
  const mediaType =
    hasExplicitVideoType || hasExplicitVideoUrl || isVideoMediaUrl(videoUrl)
      ? MEDIA_TYPE.VIDEO
      : MEDIA_TYPE.IMAGE
  const resultUrl = mediaType === MEDIA_TYPE.VIDEO
    ? videoUrl
    : normalizeHistoryMediaUrl(payload, MEDIA_TYPE.IMAGE)
  const posterUrl = normalizePosterUrl(payload)
  const stableKey = getHistoryCardKey({ taskId, id, resultUrl })
  if (!stableKey) return null

  return {
    clientId: `history-${encodeURIComponent(stableKey)}`,
    taskId,
    id,
    mediaType,
    resultUrl,
    // 部分历史视频把视频本身放在 cover；它不能作为 <video poster> 图片使用。
    posterUrl: mediaType === MEDIA_TYPE.VIDEO && posterUrl === resultUrl ? '' : posterUrl,
    prompt: resolvePreviewPrompt(payload),
    ...(payload.paid === undefined ? {} : { paid: payload.paid })
  }
}

// 把本地已完成任务转成与服务端历史一致的卡片结构，供 History 合并去重。
export const normalizeCompletedTaskHistoryCard = task => {
  if (task?.status !== TASK_STATUS.COMPLETED) return null
  const resultUrl = normalizeRemoteMediaUrl(task.resultUrl)
  if (!resultUrl) return null

  // 明确标记生成结果类型，避免图片任务的参考图 poster 被当成历史结果优先展示。
  const resultField = task.mediaType === MEDIA_TYPE.VIDEO
    ? { video: resultUrl }
    : { image: resultUrl }
  const card = normalizeHistoryCard({
    taskId: task.taskId,
    type: task.mediaType,
    ...resultField,
    cover: task.posterUrl,
    requestSnapshot: task.requestSnapshot
  })
  if (!card) return null
  // 排序时间统一取「完成时间，缺失时回落到创建时间」，与 store 持久化（state.js）、
  // 角色媒体同步（characterMediaEntries.js）的口径一致。
  // normalizeHistoryCard 不返回这个字段，所以在外面补上；缺了它调用方只能按 completedAt 排，
  // 旧记录 completedAt 为 null 时会被当成 0 沉到列表末尾。
  card.createdAt = Number(task.completedAt || task.createdAt || 0)
  return card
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

// 相同 taskId 直接命中；taskId 不一致时仍要比较媒体地址。
// 聊天自动生图可能用消息 id 当本地 taskId，服务端历史则返回生成任务 id，
// 两边 ID 不同但指向同一张图片时必须继续按 URL / 签名资源路径去重。
const isSameHistoryTaskAcrossSources = (localCard, remoteCard) => {
  const localTaskId = normalizeHistoryIdentifier(localCard?.taskId)
  const remoteTaskId = normalizeHistoryIdentifier(remoteCard?.taskId)
  if (localTaskId && remoteTaskId && localTaskId === remoteTaskId) return true

  const localUrl = normalizeRemoteMediaUrl(localCard?.resultUrl)
  const remoteUrl = normalizeRemoteMediaUrl(remoteCard?.resultUrl)
  if (!localUrl || !remoteUrl) return false
  if (localUrl === remoteUrl) return true

  // 聊天页本地记录和历史接口返回的可能是同一张图的不同签名 URL，
  // exp / sig 变化后完整 URL 不再相等，但 origin + pathname 仍然相同。
  // 只要任意一端是签名地址就按路径比较，兼容服务端返回未带签名的原始地址。
  return Boolean(
    (isSignedMediaUrl(localUrl) || isSignedMediaUrl(remoteUrl)) &&
    mediaResourcePath(localUrl) === mediaResourcePath(remoteUrl)
  )
}

// 远端记录覆盖已同步的本地记录，本地只补充服务端尚未返回的完成任务。
//
// 注意：服务端只保证「按时间倒序返回」，并不下发时间戳，所以本地补充的卡片不能一律
// 放在最前面。本地记录里既有刚生成、服务端还没落库的新卡片（本来就该在最前面），
// 也有更早、要等后面几页才会返回的旧卡片——把它们也顶到最前面，首屏顺序就会错乱，
// 表现为「一开始顺序不对，加载更多把重复项去掉之后顺序才对」。
//
// 这里用「本地卡片里能和服务端卡片匹配上的那些」当锚点：本地独有卡片按本地顺序
// 插到相邻锚点之间，于是新卡片仍在最前面，旧卡片落到它该在的位置。
// 一份都匹配不上（例如换了设备 / 换了账号）时退回旧行为：本地独有卡片放最前面。
//
// 入参约定：localItems 必须已经按时间倒序排好（两个调用方都是这么传的），
// remoteItems 保持接口返回顺序。
export const mergeLocalAndRemoteHistoryCards = (localItems = [], remoteItems = []) => {
  const remoteCards = Array.isArray(remoteItems) ? remoteItems.filter(Boolean) : []
  const uniqueLocalCards = []

  for (const card of Array.isArray(localItems) ? localItems.filter(Boolean) : []) {
    if (uniqueLocalCards.some(existing => isSameHistoryTaskAcrossSources(card, existing))) continue
    uniqueLocalCards.push(card)
  }

  if (!remoteCards.length) return uniqueLocalCards

  const findRemoteIndex = (localCard, from = 0) => {
    for (let index = from; index < remoteCards.length; index += 1) {
      if (isSameHistoryTaskAcrossSources(localCard, remoteCards[index])) return index
    }
    return -1
  }

  // 锚点：本地第 localIndex 张 = 服务端第 remoteIndex 张
  const anchors = []
  uniqueLocalCards.forEach((localCard, localIndex) => {
    const remoteIndex = findRemoteIndex(localCard)
    if (remoteIndex >= 0) anchors.push({ localIndex, remoteIndex })
  })

  // 一条都对不上：保持旧行为，本地独有卡片放最前面
  if (!anchors.length) return [...uniqueLocalCards, ...remoteCards]

  const merged = []
  const emittedRemoteIndexes = new Set()
  let localCursor = 0
  let remoteCursor = 0

  const emitRemoteUpTo = (endIndex) => {
    for (; remoteCursor < endIndex; remoteCursor += 1) {
      if (emittedRemoteIndexes.has(remoteCursor)) continue
      emittedRemoteIndexes.add(remoteCursor)
      merged.push(remoteCards[remoteCursor])
    }
  }
  const emitLocalOnlyBefore = (endLocalIndex) => {
    for (; localCursor < endLocalIndex; localCursor += 1) {
      const localCard = uniqueLocalCards[localCursor]
      if (findRemoteIndex(localCard) >= 0) continue
      merged.push(localCard)
    }
  }

  anchors.forEach((anchor) => {
    // 锚点对应的服务端卡片之前，先按服务端顺序补齐；本地独有卡片贴在锚点前面
    emitRemoteUpTo(anchor.remoteIndex)
    emitLocalOnlyBefore(anchor.localIndex)
    if (remoteCursor <= anchor.remoteIndex) {
      emitRemoteUpTo(anchor.remoteIndex + 1)
    }
    localCursor = Math.max(localCursor, anchor.localIndex + 1)
  })

  emitRemoteUpTo(remoteCards.length)
  // 比服务端已返回内容还早、且服务端没有的本地记录，排在最后
  emitLocalOnlyBefore(uniqueLocalCards.length)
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

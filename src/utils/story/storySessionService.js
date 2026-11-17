import {
  getStorySession,
  resolveStoryScope,
  saveStorySession,
  updateStoryRecordSnapshot
} from './storySessionRepository'

// StorySession 是唯一真实数据源。剧场和 Story 聊天都通过这里做读-改-写，
// 避免两个页面各自拿着旧快照保存，把另一边刚追加的事件覆盖掉。
const mutationQueues = new Map()

const makeEventId = (sessionId, kind = 'event') =>
  `${sessionId}:${kind}:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`

const getScope = (scope, userId) => scope || resolveStoryScope(userId)
const queueKey = (scope, sessionId) => `${scope}:${sessionId}`

// 图片 / 视频任务的轮询进度写在聊天页，剧场需要实时看到。
// 这里只在媒体事件被更新时广播一条轻量通知（sessionId + taskId + patch），
// 剧场按 taskId 就地更新自己那一拍，不需要整条记录重新渲染。
export const STORY_MEDIA_TASK_UPDATED_EVENT = 'story-media-task-updated'

const notifyStoryMediaTaskUpdated = ({ sessionId, taskId, patch }) => {
  if (typeof window === 'undefined' || !sessionId || !taskId) return
  window.dispatchEvent(new CustomEvent(STORY_MEDIA_TASK_UPDATED_EVENT, {
    detail: { sessionId, taskId, patch }
  }))
}

// StorySession 的媒体字段统一由数据服务层维护。旧调用方可能传 video / resultUrl，
// 但持久化后的新事件只以 taskImg / taskVideo 作为可渲染媒体字段。
const normalizeStoryMediaPatch = (patch = {}) => {
  const hasMediaField = ['taskImg', 'taskVideo', 'video', 'resultUrl']
    .some((key) => Object.prototype.hasOwnProperty.call(patch, key))
  if (!hasMediaField) return patch

  const mediaType = String(patch.mediaType || '')
  const isVideo = mediaType === 'oc_video' || Boolean(patch.taskVideo || patch.video)
  const taskImg = patch.taskImg || (!isVideo ? patch.resultUrl : '') || ''
  const taskVideo = patch.taskVideo || patch.video || (isVideo ? patch.resultUrl : '') || ''

  return {
    ...patch,
    taskImg,
    taskVideo,
    // video 只作为旧数据输入兼容，新的 StorySession 不再保存这个字段。
    video: ''
  }
}
//判断队列中是否queueKey存在，如果存在则返回队列中的Promise，否则返回一个已解决的Promise
const enqueueMutation = (scope, sessionId, task) => {
  const key = queueKey(scope, sessionId)
  const previous = mutationQueues.get(key) || Promise.resolve()
  const current = previous.then(task, task)
  // 队列尾部吞掉错误，但把未吞错误的 Promise 返回给调用方，
  // 这样后续写入不会被一次失败卡死，同时当前操作仍能正确报错。
  mutationQueues.set(key, current.catch(() => undefined))
  return current
}

/**
 * 对一条 StorySession 做原子化的读-改-写。
 *
 * update 每次都会拿仓库里最新的 record 执行，而不是使用调用页面手里的旧快照。
 * 这是剧场实例与 Story 聊天实例并存时不丢消息的关键。
 */
export const updateStorySessionRecord = ({
  scope,
  userId,
  sessionId,
  update,
  touchUpdatedAt = true
} = {}) => {
  const resolvedScope = getScope(scope, userId)
  const id = String(sessionId || '')
  if (!resolvedScope || !id || typeof update !== 'function') return Promise.resolve(null)

  return enqueueMutation(resolvedScope, id, async() => {
    const record = await getStorySession(resolvedScope, id)
    if (!record) return null
    const next = await update(record)
    // null 表示调用方确认没有变化；原对象表示更新函数保留了当前快照。
    if (next === null) return null
    if (!next || next === record) return record
    return saveStorySession(resolvedScope, next, { touchUpdatedAt })
  })
}

// 新建会话也纳入同一条 session 队列，避免刚创建就被另一个入口的保存覆盖。
export const createStorySession = (scope, record, { touchUpdatedAt = true } = {}) => {
  const resolvedScope = getScope(scope, record?.userId)
  const id = String(record?.sessionId || '')
  if (!resolvedScope || !id) return Promise.resolve(null)
  return enqueueMutation(resolvedScope, id, () =>
    saveStorySession(resolvedScope, record, { touchUpdatedAt })
  )
}

export const flushStorySession = (scope, sessionId, userId) => {
  const resolvedScope = getScope(scope, userId)
  const id = String(sessionId || '')
  if (!resolvedScope || !id) return Promise.resolve()
  return mutationQueues.get(queueKey(resolvedScope, id)) || Promise.resolve()
}

export const appendStoryEvent = ({
  scope,
  userId,
  sessionId,
  event = {},
  eventId = '',
  ui = {},
  touchUpdatedAt = true
} = {}) => updateStorySessionRecord({
  scope,
  userId,
  sessionId,
  touchUpdatedAt,
  update: (record) => {
    const id = eventId || event.id || makeEventId(sessionId)
    const normalizedEvent = normalizeStoryMediaPatch(event)
    const entry = {
      id,
      ts: Date.now(),
      image: '',
      choices: [],
      ...normalizedEvent
    }
    const uiPatch = typeof ui === 'function' ? ui(record, entry) : ui
    return updateStoryRecordSnapshot(record, {
      events: [...(record.events || []), entry],
      ...(Object.keys(uiPatch || {}).length ? { ui: uiPatch } : {})
    })
  }
})

export const appendStoryGiftEvent = ({
  scope,
  userId,
  sessionId,
  eventId = '',
  giftImg,
  giftName,
  giftCount,
  giftId
} = {}) => {
  const image = String(giftImg || '').trim()
  if (!image) return Promise.resolve('')
  const id = eventId || makeEventId(sessionId, 'chat-gift')
  return updateStorySessionRecord({
    scope,
    userId,
    sessionId,
    update: (record) => {
      if (record.events?.some((event) => event?.id === id)) return record
      return updateStoryRecordSnapshot(record, {
        events: [...(record.events || []), {
          id,
          ts: Date.now(),
          type: 'user-gift',
          role: 'user',
          source: 'chat-mode',
          content: '',
          giftImg: image,
          giftName: String(giftName || ''),
          giftCount: Number(giftCount) || 1,
          giftId: giftId || '',
          choices: []
        }]
      })
    }
  }).then(() => id)
}


export const updateStoryEvent = ({
  scope,
  userId,
  sessionId,
  eventId,
  patch = {},
  ui = {},
  touchUpdatedAt = true
} = {}) => updateStorySessionRecord({
  scope,
  userId,
  sessionId,
  touchUpdatedAt,
  update: (record) => {
    if (!eventId) return null
    let changed = false
    const events = (record.events || []).map((event) => {
      if (event?.id !== eventId) return event
      changed = true
      return { ...event, ...normalizeStoryMediaPatch(patch), id: event.id }
    })
    if (!changed) return null
    return updateStoryRecordSnapshot(record, {
      events,
      ...(Object.keys(ui).length ? { ui } : {})
    })
  }
})

export const removeStoryEvent = ({
  scope,
  userId,
  sessionId,
  eventId,
  touchUpdatedAt = true
} = {}) => updateStorySessionRecord({
  scope,
  userId,
  sessionId,
  touchUpdatedAt,
  update: (record) => updateStoryRecordSnapshot(record, {
    events: (record.events || []).filter((event) => event?.id !== eventId)
  })
})

export const removeStoryEvents = ({
  scope,
  userId,
  sessionId,
  eventIds = [],
  touchUpdatedAt = true
} = {}) => updateStorySessionRecord({
  scope,
  userId,
  sessionId,
  touchUpdatedAt,
  update: (record) => {
    const ids = new Set(eventIds.filter(Boolean))
    if (!ids.size) return null
    return updateStoryRecordSnapshot(record, {
      events: (record.events || []).filter((event) => !ids.has(event?.id))
    })
  }
})

// 从指定用户事件开始截断：撤回语义不仅删除用户消息，也要删除它之后的 AI 回复、
// 后续选项和媒体事件，保证剧场重新打开时不会出现“撤回后面的内容”。
export const recallStoryFromEvent = ({
  scope,
  userId,
  sessionId,
  eventId,
  touchUpdatedAt = true
} = {}) => updateStorySessionRecord({
  scope,
  userId,
  sessionId,
  touchUpdatedAt,
  update: (record) => {
    const events = record.events || []
    const index = events.findIndex((event) => event?.id === eventId)
    // 找不到事件或不是用户消息时不改动记录，用 null 明确告诉调用方「没有发生截断」，
    // 避免包装层把未生效的撤回误判成同步成功。
    if (index < 0 || events[index]?.role !== 'user') return null

    const remaining = events.slice(0, index)
    const last = [...remaining].reverse().find((event) => (
      event?.content || event?.image || event?.images?.length
      || event?.taskImg || event?.taskVideo || event?.video
    )) || null
    const images = Array.isArray(last?.images) && last.images.length
      ? last.images.filter(Boolean)
      : [last?.image || last?.taskImg || ''].filter(Boolean)

    return updateStoryRecordSnapshot(record, {
      events: remaining,
      ui: {
        captionText: String(last?.content || ''),
        beatImage: String(last?.image || last?.taskImg || images[0] || ''),
        images,
        choices: [],
        panelOpen: false
      }
    })
  }
})

export const updateStoryModelSettings = ({
  scope,
  userId,
  sessionId,
  modelId,
  memoryLimit,
  globalEnabled
} = {}) => updateStorySessionRecord({
  scope,
  userId,
  sessionId,
  touchUpdatedAt: false,
  update: (record) => {
    const normalizedModelId = String(modelId || '').trim()
    if (!normalizedModelId) return record
    const normalizedMemoryLimit = Number(memoryLimit)
    return updateStoryRecordSnapshot(record, {
      model: normalizedModelId,
      baseModel: normalizedModelId,
      ...(Number.isFinite(normalizedMemoryLimit) && normalizedMemoryLimit > 0
        ? { memoryLimit: normalizedMemoryLimit, baseMemoryLimit: normalizedMemoryLimit }
        : {}),
      ...(typeof globalEnabled === 'boolean'
        ? { settings: { storyModelAppliesGlobal: globalEnabled } }
        : {})
    })
  }
})

export const upsertStoryMediaEvent = ({
  scope,
  userId,
  sessionId,
  taskId,
  patch = {}
} = {}) => updateStorySessionRecord({
  scope,
  userId,
  sessionId,
  taskId,
  update: (record) => {
    if (!taskId) return record
    const patchWithMedia = normalizeStoryMediaPatch(patch)
    const events = [...(record.events || [])]
    const index = events.findIndex((event) => event?.taskId === taskId)
    if (index >= 0) {
      events[index] = { ...events[index], ...patchWithMedia, taskId }
      notifyStoryMediaTaskUpdated({ sessionId, taskId, patch: patchWithMedia })
      return updateStoryRecordSnapshot(record, { events })
    }

    const hasMedia = Boolean(patchWithMedia.taskImg || patchWithMedia.taskVideo)
    if (!hasMedia) return record
    events.push({
      id: makeEventId(sessionId, 'media-task'),
      ts: Date.now(),
      type: 'assistant-media',
      role: 'assistant',
      content: '',
      taskId,
      ...patchWithMedia,
      choices: []
    })
    return updateStoryRecordSnapshot(record, { events })
  }
})

export const retargetStoryMediaTask = ({
  scope,
  userId,
  sessionId,
  fromTaskId,
  toTaskId,
  patch = {}
} = {}) => updateStorySessionRecord({
  scope,
  userId,
  sessionId,
  update: (record) => {
    if (!fromTaskId || !toTaskId || fromTaskId === toTaskId) return null
    let changed = false
    const normalizedPatch = normalizeStoryMediaPatch(patch)
    const events = (record.events || []).map((event) => {
      if (event?.taskId !== fromTaskId) return event
      changed = true
      return { ...event, ...normalizedPatch, taskId: toTaskId }
    })
    return changed ? updateStoryRecordSnapshot(record, { events }) : record
  }
})

export const updateStorySessionUi = ({
  scope,
  userId,
  sessionId,
  ui = {},
  touchUpdatedAt = true
} = {}) => updateStorySessionRecord({
  scope,
  userId,
  sessionId,
  touchUpdatedAt,
  update: (record) => updateStoryRecordSnapshot(record, { ui })
})

export { makeEventId }

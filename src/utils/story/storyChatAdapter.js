import {
  getStorySession,
  resolveStoryScope,
  saveStorySession,
  updateStoryRecordSnapshot
} from './storySessionRepository'

// 剧场会话 ↔ 聊天页会话的适配层。
// 两边存的是同一段剧情：剧场按 events 记录每一拍，聊天页按 messages 渲染气泡。
// 「变出为聊天模式」时在这里做一次映射；在聊天模式里继续发消息后，再把这一轮写回 events，
// 这样从聊天列表重新点进 story 时，剧情不会丢。

const makeEventId = (sessionId, kind) =>
  `${sessionId}:${kind}:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`

const pickResponseMedia = (response = {}) => ({
  image: response.image || response.message?.image || '',
  images: Array.isArray(response.images) ? response.images : [],
  greeting_blocks: Array.isArray(response.greeting_blocks)
    ? response.greeting_blocks
    : (Array.isArray(response.message?.greeting_blocks) ? response.message.greeting_blocks : []),
  taskId: response.taskId || '',
  taskImg: response.taskImg || '',
  taskVideo: response.taskVideo || '',
  video: response.video || '',
  paid: response.paid,
  masked: response.masked,
  sku: response.sku || '',
  prompt: response.prompt || '',
  action: response.action || ''
})

const eventText = (event) => String(event?.content || event?.message?.content || '').trim()
const hasRenderableEvent = (event) => Boolean(
  eventText(event)
  || eventImages(event).length
  || event?.taskImg
  || event?.taskVideo
  || event?.video
)
const eventImages = (event) => [...new Set([
  ...(Array.isArray(event?.images) ? event.images : []),
  event?.image,
  ...(Array.isArray(event?.greeting_blocks)
    ? event.greeting_blocks.filter(block => block?.type === 'image').map(block => block.url)
    : [])
].filter(Boolean))]

const eventToChatMessage = (event, openingTs) => {
  const content = eventText(event)
  const images = eventImages(event)
  const ts = Number(event?.ts) || openingTs
  if (event.role === 'user') {
    return {
      ...event,
      type: 1,
      id: event.id,
      content,
      ts
    }
  }

  return {
    ...event,
    type: 0,
    conversation: event.conversation || '',
    finished: true,
    message: {
      ...(event.message || {}),
      id: event.id,
      content,
      greeting_blocks: Array.isArray(event.greeting_blocks)
        ? event.greeting_blocks
        : [
            ...(content ? [{ type: 'text', text: content }] : []),
            ...images.map(url => ({ type: 'image', url }))
          ],
      ts
    },
    image: images[0] || '',
    images,
    taskImg: event.taskImg || '',
    taskVideo: event.taskVideo || '',
    video: event.video || '',
    ts
  }
}

// events → 聊天页 session。返回的对象带 isStorySession 标记，
// 聊天页用它识别剧场会话（发送时带 storymode、回复写回 events）。
export const buildStoryChat = (record) => {
  if (!record) return null

  const events = Array.isArray(record.events) ? record.events : []
  const opening = events.find((event) => event?.type === 'opening') || null
  const openingTs = Number(opening?.ts || record.createdAt) || Date.now()
  const openingContent = opening ? eventText(opening) : String(record.ui?.captionText || '')
  const openingImage = opening?.image || record.ui?.beatImage || ''

  const messages = []
  events.forEach((event) => {
    if (!event || event.type === 'opening' || event.type === 'choices') return
    // 没有任何可渲染内容的空事件不要投影成消息，否则聊天页会出现空气泡
    if (!hasRenderableEvent(event)) return
    messages.push(eventToChatMessage(event, openingTs))
  })

  return {
    info: record.character || {},
    init: {
      conversation: record.conversationId || '',
      image: openingImage,
      message: { content: openingContent, ts: openingTs },
      paid: true,
      sku: '',
      topic: Array.isArray(record.topic) ? record.topic : [],
      type: { type: '' }
    },
    messages,
    ts: openingTs,
    model: record.model || '',
    isStorySession: true,
    storySessionId: record.sessionId,
    storyAutoSceneImage: Boolean(record.settings?.autoSceneImage)
  }
}

// 同一会话的写回串行化：用户事件和 AI 回复先后到达，若各自「读记录 → 写记录」，
// 后写的会拿旧快照覆盖前一条。队列保证每一轮都基于上一次的结果。
const syncQueues = new Map()

const enqueueSync = (sessionId, task) => {
  const prev = syncQueues.get(sessionId) || Promise.resolve()
  const next = prev.then(task, task).catch((err) => {
    console.error('同步剧场会话失败:', err)
    return undefined
  })
  syncQueues.set(sessionId, next)
  return next
}

const loadRecord = (sessionId, userId) =>
  getStorySession(resolveStoryScope(userId), sessionId)

const saveRecordEvents = (record, events, uiPatch = {}) => {
  const next = updateStoryRecordSnapshot(record, {
    events,
    ui: { ...(record.ui || {}), ...uiPatch }
  })
  return saveStorySession(record.scope, next)
}

// 编辑聊天模式里的剧场消息：按 event id 更新本地故事记录，保持与界面 2 同步。
export const editStoryChatEvent = ({ sessionId, userId, eventId, content }) =>
  enqueueSync(sessionId, async() => {
    if (!sessionId || !eventId) return false
    const record = await loadRecord(sessionId, userId)
    if (!record) return false
    const events = (record.events || []).map((event) =>
      event?.id === eventId ? { ...event, content: String(content || '') } : event
    )
    if (events.every((event, index) => event === record.events[index])) return false
    await saveRecordEvents(record, events, {
      captionText: String(content || ''),
      panelOpen: false
    })
    return true
  })

export const appendStoryChatUserEvent = ({ sessionId, userId, content, eventId = '' }) =>
  enqueueSync(sessionId, async() => {
    const text = String(content || '').trim()
    if (!text) return ''
    const record = await loadRecord(sessionId, userId)
    if (!record) return ''
    const id = eventId || makeEventId(sessionId, 'chat-user')
    const event = {
      id,
      ts: Date.now(),
      type: 'user-custom',
      role: 'user',
      source: 'chat-mode',
      content: text,
      image: '',
      choices: []
    }
    await saveRecordEvents(record, [...(record.events || []), event])
    return id
  })

// 发送失败时按 id 回滚用户事件，别在剧场历史里留下一条没发出去的话
export const removeStoryChatEvent = ({ sessionId, userId, eventId }) => {
  if (!eventId) return Promise.resolve()
  return enqueueSync(sessionId, async() => {
    const record = await loadRecord(sessionId, userId)
    if (!record) return
    const events = record.events || []
    const next = events.filter((event) => event?.id !== eventId)
    if (next.length === events.length) return
    await saveRecordEvents(record, next)
  })
}

export const upsertStoryChatMediaEvent = ({ sessionId, userId, taskId, patch = {} }) =>
  enqueueSync(sessionId, async() => {
    if (!sessionId || !taskId) return false
    const record = await loadRecord(sessionId, userId)
    if (!record) return false
    const events = [...(record.events || [])]
    const index = events.findIndex(event => event?.taskId === taskId)
    if (index >= 0) {
      events[index] = { ...events[index], ...patch }
      await saveRecordEvents(record, events)
      return true
    }
    // 只有进度/错误、没有任何媒体内容的更新不要凭空造一条空消息，
    // 否则回到聊天会渲染成空气泡。
    const hasMedia = Boolean(patch.taskImg || patch.taskVideo || patch.video || patch.resultUrl)
    if (!hasMedia) return false
    events.push({
      id: makeEventId(sessionId, 'media-task'),
      ts: Date.now(),
      type: 'assistant-media',
      role: 'assistant',
      content: '',
      taskId,
      ...patch,
      choices: []
    })
    await saveRecordEvents(record, events)
    return true
  })
export const updateStoryChatEvent = ({ sessionId, userId, eventId, patch = {} }) =>
  enqueueSync(sessionId, async() => {
    if (!sessionId || !eventId) return false
    const record = await loadRecord(sessionId, userId)
    if (!record) return false
    const events = (record.events || []).map((event) =>
      event?.id === eventId ? { ...event, ...patch } : event
    )
    await saveRecordEvents(record, events)
    return true
  })

export const removeStoryChatEvents = ({ sessionId, userId, eventIds = [] }) =>
  enqueueSync(sessionId, async() => {
    const ids = new Set(eventIds.filter(Boolean))
    if (!sessionId || !ids.size) return false
    const record = await loadRecord(sessionId, userId)
    if (!record) return false
    const events = (record.events || []).filter(event => !ids.has(event?.id))
    await saveRecordEvents(record, events)
    return true
  })

// 聊天模式里的重新生成/继续生成：用同一事件流追加最新 AI 回复。
export const appendStoryChatAssistantEvent = ({ sessionId, userId, content, image = '', images = [], media = {} }) =>
  enqueueSync(sessionId, async() => {
    const text = String(content || '').trim()
    const mediaImages = [...new Set([...(Array.isArray(images) ? images : []), image].filter(Boolean))]
    const hasTask = Boolean(media.taskImg || media.taskVideo || media.video)
    if (!text && !mediaImages.length && !hasTask) return
    const record = await loadRecord(sessionId, userId)
    if (!record) return
    const event = {
      id: makeEventId(sessionId, 'chat-ai'),
      ts: Date.now(),
      type: 'assistant-beat',
      role: 'assistant',
      content: text,
      image: image || '',
      images: [...new Set([...(Array.isArray(images) ? images : []), image].filter(Boolean))],
      ...media,
      choices: []
    }
    await saveRecordEvents(record, [...(record.events || []), event], {
      captionText: text || record.ui?.captionText || '',
      beatImage: image || record.ui?.beatImage || '',
      images: [...new Set([...(Array.isArray(images) ? images : []), image].filter(Boolean))],
      // 在聊天模式里继续对话等于选过了分支，下次回 story 不再弹旧的选项面板
      choices: [],
      panelOpen: false
    })
  })

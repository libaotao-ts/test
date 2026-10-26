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

const eventText = (event) => String(event?.content || '').trim()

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
    const content = eventText(event)
    if (!content) return
    const ts = Number(event.ts) || openingTs
    if (event.role === 'user') {
      messages.push({ type: 1, content, ts })
      return
    }
    messages.push({
      type: 0,
      conversation: record.conversationId || '',
      finished: true,
      message: { content, ts },
      image: event.image || '',
      ts
    })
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

// 聊天模式里发出的用户消息 → 剧场 events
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

// 聊天里拿到的 AI 回复 → 剧场 events（同时更新底部正文 / 配图，回到 story 模式时接着显示）
export const appendStoryChatAssistantEvent = ({ sessionId, userId, content, image = '' }) =>
  enqueueSync(sessionId, async() => {
    const text = String(content || '').trim()
    if (!text && !image) return
    const record = await loadRecord(sessionId, userId)
    if (!record) return
    const event = {
      id: makeEventId(sessionId, 'chat-ai'),
      ts: Date.now(),
      type: 'assistant-beat',
      role: 'assistant',
      content: text,
      image: image || '',
      choices: []
    }
    await saveRecordEvents(record, [...(record.events || []), event], {
      captionText: text || record.ui?.captionText || '',
      beatImage: image || record.ui?.beatImage || '',
      // 在聊天模式里继续对话等于选过了分支，下次回 story 不再弹旧的选项面板
      choices: [],
      panelOpen: false
    })
  })

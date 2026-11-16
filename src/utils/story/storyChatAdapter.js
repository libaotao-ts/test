import {
  getStorySession,
  resolveStoryScope
} from './storySessionRepository'
import {
  appendStoryEvent,
  appendStoryGiftEvent,
  flushStorySession,
  makeEventId,
  recallStoryFromEvent,
  removeStoryEvent,
  removeStoryEvents,
  retargetStoryMediaTask,
  updateStoryEvent,
  updateStoryModelSettings,
  upsertStoryMediaEvent
} from './storySessionService'

// StorySession.events 是 Story 剧场和 Story 聊天共用的唯一真实数据源。
// 本文件只负责两件事：把 events 投影成聊天页 messages，以及提供聊天语义的
// 领域操作。具体的读-改-写、串行队列和持久化全部由 storySessionService 负责。

const eventText = (event) => String(event?.content || event?.message?.content || '').trim()
const eventImages = (event) => [...new Set([
  ...(Array.isArray(event?.images) ? event.images : []),
  event?.image,
  ...(Array.isArray(event?.greeting_blocks)
    ? event.greeting_blocks.filter(block => block?.type === 'image').map(block => block.url)
    : [])
].filter(Boolean))]
const hasRenderableEvent = (event) => Boolean(
  eventText(event)
  || eventImages(event).length
  || event?.taskImg
  || event?.taskVideo
  || event?.video
  || (event?.resultUrl && event?.mediaType)
  || event?.giftImg
)

const eventToChatMessage = (event, openingTs) => {
  const content = eventText(event)
  const images = eventImages(event)
  const ts = Number(event?.ts) || openingTs
  if (event.role === 'user') {
    return {
      ...event,
      type: 1,
      id: event.id,
      storyEventId: event.id,
      content,
      giftImg: event.giftImg || '',
      giftName: event.giftName || '',
      giftCount: Number(event.giftCount) || 1,
      giftId: event.giftId || '',
      ts
    }
  }

  const taskVideo = event.taskVideo || event.video || (
    event.resultUrl && event.mediaType === 'oc_video' ? event.resultUrl : ''
  )
  const taskImg = event.taskImg || (event.resultUrl && event.mediaType !== 'oc_video' ? event.resultUrl : '')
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
    taskImg,
    taskVideo: images.length || taskImg ? '' : taskVideo,
    video: images.length || taskImg ? '' : taskVideo,
    ts
  }
}

// events → 聊天页临时 session。这个对象只用于投影和交互显示，不能作为持久化事实。
export const buildStoryChat = (record) => {
  if (!record) return null

  const events = Array.isArray(record.events) ? record.events : []
  const opening = events.find((event) => event?.type === 'opening') || null
  const openingTs = Number(opening?.ts || record.createdAt) || Date.now()
  const openingContent = opening ? eventText(opening) : String(record.ui?.captionText || '')
  const openingImage = opening?.image || ''
  const messages = []

  events.forEach((event) => {
    if (!event || event.type === 'opening' || event.type === 'choices') return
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

const scopeFor = (userId) => resolveStoryScope(userId)

// 等待当前 session 的所有聊天写入完成。StoryScene 离开/重新创建前必须调用。
export const flushStoryChatSync = (sessionId, userId) =>
  flushStorySession(scopeFor(userId), sessionId, userId)

export const editStoryChatEvent = ({ sessionId, userId, eventId, content, syncCaption = true }) =>
  updateStoryEvent({
    scope: scopeFor(userId),
    userId,
    sessionId,
    eventId,
    patch: { content: String(content || '') },
    ui: syncCaption
      ? { captionText: String(content || ''), panelOpen: false }
      : {}
  }).then((record) => Boolean(record))

export const updateStoryChatModelSettings = ({ sessionId, userId, modelId, memoryLimit, globalEnabled }) =>
  updateStoryModelSettings({
    scope: scopeFor(userId),
    userId,
    sessionId,
    modelId,
    memoryLimit,
    globalEnabled
  }).then((record) => Boolean(record))

export const appendStoryChatUserEvent = ({ sessionId, userId, content, eventId = '' }) => {
  const text = String(content || '').trim()
  if (!text) return Promise.resolve('')
  const id = eventId || makeEventId(sessionId, 'chat-user')
  return appendStoryEvent({
    scope: scopeFor(userId),
    userId,
    sessionId,
    eventId: id,
    event: {
      type: 'user-custom',
      role: 'user',
      source: 'chat-mode',
      content: text,
      image: '',
      choices: []
    }
  }).then((record) => {
    // 会话记录不存在时 updateStorySessionRecord 返回 null，不能当成写入成功：
    // 否则聊天消息会插入而剧场事件没有落库，回到剧场两边静默不一致。
    if (!record) throw new Error('appendStoryChatUserEvent: story session not found')
    return id
  })
}

export const appendStoryChatGiftEvent = ({
  sessionId,
  userId,
  giftImg,
  giftName,
  giftCount,
  giftId,
  eventId = ''
} = {}) => {
  const image = String(giftImg || '').trim()
  if (!sessionId || !image) return Promise.resolve('')
  const id = eventId || makeEventId(sessionId, 'chat-gift')
  return appendStoryGiftEvent({
    scope: scopeFor(userId),
    userId,
    sessionId,
    eventId: id,
    giftImg: image,
    giftName,
    giftCount,
    giftId
  })
}

export const removeStoryChatEvent = ({ sessionId, userId, eventId }) =>
  removeStoryEvent({
    scope: scopeFor(userId),
    userId,
    sessionId,
    eventId
  }).then(() => undefined)

export const retargetStoryChatMediaTask = ({ sessionId, userId, fromTaskId, toTaskId, patch = {} }) =>
  retargetStoryMediaTask({
    scope: scopeFor(userId),
    userId,
    sessionId,
    fromTaskId,
    toTaskId,
    patch
  }).then((record) => Boolean(record))

export const upsertStoryChatMediaEvent = ({ sessionId, userId, taskId, patch = {} }) =>
  upsertStoryMediaEvent({
    scope: scopeFor(userId),
    userId,
    sessionId,
    taskId,
    patch
  }).then((record) => Boolean(record))

export const updateStoryChatEvent = ({ sessionId, userId, eventId, patch = {} }) =>
  updateStoryEvent({
    scope: scopeFor(userId),
    userId,
    sessionId,
    eventId,
    patch
  }).then((record) => Boolean(record))

export const removeStoryChatEvents = ({ sessionId, userId, eventIds = [] }) =>
  removeStoryEvents({
    scope: scopeFor(userId),
    userId,
    sessionId,
    eventIds
  }).then((record) => Boolean(record))

export const recallStoryChatEvents = ({ sessionId, userId, eventId }) =>
  recallStoryFromEvent({
    scope: scopeFor(userId),
    userId,
    sessionId,
    eventId
  }).then((record) => Boolean(record))

// 聊天模式里的重新生成/继续生成：新回复仍追加到同一事件流。
export const appendStoryChatAssistantEvent = ({
  sessionId,
  userId,
  content,
  image = '',
  images = [],
  media = {}
}) => {
  const text = String(content || '').trim()
  const mediaImages = [...new Set([...(Array.isArray(images) ? images : []), image].filter(Boolean))]
  const hasTask = Boolean(media.taskImg || media.taskVideo || media.video || media.resultUrl)
  if (!text && !mediaImages.length && !hasTask) return Promise.resolve()

  return appendStoryEvent({
    scope: scopeFor(userId),
    userId,
    sessionId,
    event: {
      type: 'assistant-beat',
      role: 'assistant',
      content: text,
      image: image || '',
      images: mediaImages,
      ...media,
      choices: []
    },
    // AI 回复是当前 Story 的最新一拍，更新剧场底部投影状态。
    ui: {
      captionText: text,
      beatImage: image || mediaImages[0] || '',
      images: mediaImages,
      choices: [],
      panelOpen: false
    }
  })
}

// 供需要从仓库恢复最新记录的调用方使用，避免它们自行拼 scope。
export const getLatestStoryChatRecord = ({ sessionId, userId }) =>
  getStorySession(scopeFor(userId), sessionId)

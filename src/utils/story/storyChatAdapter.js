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
      // 聊天模式撤回时要按这个 id 回删剧场事件（id 在实时消息里是服务端消息号）
      storyEventId: event.id,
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
    // 和剧场一致：这一拍有图就不再投影视频，避免聊天页图片下面多一个空播放器
    taskVideo: images.length || event.taskImg ? '' : (event.taskVideo || ''),
    video: images.length || event.taskImg ? '' : (event.video || ''),
    ts
  }
}

// events → 聊天页 session。返回的对象带 isStorySession 标记，
// 聊天页用它识别剧场会话（按普通聊天发请求，回复写回 events）。
export const buildStoryChat = (record) => {
  if (!record) return null

  const events = Array.isArray(record.events) ? record.events : []
  const opening = events.find((event) => event?.type === 'opening') || null
  const openingTs = Number(opening?.ts || record.createdAt) || Date.now()
  const openingContent = opening ? eventText(opening) : String(record.ui?.captionText || '')
  // 开场白只认开场事件自带的图。不能退回 ui.beatImage：那是「最新一拍」的配图，
  // 用它会让你后来自动生成的图跑到聊天页第一条消息上。
  const openingImage = opening?.image || ''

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

// 重新创建故事 / 离开剧场前等待聊天模式的事件写回完成。
// StoryScene 自己有一条保存队列，聊天模式又有这条队列；如果只等前者，
// 旧的 sessionRecord 快照会在聊天事件写回后再次保存，把刚追加的聊天记录覆盖掉。
export const flushStoryChatSync = (sessionId) => syncQueues.get(sessionId) || Promise.resolve()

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
// syncCaption：聊天页编辑的是当前这一步，改完要同步剧场的 caption；
// 历史面板编辑的是旧台词，传 false，避免把底部「最新一拍」的文案改成旧内容。
export const editStoryChatEvent = ({ sessionId, userId, eventId, content, syncCaption = true }) =>
  enqueueSync(sessionId, async() => {
    if (!sessionId || !eventId) return false
    const record = await loadRecord(sessionId, userId)
    if (!record) return false
    const events = (record.events || []).map((event) =>
      event?.id === eventId ? { ...event, content: String(content || '') } : event
    )
    if (events.every((event, index) => event === record.events[index])) return false
    await saveRecordEvents(record, events, syncCaption
      ? { captionText: String(content || ''), panelOpen: false }
      : {})
    return true
  })

// 聊天模式里改的模型/记忆必须写回故事记录：再次进入聊天模式时
// buildStoryChat 是用 record.model 重建会话的，只改聊天页的临时会话对象，
// 回剧场再进来就会变回保存前的模型（记忆上限同理）。
export const updateStoryChatModelSettings = ({ sessionId, userId, modelId, memoryLimit, globalEnabled }) =>
  enqueueSync(sessionId, async() => {
    if (!sessionId) return false
    const normalizedModelId = String(modelId || '').trim()
    if (!normalizedModelId) return false
    const normalizedMemoryLimit = Number(memoryLimit)
    const record = await loadRecord(sessionId, userId)
    if (!record) return false
    const next = updateStoryRecordSnapshot(record, {
      model: normalizedModelId,
      // 与剧场设置面板保存时的口径一致：同时记为这个故事自己的基础模型/记忆，
      // 之后关闭「套用所有角色」时恢复的就是这次保存的值。
      baseModel: normalizedModelId,
      // 只修正模型时（记忆上限拿不到有效值）不覆盖原有记忆设置
      ...(Number.isFinite(normalizedMemoryLimit) && normalizedMemoryLimit > 0
        ? { memoryLimit: normalizedMemoryLimit, baseMemoryLimit: normalizedMemoryLimit }
        : {}),
      // 记录本次保存是否套用全局，进入故事时据此恢复
      ...(typeof globalEnabled === 'boolean'
        ? { settings: { storyModelAppliesGlobal: globalEnabled } }
        : {})
    })
    await saveStorySession(record.scope, next, { touchUpdatedAt: false })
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
      type: 'user-custom',      role: 'user',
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

// 聊天页重试 / make it move 时会复用同一条消息、把 taskId 换成新的任务。
// 剧场记录里的媒体事件还挂在旧 taskId 上：不跟着换的话，旧事件继续按图片渲染，
// 完成时又按新 taskId 造一条视频事件 —— 回到故事聊天 / 剧场会同时出现图片和视频。
export const retargetStoryChatMediaTask = ({ sessionId, userId, fromTaskId, toTaskId, patch = {} }) =>
  enqueueSync(sessionId, async() => {
    if (!sessionId || !fromTaskId || !toTaskId || fromTaskId === toTaskId) return false
    const record = await loadRecord(sessionId, userId)
    if (!record) return false
    let changed = false
    const events = (record.events || []).map((event) => {
      if (event?.taskId !== fromTaskId) return event
      changed = true
      // patch 先展开、taskId 后写：避免 patch 里带的 taskId 覆盖目标任务
      return { ...event, ...patch, taskId: toTaskId }
    })
    if (!changed) return false
    await saveRecordEvents(record, events)
    return true
  })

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

// 聊天模式撤回：和聊天页的语义一致 —— 删掉这条用户事件以及它之后的所有事件
//（AI 回复、后面的对话、选项）。否则回到剧场/剧场历史还能看到被撤回的内容。
export const recallStoryChatEvents = ({ sessionId, userId, eventId }) =>
  enqueueSync(sessionId, async() => {
    if (!sessionId || !eventId) return false
    const record = await loadRecord(sessionId, userId)
    if (!record) return false
    const events = record.events || []
    const index = events.findIndex(event => event?.id === eventId)
    if (index < 0) return false

    const remaining = events.slice(0, index)
    // 撤回后底部文字/配图回退到最后一条还能渲染的事件，别让剧场停在被撤回的那一拍
    const last = [...remaining].reverse().find(event => (
      event?.content || event?.image || event?.images?.length
      || event?.taskImg || event?.taskVideo || event?.video
    )) || null
    const images = Array.isArray(last?.images) && last.images.length
      ? last.images.filter(Boolean)
      : [last?.image || last?.taskImg || ''].filter(Boolean)
    await saveRecordEvents(record, remaining, {
      captionText: String(last?.content || ''),
      beatImage: String(last?.image || last?.taskImg || images[0] || ''),
      images,
      choices: [],
      panelOpen: false
    })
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

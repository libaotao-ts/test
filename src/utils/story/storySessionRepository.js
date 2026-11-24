import localforage from 'localforage'

const SCHEMA_VERSION = 1
const INDEX_PREFIX = 'story-index:'
const RECORD_PREFIX = 'story-record:'

const db = localforage.createInstance({
  name: 'aichat-story-history',
  storeName: 'sessions'
})

const clone = (value) => {
  if (value === undefined) return undefined
  return JSON.parse(JSON.stringify(value))
}

export const resolveStoryScope = (userId) => {
  const id = String(userId || '').trim()
  if (id) return `user:${id}`
  if (typeof localStorage === 'undefined') return 'guest:anonymous'

  const key = 'storyGuestScopeId'
  let guestId = localStorage.getItem(key)
  if (!guestId) {
    guestId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
    localStorage.setItem(key, guestId)
  }
  return `guest:${guestId}`
}

export const createStorySessionId = () =>
  globalThis.crypto?.randomUUID?.() || `story-${Date.now()}-${Math.random().toString(36).slice(2)}`

const indexKey = (scope) => `${INDEX_PREFIX}${scope}`
const recordKey = (scope, sessionId) => `${RECORD_PREFIX}${scope}:${sessionId}`

const normalizeRecord = (record, scope) => {
  const now = Date.now()
  const sessionId = String(record?.sessionId || createStorySessionId())
  const character = record?.character || {}
  const events = Array.isArray(record?.events) ? record.events : []
  const ui = record?.ui || {}
  const settings = record?.settings || {}
  return {
    schemaVersion: SCHEMA_VERSION,
    sessionId,
    scope: String(record?.scope || scope),
    userId: String(record?.userId || '').trim(),
    characterUuid: String(record?.characterUuid || character.uuid || character._id || '').trim(),
    character: clone(character),
    conversationId: String(record?.conversationId || '').trim(),
    model: String(record?.model || '').trim(),
    // 会话自己的基础模型/记忆上限（关闭「套用到所有角色」时恢复用）。
    // 空值表示还没单独设置过，展示时回落到当前会话的本地快照或默认值。
    baseModel: String(record?.baseModel || '').trim(),
    baseMemoryLimit: Number(record?.baseMemoryLimit) || 0,
    memoryLimit: Number(record?.memoryLimit) || 0,
    persona: clone(record?.persona || null),
    topic: clone(Array.isArray(record?.topic) ? record.topic : []),
    events: clone(events),
    settings: {
      autoSceneImage: Boolean(settings.autoSceneImage),
      customBackgroundSrc: String(settings.customBackgroundSrc || ''),
      // 这个故事保存模型时是否勾选「套用全局」；老记录没有这个字段。
      // normalizeRecord 是白名单，不加在这里会被保存时丢掉。
      ...(typeof settings.storyModelAppliesGlobal === 'boolean'
        ? { storyModelAppliesGlobal: settings.storyModelAppliesGlobal }
        : {})
    },
    ui: {
      captionText: String(ui.captionText || ''),
      beatImage: String(ui.beatImage || ''),
      images: clone(Array.isArray(ui.images) ? ui.images : []),
      choices: clone(Array.isArray(ui.choices) ? ui.choices : []),
      panelOpen: Boolean(ui.panelOpen),
      inputOpen: Boolean(ui.inputOpen),
      autoSpeed: Number(ui.autoSpeed) || 0,
      autoPlaying: false
    },
    createdAt: Number(record?.createdAt) || now,
    updatedAt: Number(record?.updatedAt) || now,
    revision: Number(record?.revision) || 0
  }
}

const toIndexEntry = (record) => {
  const lastEvent = [...(record.events || [])].reverse().find((event) => event?.content)
  return {
    schemaVersion: record.schemaVersion,
    sessionId: record.sessionId,
    userId: record.userId,
    characterUuid: record.characterUuid,
    character: clone(record.character),
    conversationId: record.conversationId,
    model: record.model,
    persona: clone(record.persona),
    lastPreview: String(lastEvent?.content || record.ui.captionText || ''),
    beatCount: (record.events || []).filter((event) => event?.type === 'assistant-beat').length,
    customBackground: Boolean(record.settings?.customBackgroundSrc),
    autoSceneImage: Boolean(record.settings?.autoSceneImage),
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    revision: record.revision
  }
}

const readIndex = async(scope) => {
  const value = await db.getItem(indexKey(scope))
  return Array.isArray(value) ? value : []
}

// 索引订阅：故事 A 的回复在切到故事 B 之后才落库时，B 里打开的历史列表
// 也要立刻看到 A 的幕数/预览变化，而不是等下次打开面板。
// 按 scope 分组，通知的是克隆数据，订阅方改不到仓库里的索引。
const indexListeners = new Map()

export const subscribeStorySessions = (scope, listener) => {
  if (!scope || typeof listener !== 'function') return () => undefined
  const listeners = indexListeners.get(scope) || new Set()
  listeners.add(listener)
  indexListeners.set(scope, listeners)
  return () => {
    listeners.delete(listener)
    if (!listeners.size && indexListeners.get(scope) === listeners) indexListeners.delete(scope)
  }
}

const notifyIndexListeners = (scope, entries) => {
  const listeners = indexListeners.get(scope)
  if (!listeners?.size) return
  const snapshot = clone(entries)
  listeners.forEach((listener) => {
    try {
      listener(snapshot)
    } catch (err) {
      console.error('通知故事索引订阅失败:', err)
    }
  })
}

const writeIndex = async(scope, entries) => {
  await db.setItem(indexKey(scope), entries)
  notifyIndexListeners(scope, entries)
  return entries
}

// 同一 scope 的写入串行化：完整记录和索引分两步写，并发保存会互相覆盖 revision，
// 也会让索引行指向被覆盖的记录。这里用一条 promise 链保证顺序执行。
const writeQueues = new Map()
const enqueueWrite = (scope, task) => {
  const prev = writeQueues.get(scope) || Promise.resolve()
  const next = prev.then(task, task)
  // 队列尾部吞掉异常：一次保存失败不能卡死后续写入（调用方拿到的仍是原始 next）
  writeQueues.set(scope, next.catch(() => undefined))
  return next
}

export const listStorySessions = async(scope) => {
  const entries = await readIndex(scope)
  return clone(entries).sort((a, b) => Number(b.updatedAt) - Number(a.updatedAt))
}

export const getStorySession = async(scope, sessionId) => {
  if (!scope || !sessionId) return null
  const record = await db.getItem(recordKey(scope, sessionId))
  if (!record || record.scope !== scope) return null
  return normalizeRecord(record, scope)
}

export const saveStorySession = (scope, record, { touchUpdatedAt = true } = {}) => enqueueWrite(scope, async() => {
  const normalized = normalizeRecord({ ...record, scope }, scope)
  const current = await getStorySession(scope, normalized.sessionId)
  normalized.createdAt = current?.createdAt || normalized.createdAt
  if (touchUpdatedAt) normalized.updatedAt = Date.now()
  normalized.revision = (current?.revision || normalized.revision || 0) + 1

  // Record first, index second: an index row never points to a missing body.
  await db.setItem(recordKey(scope, normalized.sessionId), normalized)
  const entries = await readIndex(scope)
  const next = [toIndexEntry(normalized), ...entries.filter((entry) => entry.sessionId !== normalized.sessionId)]
  await writeIndex(scope, next)
  return clone(normalized)
})

export const deleteStorySession = (scope, sessionId) => enqueueWrite(scope, async() => {
  if (!scope || !sessionId) return
  await db.removeItem(recordKey(scope, sessionId))
  const entries = await readIndex(scope)
  await writeIndex(scope, entries.filter((entry) => entry.sessionId !== sessionId))
})

/**
 * 清空该账号下的全部剧场会话（聊天列表「一键清除」用）。
 * 剧场会话存在本地故事库、不在 chatArr 里，只清 store 会残留 Story 记录。
 * 逐条删正文后清空索引，避免留下没有正文的索引行。
 */
export const clearStorySessions = (scope) => {
  if (!scope) return Promise.resolve()
  return enqueueWrite(scope, async() => {
    const entries = await readIndex(scope)
    for (const entry of entries) {
      if (entry?.sessionId) await db.removeItem(recordKey(scope, entry.sessionId))
    }
    await writeIndex(scope, [])
  })
}

/**
 * 只替换会话快照里的角色信息（头像 / 封面等短时效地址刷新后回写）。
 * 不走 saveStorySession：那条路径会重算 updatedAt / revision / 预览文案，
 * 刷新一张过期图片不应该把会话在列表里顶到最上面。
 */
export const updateStorySessionCharacter = (scope, sessionId, character) => {
  if (!scope || !sessionId || !character) return Promise.resolve()
  return enqueueWrite(scope, async() => {
    // 先写完整记录再写索引，和 saveStorySession 一样保证索引行不会指向缺失的正文
    const record = await db.getItem(recordKey(scope, sessionId))
    if (record && record.scope === scope) {
      await db.setItem(recordKey(scope, sessionId), { ...record, character: clone(character) })
    }
    const entries = await readIndex(scope)
    if (!entries.some((entry) => entry.sessionId === sessionId)) return
    await writeIndex(scope, entries.map((entry) => (entry.sessionId === sessionId
      ? { ...entry, character: clone(character) }
      : entry)))
  })
}

/**
 * 找该角色最近一次有效剧场会话，返回完整记录（不是索引行）。
 * 索引行指向的完整记录可能因写入中断、手动清除而缺失 —— 这种失效行直接剔除，
 * 继续往更早的会话找；找不到返回 null（表示「确实没有历史」）。
 *
 * 角色身份按多个字段匹配：不同入口拿到的角色对象可能只有 uuid 或只有 _id，
 * 老记录里也可能存的是其中一个。只要任意一个标识对得上，都算同一个角色，
 * 避免「聊天列表里明明有这条 Story，从故事流进来却又新建一条」。
 */
export const findLatestStorySessionByCharacter = async(scope, characterUuid, characterId = '') => {
  if (!scope) return null
  const wanted = new Set([characterUuid, characterId]
    .map((id) => String(id || '').trim())
    .filter(Boolean))
  if (!wanted.size) return null
  const entries = (await listStorySessions(scope)).filter((entry) => {
    const ids = [entry.characterUuid, entry.character?.uuid, entry.character?._id]
      .map((id) => String(id || '').trim())
      .filter(Boolean)
    return ids.some((id) => wanted.has(id))
  })
  const stale = []
  for (const entry of entries) {
    const record = await getStorySession(scope, entry.sessionId)
    if (record) {
      if (stale.length) await removeIndexEntries(scope, stale)
      return record
    }
    stale.push(entry.sessionId)
  }
  if (stale.length) await removeIndexEntries(scope, stale)
  return null
}

const removeIndexEntries = (scope, sessionIds) => enqueueWrite(scope, async() => {
  const entries = await readIndex(scope)
  await writeIndex(scope, entries.filter((entry) => !sessionIds.includes(entry.sessionId)))
})

export const createStorySessionRecord = ({
  scope,
  userId,
  sessionId = createStorySessionId(),
  character,
  conversationId,
  model,
  baseModel = '',
  baseMemoryLimit = 0,
  memoryLimit = 0,
  persona = null,
  topic = [],
  opening = null,
  settings = {}
}) => {
  const openingContent = String(opening?.content || '')
  const openingImage = String(opening?.image || '')
  return normalizeRecord({
    scope,
    userId,
    sessionId,
    characterUuid: character?.uuid || character?._id,
    character,
    conversationId,
    model,
    baseModel,
    baseMemoryLimit,
    memoryLimit,
    persona,
    topic,
    settings,
    events: openingContent || openingImage
      ? [{ id: `${sessionId}:opening`, type: 'opening', role: 'assistant', content: openingContent, image: openingImage, ts: opening?.ts || Date.now() }]
      : [],
    ui: {
      captionText: openingContent,
      beatImage: openingImage,
      images: openingImage ? [openingImage] : [],
      choices: [],
      panelOpen: false,
      inputOpen: false,
      autoSpeed: 0
    }
  }, scope)
}

export const updateStoryRecordSnapshot = (record, patch = {}) => ({
  ...record,
  ...clone(patch),
  settings: { ...(record?.settings || {}), ...(patch.settings || {}) },
  ui: { ...(record?.ui || {}), ...(patch.ui || {}) }
})

export { SCHEMA_VERSION }

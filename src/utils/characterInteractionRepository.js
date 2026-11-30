import localforage from 'localforage'

const SCHEMA_VERSION = 1
const OLD_STORAGE_PREFIX = 'characterInteractionIntent:'
const FALLBACK_STORAGE_PREFIX = 'characterInteractionIntent:v2:'

const db = localforage.createInstance({
  name: 'aichat-character-interactions',
  storeName: 'intents'
})
const dbReady = db.setDriver(localforage.INDEXEDDB).catch(error => {
  console.warn('[characterInteraction] IndexedDB unavailable, using local fallback:', error)
  return null
})

const stores = new Map()
const listeners = new Set()
const writeQueues = new Map()

const clone = value => {
  try {
    return JSON.parse(JSON.stringify(value))
  } catch {
    return {}
  }
}

const normalizeUserId = userId => String(userId || '').trim()
const normalizeRecords = value => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return value.records && typeof value.records === 'object' && !Array.isArray(value.records)
    ? clone(value.records)
    : clone(value)
}
const storageKey = userId => `user:${normalizeUserId(userId)}`
const fallbackKey = userId => `${FALLBACK_STORAGE_PREFIX}${normalizeUserId(userId)}`
const oldKey = userId => `${OLD_STORAGE_PREFIX}${normalizeUserId(userId)}`

const getStore = userId => {
  const id = normalizeUserId(userId)
  if (!id) return null
  if (!stores.has(id)) {
    stores.set(id, {
      records: {},
      revisions: new Map(),
      hydrated: false,
      hydrationPromise: null
    })
  }
  return stores.get(id)
}

const fieldKey = (characterId, type) => `${String(characterId || '')}:${String(type || '')}`
const notify = userId => listeners.forEach(listener => {
  try { listener(userId) } catch (error) { console.warn('[characterInteraction] listener failed:', error) }
})

const readLocalStorage = key => {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

const writeLocalStorage = (key, records) => {
  try {
    localStorage.setItem(key, JSON.stringify(records))
    return true
  } catch {
    return false
  }
}

const latestAt = intent => Number(intent?.at) || 0
const mergeRecords = (target, incoming) => {
  Object.entries(normalizeRecords(incoming)).forEach(([characterId, record]) => {
    if (!record || typeof record !== 'object') return
    const current = target[characterId] || {}
    Object.entries(record).forEach(([type, intent]) => {
      if (!intent || typeof intent !== 'object') return
      if (!current[type] || latestAt(intent) >= latestAt(current[type])) current[type] = { ...intent }
    })
    if (Object.keys(current).length) target[characterId] = current
  })
  return target
}

const snapshot = store => ({
  schemaVersion: SCHEMA_VERSION,
  records: clone(store.records),
  updatedAt: Date.now()
})

const persist = (userId, store) => {
  const id = normalizeUserId(userId)
  if (!id) return
  const data = snapshot(store)
  const previous = writeQueues.get(id) || Promise.resolve()
  const next = previous
    .catch(() => undefined)
    .then(async() => {
      try {
        await dbReady
        await db.setItem(storageKey(id), data)
        try { localStorage.removeItem(oldKey(id)) } catch {}
        return true
      } catch (error) {
        console.warn('[characterInteraction] IndexedDB write failed:', error)
        writeLocalStorage(fallbackKey(id), data.records)
        return false
      }
    })
  writeQueues.set(id, next)
  void next.finally(() => {
    if (writeQueues.get(id) === next) writeQueues.delete(id)
  })
  return next
}

export const ensureInteractionHydrated = (userId) => {
  const id = normalizeUserId(userId)
  if (!id) return Promise.resolve()
  const store = getStore(id)
  if (store.hydrated) return Promise.resolve()
  if (store.hydrationPromise) return store.hydrationPromise

  const revisionsAtStart = new Map(store.revisions)
  store.hydrationPromise = Promise.all([
    dbReady.then(() => db.getItem(storageKey(id))).catch(error => {
      console.warn('[characterInteraction] IndexedDB read failed:', error)
      return null
    }),
    Promise.resolve(readLocalStorage(oldKey(id))),
    Promise.resolve(readLocalStorage(fallbackKey(id)))
  ]).then(async([persisted, legacy, fallback]) => {
    const incoming = {}
    mergeRecords(incoming, persisted)
    mergeRecords(incoming, fallback)
    mergeRecords(incoming, legacy)
    Object.entries(incoming).forEach(([characterId, record]) => {
      Object.entries(record || {}).forEach(([type, intent]) => {
        const key = fieldKey(characterId, type)
        // A click made while hydration was pending always wins over old storage.
        if ((store.revisions.get(key) || 0) === (revisionsAtStart.get(key) || 0)) {
          const current = store.records[characterId]?.[type]
          if (!current || latestAt(intent) >= latestAt(current)) {
            store.records[characterId] = { ...(store.records[characterId] || {}), [type]: intent }
          }
        }
      })
    })
    store.hydrated = true
    try {
      await dbReady
      await db.setItem(storageKey(id), snapshot(store))
      try { localStorage.removeItem(oldKey(id)) } catch {}
    } catch (error) {
      console.warn('[characterInteraction] IndexedDB migration failed:', error)
      writeLocalStorage(fallbackKey(id), store.records)
    }
    notify(id)
  }).catch(error => {
    console.warn('[characterInteraction] Interaction hydration failed:', error)
    store.hydrated = true
    notify(id)
  }).finally(() => {
    store.hydrationPromise = null
  })

  return store.hydrationPromise
}

export const subscribeInteractionChanges = listener => {
  if (typeof listener !== 'function') return () => {}
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const readInteractionIntent = (userId, characterId, type) => {
  const store = getStore(userId)
  return store?.records?.[String(characterId || '')]?.[type] || null
}

export const markInteractionIntentRecord = (userId, characterId, type, value) => {
  const id = normalizeUserId(userId)
  const key = String(characterId || '')
  if (!id || !key || !type) return null
  const store = getStore(id)
  const intent = { value: Boolean(value), at: Date.now() }
  store.records[key] = { ...(store.records[key] || {}), [type]: intent }
  store.revisions.set(fieldKey(key, type), (store.revisions.get(fieldKey(key, type)) || 0) + 1)
  persist(id, store)
  notify(id)
  return { userId: id, characterId: key, type, ...intent, revision: store.revisions.get(fieldKey(key, type)) }
}

export const clearInteractionIntentRecord = (userId, characterId, type, token) => {
  const id = normalizeUserId(userId)
  const key = String(characterId || '')
  if (!id || !key || !type) return
  const store = getStore(id)
  const current = store.records[key]?.[type]
  if (!current) return
  if (token && (token.userId !== id || token.characterId !== key || token.type !== type ||
    token.at !== current.at || token.revision !== store.revisions.get(fieldKey(key, type)))) return
  const record = { ...(store.records[key] || {}) }
  delete record[type]
  if (Object.keys(record).length) store.records[key] = record
  else delete store.records[key]
  store.revisions.set(fieldKey(key, type), (store.revisions.get(fieldKey(key, type)) || 0) + 1)
  persist(id, store)
  notify(id)
}

export const clearInteractionMemory = userId => stores.delete(normalizeUserId(userId))

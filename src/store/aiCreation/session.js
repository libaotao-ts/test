export const makeSessionKey = (scope, userId) =>
  `ai-creation:${scope}:${String(userId || 'guest')}`

const isLocalPreviewUrl = value => /^(?:data|blob|file):/i.test(value.trim())

export const normalizeRemoteMediaUrl = value => {
  if (typeof value !== 'string') return ''
  const url = value.trim()
  if (!url) return ''
  try {
    const protocol = new URL(url).protocol
    return protocol === 'http:' || protocol === 'https:' ? url : ''
  } catch {
    return ''
  }
}

// 会话需要跨页面恢复，只持久化 JSON 安全值；本地预览地址离开当前页面后可能失效。
const isSerializable = (value, seen = new WeakSet()) => {
  if (value === null || typeof value === 'boolean') return true
  if (typeof value === 'string') return !isLocalPreviewUrl(value)
  if (typeof value === 'number') return Number.isFinite(value)
  if (typeof value !== 'object' || seen.has(value)) return false

  seen.add(value)
  if (Array.isArray(value)) {
    const serializable = value.every(item => isSerializable(item, seen))
    seen.delete(value)
    return serializable
  }

  const prototype = Object.getPrototypeOf(value)
  const serializable =
    (prototype === Object.prototype || prototype === null) &&
    Object.getOwnPropertySymbols(value).length === 0 &&
    Object.values(value).every(item => isSerializable(item, seen))
  seen.delete(value)
  return serializable
}

export const readUserSession = (storage, scope, userId, fallback) => {
  try {
    const raw = storage.getItem(makeSessionKey(scope, userId))
    if (!raw) return fallback
    const value = JSON.parse(raw)
    return isSerializable(value) ? value : fallback
  } catch {
    return fallback
  }
}

export const writeUserSession = (storage, scope, userId, value) => {
  if (!isSerializable(value)) {
    throw new TypeError('AI Creation session state must be serializable')
  }
  storage.setItem(makeSessionKey(scope, userId), JSON.stringify(value))
}

export const copySessionValue = value => {
  if (!isSerializable(value)) {
    throw new TypeError('AI Creation session state must be serializable')
  }
  return JSON.parse(JSON.stringify(value))
}

export const removeUserSession = (storage, scope, userId) => {
  storage.removeItem(makeSessionKey(scope, userId))
}

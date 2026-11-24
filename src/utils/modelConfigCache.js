import { getModel } from '@/utils/api'

const modelConfigCache = new Map()
const modelConfigInflight = new Map()
// token 刷新和全量配置请求返回的对象结构不同，不能共用同一个 in-flight map，
// 否则调用方可能拿到另一个请求的缓存对象。
const modelTokenRefreshInflight = new Map()

const normalizeModelConfig = (result) => {
  if (Array.isArray(result)) {
    return {
      models: result,
      memory_slider: {},
      current_conversation_tokens: 0,
      current_conversation_model_id: ''
    }
  }
  return result
}

const cacheKey = (conversationId, memoryLimit) =>
  `${String(conversationId || '')}:${Number(memoryLimit) || 0}`

const refreshCachedConversationTokens = (conversationId, memoryLimit, cached) => {
  const key = cacheKey(conversationId, memoryLimit)
  if (modelTokenRefreshInflight.has(key)) return modelTokenRefreshInflight.get(key)

  const request = getModel({
    conversationId,
    memoryLimit
  }, { silent: true })
    .then(normalizeModelConfig)
    .then((result) => {
      if (result) {
        cached.current_conversation_tokens = result.current_conversation_tokens || 0
        cached.current_conversation_model_id = result.current_conversation_model_id || cached.current_conversation_model_id || ''
      }
      return cached
    })
    .catch(() => {
      // 缓存的模型目录仍可用；实时 token 刷新失败时保留旧值，不阻塞面板。
      return cached
    })
    .finally(() => {
      if (modelTokenRefreshInflight.get(key) === request) modelTokenRefreshInflight.delete(key)
    })

  modelTokenRefreshInflight.set(key, request)
  return request
}

// 模型目录按会话和记忆上限缓存；聊天页预加载与打开面板共用同一请求。
export const ensureModelConfig = async(conversationId, memoryLimit, { force = false } = {}) => {
  const id = String(conversationId || '').trim()
  if (!id) return null

  const key = cacheKey(id, memoryLimit)
  if (!force && modelConfigCache.has(key)) {
    return refreshCachedConversationTokens(id, memoryLimit, modelConfigCache.get(key))
  }
  if (!force && modelConfigInflight.has(key)) return modelConfigInflight.get(key)

  const request = getModel({
    conversationId: id,
    memoryLimit
  }, { silent: true })
    .then(normalizeModelConfig)
    .then((config) => {
      if (config) modelConfigCache.set(key, config)
      return config
    })
    .catch(() => null)
    .finally(() => {
      if (modelConfigInflight.get(key) === request) modelConfigInflight.delete(key)
    })

  modelConfigInflight.set(key, request)
  return request
}

export const clearModelConfigCache = (conversationId = '') => {
  const prefix = `${String(conversationId || '').trim()}:`
  for (const key of modelConfigCache.keys()) {
    if (!conversationId || key.startsWith(prefix)) modelConfigCache.delete(key)
  }
}

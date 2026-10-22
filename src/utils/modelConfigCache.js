import { getModel } from '@/utils/api'

const modelConfigCache = new Map()
const modelConfigInflight = new Map()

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

// 模型目录按会话和记忆上限缓存；聊天页预加载与打开面板共用同一请求。
export const ensureModelConfig = async(conversationId, memoryLimit, { force = false } = {}) => {
  const id = String(conversationId || '').trim()
  if (!id) return null

  const key = cacheKey(id, memoryLimit)
  if (!force && modelConfigCache.has(key)) return modelConfigCache.get(key)
  if (!force && modelConfigInflight.has(key)) return modelConfigInflight.get(key)

  const request = getModel({
    conversationId: id,
    memoryLimit
  })
    .then(normalizeModelConfig)
    .then((config) => {
      if (config) modelConfigCache.set(key, config)
      return config
    })
    .catch(() => null)
    .finally(() => {
      modelConfigInflight.delete(key)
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

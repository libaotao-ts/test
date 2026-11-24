import { getAiImageCreationConfig } from '@/utils/api'

const stylePayloadCache = new Map()
const styleRequestCache = new Map()
const STORAGE_PREFIX = 'ai-chat:image-styles:'

const getCacheKey = (params = {}) => JSON.stringify({
  language: params.language || 'en',
  userId: params.userId || '',
  type: params.type || '',
  character: params.character || ''
})

const getStorageKey = (key) => `${STORAGE_PREFIX}${key}`

const readStoredPayload = (key) => {
  try {
    const raw = localStorage.getItem(getStorageKey(key))
    if (!raw) return null
    const payload = JSON.parse(raw)
    stylePayloadCache.set(key, payload)
    return payload
  } catch (error) {
    console.warn('读取图片风格缓存失败:', error)
    return null
  }
}

const saveStoredPayload = (key, payload) => {
  try {
    localStorage.setItem(getStorageKey(key), JSON.stringify(payload))
  } catch (error) {
    // localStorage 空间不足或不可用时仍保留内存缓存，不影响创建页使用。
    console.warn('保存图片风格缓存失败:', error)
  }
}

// 预加载并缓存图片风格。页面内和 localStorage 共用同一份数据，避免重复请求。
export const preloadImageStyles = (params = {}) => {
  const { forceRefresh = false, ...requestParams } = params
  const key = getCacheKey(requestParams)
  if (!forceRefresh) {
    if (stylePayloadCache.has(key)) return Promise.resolve(stylePayloadCache.get(key))
    const storedPayload = readStoredPayload(key)
    if (storedPayload) return Promise.resolve(storedPayload)
  }
  if (styleRequestCache.has(key)) return styleRequestCache.get(key)

  const request = getAiImageCreationConfig(requestParams)
    .then((payload) => {
      stylePayloadCache.set(key, payload)
      saveStoredPayload(key, payload)
      return payload
    })
    .catch((error) => {
      styleRequestCache.delete(key)
      throw error
    })
    .finally(() => {
      styleRequestCache.delete(key)
    })

  styleRequestCache.set(key, request)
  return request
}

// 创建表单先同步读取内存或 localStorage 中的缓存，减少风格卡片的空白/闪烁。
export const getCachedImageStyles = (params = {}) => {
  const key = getCacheKey(params)
  return stylePayloadCache.get(key) || readStoredPayload(key)
}

// 创建表单使用同一个预加载请求；forceRefresh 仅用于生图失败后的显式更新。
export const getImageStyles = (params = {}) => preloadImageStyles(params)

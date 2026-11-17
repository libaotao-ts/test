import { getAiImageCreationConfig } from '@/utils/api'

const stylePayloadCache = new Map()
const styleRequestCache = new Map()

const getCacheKey = (params = {}) => `${params.language || 'en'}:${params.userId || ''}`

// 预加载并缓存图片风格。缓存只存在当前页面会话内，避免每次打开创建表单重复请求。
export const preloadImageStyles = (params = {}) => {
  const key = getCacheKey(params)
  if (stylePayloadCache.has(key)) return Promise.resolve(stylePayloadCache.get(key))
  if (styleRequestCache.has(key)) return styleRequestCache.get(key)

  const request = getAiImageCreationConfig(params)
    .then((payload) => {
      stylePayloadCache.set(key, payload)
      return payload
    })
    .catch((error) => {
      styleRequestCache.delete(key)
      throw error
    })

  styleRequestCache.set(key, request)
  return request
}

// 创建表单先同步读取已缓存的数据，减少风格卡片的空白/闪烁。
export const getCachedImageStyles = (params = {}) => stylePayloadCache.get(getCacheKey(params))

// 创建表单使用同一个预加载请求；未经过创作中心时才作为兜底发起一次请求。
export const getImageStyles = (params = {}) => preloadImageStyles(params)

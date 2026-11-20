import { createOc } from '@/utils/api'

const templatePayloadCache = new Map()
const templateRequestCache = new Map()

const getCacheKey = (params = {}) => JSON.stringify({
  userId: params.userId || '',
  page: Number(params.page) || 1,
  entity_type: params.entity_type || ''
})

// 创建中心和创建表单共用同一份模板请求，避免进入创建页时重复请求标签数据。
export const preloadCreatedImageTemplates = (params = {}) => {
  const key = getCacheKey(params)
  if (templatePayloadCache.has(key)) return Promise.resolve(templatePayloadCache.get(key))
  if (templateRequestCache.has(key)) return templateRequestCache.get(key)

  const request = createOc(params)
    .then((payload) => {
      templatePayloadCache.set(key, payload)
      return payload
    })
    .catch((error) => {
      templateRequestCache.delete(key)
      throw error
    })

  templateRequestCache.set(key, request)
  return request
}

export const getCachedCreatedImageTemplates = (params = {}) => {
  return templatePayloadCache.get(getCacheKey(params))
}

// 直接打开创建表单时的兜底请求；从创建中心进入时通常已经命中预加载缓存。
export const getCreatedImageTemplates = (params = {}) => preloadCreatedImageTemplates(params)

import { getRandomCharacters } from '@/utils/api'

const pendingByUser = new Map()

const getUserKey = (userId) => String(userId || '')

export const resolveStoryUserId = (userId = '') => getUserKey(
  userId || localStorage.getItem('currentUserId') || ''
)

// Story 首屏数据在用户真正进入页面前后台请求；同一用户只保留一条在途请求。
// 请求失败时删除缓存，让用户进入 Story 后可以正常重试。
export const prefetchStoryFeed = (userId = '') => {
  const key = getUserKey(userId)
  // 没有稳定的用户身份时不要预取游客数据；否则用户信息完成后会再次请求第一页。
  if (!key) return null
  if (pendingByUser.has(key)) return pendingByUser.get(key)

  const request = getRandomCharacters(
    { userId: key || undefined, page: 1 },
    { silent: true }
  ).then((response) => {
    const characters = Array.isArray(response?.data) ? response.data : []
    characters.slice(0, 3).forEach((character) => {
      const source = character?.cover || character?.avatar
      if (!source) return
      const image = new Image()
      image.decoding = 'async'
      image.src = source
    })
    return response
  }).catch((error) => {
    if (pendingByUser.get(key) === request) pendingByUser.delete(key)
    console.warn('预加载故事首屏数据失败:', error)
    return null
  })

  pendingByUser.set(key, request)
  return request
}

export const consumePrefetchedStoryFeed = (userId = '') => {
  const key = getUserKey(userId)
  const request = pendingByUser.get(key)
  if (request) pendingByUser.delete(key)
  return request || null
}

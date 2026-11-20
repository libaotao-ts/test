import { getRandomCharacters } from '@/utils/api'

/**
 * 剧场右侧栏「其他故事」第一页的预取缓存。
 *
 * 进剧场时右侧栏就会展开，如果等面板挂载后再请求，用户先看到的是「加载中」。
 * 所以在进场时先把第一页拉好，面板挂载时直接命中缓存渲染。
 * 只缓存第一页（随机角色流，翻页没有复用价值），并按 userId 区分账号。
 */
const CACHE_TTL = 5 * 60 * 1000

let cache = { userId: '', items: [], hasMore: true, fetchedAt: 0 }
let inflight = null

export const fetchOtherStoriesPage = async(userId, page) => {
  const res = await getRandomCharacters({ userId, page }, { silent: true })
  return {
    items: Array.isArray(res?.data) ? res.data : [],
    hasMore: Boolean(res?.has_more)
  }
}

export const getCachedOtherStories = (userId) => {
  if (!userId || cache.userId !== userId) return null
  if (!cache.fetchedAt || Date.now() - cache.fetchedAt > CACHE_TTL) return null
  return { items: cache.items, hasMore: cache.hasMore }
}

// 进场预取和面板挂载几乎同时发生，两边共用一个在途请求，避免重复打接口。
export const loadOtherStories = (userId) => {
  const cached = getCachedOtherStories(userId)
  if (cached) return Promise.resolve(cached)
  if (inflight && inflight.userId === userId) return inflight.promise

  const promise = fetchOtherStoriesPage(userId, 1)
    .then((data) => {
      cache = { userId, items: data.items, hasMore: data.hasMore, fetchedAt: Date.now() }
      return data
    })
    .finally(() => {
      if (inflight?.promise === promise) inflight = null
    })
  inflight = { userId, promise }
  return promise
}

export const prefetchOtherStories = (userId) => {
  if (!userId) return
  loadOtherStories(userId).catch(() => {
    // 预取失败不打扰用户：面板展开时会再走一次并给出重试入口
  })
}

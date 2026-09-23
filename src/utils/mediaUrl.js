/**
 * 会过期的签名媒体地址工具。
 *
 * icdn1.emarachat.ai 返回的是带 exp/sig 参数的短时效签名地址，
 * 过期后图片会 403/加载失败，需要重新请求接口换取新的签名地址。
 */

const EXPIRING_MEDIA_HOSTS = ['icdn1.emarachat.ai']

// 判断是否为会过期的签名媒体地址。
// 必须按 hostname 精确匹配，不能用 url.includes(host) 做子串匹配：
// 那样 noticdn1.emarachat.ai、evil.com/?u=icdn1.emarachat.ai 之类
// 都会被误判成签名地址，触发多余的刷新请求。
export const isExpiringMediaUrl = url => {
  if (typeof url !== 'string' || !url) return false

  let hostname = ''
  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'http://localhost'
    hostname = new URL(url, base).hostname
  } catch {
    return false // 解析不出来的一律视为不匹配
  }
  if (!hostname) return false

  return EXPIRING_MEDIA_HOSTS.some(host => hostname === host || hostname.endsWith(`.${host}`))
}

// 从 <img> 的 error 事件里取出失败地址
export const getFailedImageUrl = event => {
  const target = event?.target
  return target?.currentSrc || target?.src || ''
}

/**
 * 创建一个「同一角色只刷新一次」的守卫。
 * 图片签名过期时同一角色往往有多个 <img> 同时报错，
 * 用它避免并发重复请求接口。
 */
export const createMediaRefreshGuard = () => {
  const refreshed = new Set()
  return {
    shouldRefresh(key) {
      if (!key || refreshed.has(key)) return false
      refreshed.add(key)
      return true
    },
    reset(key) {
      if (key) refreshed.delete(key)
      else refreshed.clear()
    }
  }
}

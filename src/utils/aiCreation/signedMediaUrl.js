/**
 * 服务端返回的图片 / 视频地址是带 exp 参数的签名 URL
 * （实测有效期约 1 小时，且服务端每次读取都会重新签发）。
 *
 * 这里集中提供「是否临期」和「是否已失效」两个判断，供两处共用：
 * - 媒体地址续期：临期（含已过期）就该向服务端换一份新地址。
 * - 封面兜底展示：只有地址真的失效了，才需要退回参考图。
 *
 * 没有 exp 的地址视为长期有效，不做无谓刷新。
 */

// 到期前多久开始续期，留出一次请求 + 渲染的时间。
export const MEDIA_URL_REFRESH_AHEAD_MS = 5 * 60 * 1000

export const parseSignedUrlExpiry = url => {
  const match = String(url || '').match(/[?&]exp=(\d+)/)
  return match ? Number(match[1]) * 1000 : 0
}

// 临期：已过期或即将过期（默认 5 分钟内）。
export const isSignedUrlExpiring = (url, aheadMs = MEDIA_URL_REFRESH_AHEAD_MS) => {
  const expiry = parseSignedUrlExpiry(url)
  return expiry > 0 && expiry - Date.now() <= aheadMs
}

// 已失效：此时地址一定取不到内容，展示层才需要走兜底。
export const isSignedUrlExpired = url => {
  const expiry = parseSignedUrlExpiry(url)
  return expiry > 0 && expiry <= Date.now()
}

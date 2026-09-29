/**
 * 视频没有封面（poster）时的首帧兜底。
 *
 * 为什么需要：`<video preload="metadata">` 在没有 poster 时，部分浏览器只拉元数据、
 * 不解码画面，卡片会一直停在黑底。视频封面不再拿参考图兜底之后，
 * 「退回首帧」必须由这里保证，否则只是把封面从「错的图」换成了「黑的框」。
 *
 * 行为与 AiCreationHistory.vue 里既有的 showVideoCoverFrame 一致。
 */

/**
 * 在 loadedmetadata 时轻微 seek 到起点，让浏览器解码并显示真实首帧。
 *
 * @param {HTMLVideoElement|null} video 触发 loadedmetadata 的 video 元素
 * @param {boolean} hasPoster 该视频是否已经有真实封面；有封面时不需要 seek
 */
export const seekVideoCoverFrame = (video, hasPoster) => {
  if (!video || hasPoster || video.currentTime !== 0) return
  try {
    // 用 0.01s 而不是 0：0 会被浏览器当成「仍在起点」，不会触发解码。
    video.currentTime = Number.isFinite(video.duration)
      ? Math.min(0.01, video.duration)
      : 0.01
  } catch {
    // 不支持 seek 的视频保持原状，用户仍可点击播放或进入全屏预览查看。
  }
}

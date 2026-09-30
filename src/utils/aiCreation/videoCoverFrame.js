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

/**
 * 等「首帧真的呈现出来」。
 *
 * 为什么需要：换片后 <video> 会进入「有 src、还没有帧」的状态，此时元素画什么并不确定
 * （实测 Chromium 与 WebKit 都画元素自身的 background，所以 `background: #000` 是能挡住的；
 * 真正让用户看到「白闪」的不是这一层）。白闪来自换片到新片首帧呈现之间的那段窗口：
 * 窗口里元素只要还可见，露出的就是上一部影片的残留画面、或者新片那第一帧
 * —— 首帧偏亮时（图生视频的首帧常常就是那张角色图）就是「白闪一下」。
 * 所以必须做两件事：隐藏当帧瞬时生效（见 AiVideoWorkspace.vue 的 transition 位置），
 * 以及把揭幕（把元素显示出来）推迟到「帧已呈现」：
 * - 支持 requestVideoFrameCallback 时以它为准（帧提交给合成器时回调）；
 * - 同时轮询 readyState：拿到当前帧（HAVE_CURRENT_DATA）后再等两帧 rAF；
 * - 两条路谁先到用谁；都等不到时最多等 maxWaitMs，避免播放器永远不出现。
 *
 * @param {HTMLVideoElement|null} video 目标元素
 * @param {object} [options]
 * @param {() => boolean} [options.isCurrent] 每次判定前确认仍是当前媒体；换片后立即作废
 * @param {number} [options.pollMs] 轮询间隔
 * @param {number} [options.maxWaitMs] 最长等待时间
 * @returns {Promise<boolean>} true 表示可以揭幕；false 表示这次登记已作废
 */
export const whenVideoFramePainted = (
  video,
  { isCurrent = () => true, pollMs = 300, maxWaitMs = 20000 } = {}
) => {
  if (!video) return Promise.resolve(false)
  return new Promise(resolve => {
    let frameCallbackId = null
    let timer = null
    let settled = false
    const deadline = Date.now() + maxWaitMs
    const nextFrame = typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function'
      ? window.requestAnimationFrame.bind(window)
      : callback => setTimeout(callback, 16)

    const cleanup = () => {
      if (frameCallbackId !== null && typeof video.cancelVideoFrameCallback === 'function') {
        video.cancelVideoFrameCallback(frameCallbackId)
      }
      frameCallbackId = null
      if (timer !== null) {
        clearTimeout(timer)
        timer = null
      }
    }
    const finish = accepted => {
      if (settled) return
      settled = true
      cleanup()
      resolve(Boolean(accepted) && isCurrent())
    }
    // 当前帧可用后再等两帧：第一帧数据到，第二帧合成器才把它画出来。
    const revealAfterPaint = () => nextFrame(() => nextFrame(() => finish(true)))
    const poll = () => {
      timer = null
      if (settled) return
      if (!isCurrent()) {
        finish(false)
        return
      }
      if (video.readyState >= 2 /* HAVE_CURRENT_DATA：当前位置已经有帧 */) {
        revealAfterPaint()
        return
      }
      if (Date.now() >= deadline) {
        // 媒体迟迟不出帧时也放行：调用方在播放器上盖了黑底遮罩，这里放行不会白闪。
        finish(true)
        return
      }
      timer = setTimeout(poll, pollMs)
    }

    if (typeof video.requestVideoFrameCallback === 'function') {
      frameCallbackId = video.requestVideoFrameCallback(() => {
        frameCallbackId = null
        if (settled) return
        if (!isCurrent()) {
          finish(false)
          return
        }
        finish(true)
      })
    }
    timer = setTimeout(poll, pollMs)
  })
}

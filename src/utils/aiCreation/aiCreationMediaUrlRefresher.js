import { getAiGenerationTaskStatus } from '@/utils/api'
import { normalizeRemoteMediaUrl } from '@/store/aiCreation/session'
import { TASK_STATUS, normalizeMediaUrl, normalizePosterUrl } from './aiCreationModels'
import { isSignedUrlExpiring } from './signedMediaUrl'

/**
 * AI Creation 已完成任务的媒体地址续期。
 *
 * 为什么需要：任务一旦 COMPLETED，轮询就停了，而 posterUrl / resultUrl 都是带 exp 的签名
 * URL（约 1 小时）。地址过期后封面会变黑 / 消失，视频也播不出来；而且这两个地址已经被
 * 写进 localStorage，刷新页面只会把过期地址再读回来。
 *
 * 做法：对临期或缺失地址的已完成任务，按 taskId 重新拉一次任务状态，用服务端重新签发的
 * 地址覆盖 Store。只在拿得到新地址且确实变化时才写回，失败静默保留原缓存。
 */

// 单次续期最多处理的任务数，避免历史任务过多时打满请求。
const REFRESH_LIMIT = 12
// 并发上限，和角色主页保持一致。
const REFRESH_CONCURRENCY = 3

/**
 * 判断任务是否需要续期。
 *
 * 封面只有「原本就存在」才续：后端没返回封面时 posterUrl 恒为空，
 * 否则每次检查都会白拉一次状态。
 */
export const taskNeedsMediaUrlRefresh = task => {
  if (!task || task.status !== TASK_STATUS.COMPLETED) return false
  if (!String(task.taskId || '').trim()) return false
  return !normalizeRemoteMediaUrl(task.resultUrl) ||
    isSignedUrlExpiring(task.resultUrl) ||
    isSignedUrlExpiring(task.posterUrl)
}

export const createAiCreationMediaUrlRefresher = ({
  patchTask,
  requestStatus = getAiGenerationTaskStatus,
  limit = REFRESH_LIMIT,
  concurrency = REFRESH_CONCURRENCY,
  warn = (...args) => console.warn(...args)
} = {}) => {
  // 同一个 taskId 同时只会有一个续期请求在跑。
  const inFlight = new Map()

  const refreshTask = task => {
    const taskId = String(task?.taskId || '').trim()
    if (!taskId || typeof patchTask !== 'function') return Promise.resolve(false)
    const running = inFlight.get(taskId)
    if (running) return running

    const request = (async() => {
      try {
        const resultUrl = normalizeRemoteMediaUrl(task.resultUrl)
        const posterUrl = normalizeRemoteMediaUrl(task.posterUrl)
        const needsResultRefresh = !resultUrl || isSignedUrlExpiring(resultUrl)
        const needsPosterRefresh = Boolean(posterUrl) && isSignedUrlExpiring(posterUrl)
        if (!needsResultRefresh && !needsPosterRefresh) return false

        // silent：续期失败不该弹全局错误弹窗，下面的 catch 会兜住。
        const statusPayload = await requestStatus(taskId, { silent: true })
        const patch = {}

        if (needsResultRefresh) {
          const freshResultUrl = normalizeMediaUrl(statusPayload || {}, task.mediaType)
          if (freshResultUrl && freshResultUrl !== resultUrl) patch.resultUrl = freshResultUrl
        }

        if (needsPosterRefresh) {
          // 不传 request：只认服务端自己返回的封面字段，
          // 否则会把参考图当成视频封面写回来（整列显示同一张参考图）。
          const freshPosterUrl = normalizePosterUrl(statusPayload || {}, {})
          const nextResultUrl = patch.resultUrl || resultUrl
          // 后端部分视频把视频地址放在 cover 上，这种「封面」不能当图片用。
          if (
            freshPosterUrl &&
            freshPosterUrl !== posterUrl &&
            freshPosterUrl !== nextResultUrl
          ) {
            patch.posterUrl = freshPosterUrl
          }
        }

        if (!Object.keys(patch).length) return false
        patchTask(task.clientId, patch)
        return true
      } catch (error) {
        // 服务端已不再保留该任务时取不到新地址，保留原缓存即可，不删除用户记录。
        warn('[ai-creation] 媒体地址续期失败:', taskId, error)
        return false
      }
    })()

    inFlight.set(taskId, request)
    return request.finally(() => {
      inFlight.delete(taskId)
    })
  }

  /**
   * 批量续期：只挑需要续期的任务，分批并发执行。
   * @returns {Promise<number>} 实际更新成功的任务数
   */
  const refreshStaleMediaUrls = async(tasks = []) => {
    const targets = (Array.isArray(tasks) ? tasks : [])
      .filter(taskNeedsMediaUrlRefresh)
      .slice(0, limit)
    if (!targets.length) return 0

    let refreshedCount = 0
    for (let index = 0; index < targets.length; index += concurrency) {
      const results = await Promise.all(
        targets.slice(index, index + concurrency).map(task => refreshTask(task))
      )
      refreshedCount += results.filter(Boolean).length
    }
    return refreshedCount
  }

  return { refreshStaleMediaUrls, refreshTask }
}

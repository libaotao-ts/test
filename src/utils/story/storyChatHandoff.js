// 剧场 → 聊天模式的恢复标记。
//
// Story 聊天只是从 storySessionRepository 的原始 events 投影出来的临时视图，
// 不会再写进 info store 的持久化快照。浏览器刷新时聊天页需要知道「刚才看的是哪条故事」，
// 所以进入聊天模式时把 sessionId 记到 sessionStorage，刷新后按它直接读故事仓库
// 的原始记录，而不是依赖 chatArr 里的临时快照。
//
// 只用 sessionStorage：它在当前标签页刷新/前进后退时保留，关掉标签页就清掉，
// 不会像 localStorage 那样把上一轮的 Story 带到下次打开站点、误覆盖普通聊天。
// 从 Story 聊天切到普通聊天、或离开「聊天 ↔ 剧场」链路时必须清掉。

const SESSION_STORAGE_KEY = 'activeStoryChatSessionId'

// 切换到普通聊天时，路由 query 的清理是异步的（router.replace 需要等一次导航）；
// 这段时间里会话变化会触发恢复 watcher，可能又按旧 query 把页面抢回 Story。
// 用一个短时间的抑制窗口挡住这类重入，切完普通聊天后自然失效。
let suppressRestoreUntil = 0

export const suppressStoryChatRestore = (durationMs = 2000) => {
  suppressRestoreUntil = Date.now() + Math.max(0, Number(durationMs) || 0)
}

export const isStoryChatRestoreSuppressed = () => Date.now() < suppressRestoreUntil

// 主动打开某条 Story 聊天时清掉抑制，确保恢复 watcher 能立即生效。
export const clearStoryChatRestoreSuppression = () => {
  suppressRestoreUntil = 0
}

export const rememberStoryChatHandoff = (sessionId) => {
  const id = String(sessionId || '').trim()
  if (!id) return
  try { sessionStorage.setItem(SESSION_STORAGE_KEY, id) } catch { /* 隐私模式忽略 */ }
}

export const readStoryChatHandoff = () => {
  try {
    return String(sessionStorage.getItem(SESSION_STORAGE_KEY) || '').trim()
  } catch {
    return ''
  }
}

export const clearStoryChatHandoff = () => {
  try { sessionStorage.removeItem(SESSION_STORAGE_KEY) } catch { /* ignore */ }
}

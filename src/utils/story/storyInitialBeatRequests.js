// 剧场自动首拍请求按 sessionId 去重。
// StoryScene 离开后可能被卸载，组件内的 Promise 会丢失；这里放在模块级，
// 让重新进入同一 session 的新组件复用原请求，而不是再次推进服务端剧情。
const pendingInitialBeatRequests = new Map()

export const runStoryInitialBeat = (sessionId, request) => {
  const id = String(sessionId || '')
  if (!id) return Promise.resolve(null)

  const existing = pendingInitialBeatRequests.get(id)
  if (existing) return existing.promise

  const entry = {
    promise: null
  }
  entry.promise = Promise.resolve()
    .then(request)
    .then((response) => {
      // 没有响应通常代表请求被业务动作拦截；释放锁，允许之后重试。
      if (!response) pendingInitialBeatRequests.delete(id)
      return response
    })
    .catch((error) => {
      // 请求失败必须释放锁，否则这个 session 后续永远无法重试。
      pendingInitialBeatRequests.delete(id)
      throw error
    })
  pendingInitialBeatRequests.set(id, entry)
  return entry.promise
}

// 响应已由当前剧场实例渲染并落库后释放。成功请求在落库前一直保留，
// 防止另一个实例在这个窗口里重新发起 continue 请求。
export const finishStoryInitialBeat = (sessionId, promise) => {
  const id = String(sessionId || '')
  const entry = pendingInitialBeatRequests.get(id)
  if (entry && (!promise || entry.promise === promise)) {
    pendingInitialBeatRequests.delete(id)
  }
}

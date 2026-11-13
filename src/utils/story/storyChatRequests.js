// Story 聊天模式里仍在途的请求。
//
// 聊天页的「继续 / 重新生成 / 发送 / 礼物」只有拿到后端回复后，才会把这一轮
// 写回 Story 仓库；用户提前回到剧场并点「重新开始」时，如果不等这些请求结束，
// 旧 Story 的最后一轮就还没落库，看起来就像聊过的内容丢了。
//
// 这里只记录「请求从开始到写回完成」的窗口，不持有请求本身。
const pendingBySession = new Map()

export const beginStoryChatRequest = (sessionId) => {
  const id = String(sessionId || '')
  if (!id) return () => {}
  const state = pendingBySession.get(id) || { count: 0, waiters: new Set() }
  pendingBySession.set(id, state)
  state.count += 1

  let finished = false
  return () => {
    if (finished) return
    finished = true
    state.count -= 1
    if (state.count > 0) return
    pendingBySession.delete(id)
    const waiters = [...state.waiters]
    state.waiters.clear()
    waiters.forEach((resolve) => resolve())
  }
}

export const waitForStoryChatRequests = (sessionId) => {
  const state = pendingBySession.get(String(sessionId || ''))
  if (!state || state.count <= 0) return Promise.resolve()
  return new Promise((resolve) => { state.waiters.add(resolve) })
}

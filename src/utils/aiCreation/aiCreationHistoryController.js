import {
  normalizeHistoryCard,
  normalizeHistoryPage,
  resolveHistoryLoadFailure,
  resolveHistoryPage
} from './aiCreationModels'

const createInitialState = () => ({
  pageState: 'loading',
  items: [],
  currentPage: 1,
  hasMore: true,
  isLoadingMore: false,
  loadMoreError: false
})

const copyState = state => ({ ...state, items: [...state.items] })
const createSeededState = initialState => ({
  ...createInitialState(),
  ...(initialState || {}),
  items: Array.isArray(initialState?.items) ? [...initialState.items] : []
})
const noop = () => undefined
const firstPageRequestsByUserId = new Map()

// 接口分页先解包，再逐条过滤无法形成稳定身份或媒体地址的记录。
const normalizeHistoryResponse = response => {
  const page = normalizeHistoryPage(response)
  return {
    items: page.items.map(normalizeHistoryCard).filter(Boolean),
    hasMore: page.hasMore
  }
}

// Layout 预取与 History 冷进入按用户复用同一首屏 Promise，请求结束后立即释放。
export const requestAiCreationHistoryFirstPage = ({ requestHistory, userId }) => {
  const requestKey = String(userId || '')
  const pendingRequest = firstPageRequestsByUserId.get(requestKey)
  if (pendingRequest) return pendingRequest

  const request = Promise.resolve()
    .then(() => requestHistory({ userId, page: 1 }))
    .then(normalizeHistoryResponse)
  firstPageRequestsByUserId.set(requestKey, request)

  const clearRequest = () => {
    if (firstPageRequestsByUserId.get(requestKey) === request) {
      firstPageRequestsByUserId.delete(requestKey)
    }
  }
  void request.then(clearRequest, clearRequest)
  return request
}

// 同一任务的签名 URL 或手动重载代际变化时，必须视为新的媒体实例。
export const createHistoryMediaIdentity = (card = {}, reloadGeneration = 0) => JSON.stringify([
  String(card.clientId || ''),
  String(card.resultUrl || ''),
  Number(reloadGeneration) || 0
])

export const isCurrentHistoryMediaIdentity = (eventIdentity, card, reloadGeneration = 0) =>
  Boolean(eventIdentity) && eventIdentity === createHistoryMediaIdentity(card, reloadGeneration)

export const createAiCreationHistoryController = ({
  requestHistory,
  onStateChange = noop,
  initialState = null,
  initialUserId = ''
}) => {
  let state = createSeededState(initialState)
  // 翻页和切换用户可能产生并发请求，版本号用于丢弃已过期的响应。
  let requestVersion = 0
  let activeUserId = String(initialUserId || '')

  const publish = () => onStateChange(copyState(state))
  const setState = nextState => {
    state = nextState
    publish()
  }
  const getState = () => copyState(state)
  const applyPage = (page, pageNumber) => setState({
    ...resolveHistoryPage(state, page, pageNumber),
    isLoadingMore: false
  })

  const loadFirstPage = async userId => {
    const owner = ++requestVersion
    const nextUserId = userId || ''
    const userChanged = String(activeUserId) !== String(nextUserId)
    activeUserId = nextUserId
    setState({
      // 同用户刷新保留旧卡片避免闪空；切换用户必须清空，防止短暂展示上一账号数据。
      ...(userChanged ? createInitialState() : state),
      pageState: 'loading',
      isLoadingMore: false,
      loadMoreError: false
    })

    if (!activeUserId) {
      applyPage({ items: [], hasMore: false }, 1)
      return getState()
    }

    try {
      const page = await requestAiCreationHistoryFirstPage({
        requestHistory,
        userId: activeUserId
      })
      // 只允许当前最新请求落地，旧用户或旧页响应直接失效。
      if (owner !== requestVersion) return getState()
      applyPage(page, 1)
    } catch {
      if (owner !== requestVersion) return getState()
      setState({
        ...resolveHistoryLoadFailure(state, true),
        isLoadingMore: false
      })
    }
    return getState()
  }

  const loadMore = async() => {
    if (state.isLoadingMore || !state.hasMore || !activeUserId) return getState()

    const page = state.currentPage + 1
    const owner = ++requestVersion
    setState({ ...state, isLoadingMore: true, loadMoreError: false })

    try {
      const response = await requestHistory({ userId: activeUserId, page })
      if (owner !== requestVersion) return getState()
      applyPage(normalizeHistoryResponse(response), page)
    } catch {
      if (owner !== requestVersion) return getState()
      setState({
        ...resolveHistoryLoadFailure(state, false),
        isLoadingMore: false
      })
    } finally {
      if (owner === requestVersion && state.isLoadingMore) {
        setState({ ...state, isLoadingMore: false })
      }
    }
    return getState()
  }

  const cancelPending = () => {
    requestVersion += 1
    setState({ ...state, isLoadingMore: false })
  }

  return { getState, loadFirstPage, loadMore, cancelPending }
}

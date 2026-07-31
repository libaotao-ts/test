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
const noop = () => undefined

export const createAiCreationHistoryController = ({ requestHistory, onStateChange = noop }) => {
  let state = createInitialState()
  // 翻页和切换用户可能产生并发请求，版本号用于丢弃已过期的响应。
  let requestVersion = 0
  let activeUserId = ''

  const publish = () => onStateChange(copyState(state))
  const setState = nextState => {
    state = nextState
    publish()
  }
  const getState = () => copyState(state)
  const normalizePage = response => {
    const page = normalizeHistoryPage(response)
    return {
      items: page.items.map(normalizeHistoryCard).filter(Boolean),
      hasMore: page.hasMore
    }
  }
  const applyPage = (page, pageNumber) => setState({
    ...resolveHistoryPage(state, page, pageNumber),
    isLoadingMore: false
  })

  const loadFirstPage = async userId => {
    const owner = ++requestVersion
    activeUserId = userId || ''
    setState({
      ...state,
      pageState: 'loading',
      isLoadingMore: false,
      loadMoreError: false
    })

    if (!activeUserId) {
      applyPage({ items: [], hasMore: false }, 1)
      return getState()
    }

    try {
      const response = await requestHistory({ userId: activeUserId, page: 1 })
      if (owner !== requestVersion) return getState()
      applyPage(normalizePage(response), 1)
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
      applyPage(normalizePage(response), page)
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

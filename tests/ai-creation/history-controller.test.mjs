import assert from 'node:assert/strict'
import test from 'node:test'
import { createAiCreationHistoryController } from '../../src/views/frontend/pages/ai-creation/aiCreationHistoryController.mjs'

const deferred = () => {
  let resolve
  let reject
  const promise = new Promise((nextResolve, nextReject) => {
    resolve = nextResolve
    reject = nextReject
  })
  return { promise, resolve, reject }
}

test('history controller resolves initial success and empty pages and preserves cards on a first-page error', async() => {
  const responses = [
    { list: [{ id: 'first', image: 'https://cdn.example.com/first.webp' }], hasMore: true },
    new Error('offline')
  ]
  const controller = createAiCreationHistoryController({
    requestHistory: async() => {
      const response = responses.shift()
      if (response instanceof Error) throw response
      return response
    }
  })

  await controller.loadFirstPage('user-a')
  assert.deepEqual(controller.getState(), {
    pageState: 'success',
    items: [{
      clientId: 'history-id%3Afirst',
      taskId: '',
      id: 'first',
      mediaType: 'oc_image',
      resultUrl: 'https://cdn.example.com/first.webp',
      posterUrl: ''
    }],
    currentPage: 1,
    hasMore: true,
    isLoadingMore: false,
    loadMoreError: false
  })

  await controller.loadFirstPage('user-a')
  assert.equal(controller.getState().pageState, 'success')
  assert.deepEqual(controller.getState().items.map(item => item.id), ['first'])

  const emptyController = createAiCreationHistoryController({
    requestHistory: async() => ({ list: [], hasMore: false })
  })
  await emptyController.loadFirstPage('user-a')
  assert.equal(emptyController.getState().pageState, 'empty')
})

test('history controller lets Retry recover a cardless initial page-one failure', async() => {
  let attempts = 0
  const controller = createAiCreationHistoryController({
    requestHistory: async() => {
      attempts += 1
      if (attempts === 1) throw new Error('offline')
      return { list: [{ id: 'recovered', image: 'https://cdn.example.com/recovered.webp' }], hasMore: false }
    }
  })

  await controller.loadFirstPage('user-a')
  assert.deepEqual(controller.getState(), {
    pageState: 'error',
    items: [],
    currentPage: 1,
    hasMore: true,
    isLoadingMore: false,
    loadMoreError: false
  })

  await controller.loadFirstPage('user-a')
  assert.equal(attempts, 2)
  assert.equal(controller.getState().pageState, 'success')
  assert.deepEqual(controller.getState().items.map(item => item.id), ['recovered'])
})

test('history controller appends successful page two once and preserves its page on failure', async() => {
  const pageTwo = deferred()
  const calls = []
  const controller = createAiCreationHistoryController({
    requestHistory: ({ page }) => {
      calls.push(page)
      if (page === 1) return Promise.resolve({ list: [{ id: 'one', image: 'https://cdn.example.com/one.webp' }], hasMore: true })
      if (page === 2) return pageTwo.promise
      return Promise.reject(new Error('offline'))
    }
  })

  await controller.loadFirstPage('user-a')
  const firstLoadMore = controller.loadMore()
  const duplicateLoadMore = controller.loadMore()
  assert.equal(controller.getState().isLoadingMore, true)
  assert.deepEqual(calls, [1, 2])

  pageTwo.resolve({ list: [{ id: 'two', image: 'https://cdn.example.com/two.webp' }], hasMore: true })
  await Promise.all([firstLoadMore, duplicateLoadMore])
  assert.deepEqual(calls, [1, 2])
  assert.equal(controller.getState().currentPage, 2)
  assert.equal(controller.getState().items.length, 2)
  assert.equal(controller.getState().isLoadingMore, false)

  await controller.loadMore()
  assert.equal(controller.getState().currentPage, 2)
  assert.equal(controller.getState().items.length, 2)
  assert.equal(controller.getState().loadMoreError, true)
  assert.equal(controller.getState().isLoadingMore, false)
})

test('history controller cancels stale page two ownership when a new first page starts', async() => {
  const pageTwoForA = deferred()
  const pageOneForB = deferred()
  const calls = []
  const controller = createAiCreationHistoryController({
    requestHistory: ({ userId, page }) => {
      calls.push({ userId, page })
      if (userId === 'user-a' && page === 1) {
        return Promise.resolve({ list: [{ id: 'a-one', image: 'https://cdn.example.com/a-one.webp' }], hasMore: true })
      }
      if (userId === 'user-a' && page === 2) return pageTwoForA.promise
      if (userId === 'user-b' && page === 1) return pageOneForB.promise
      if (userId === 'user-b' && page === 2) {
        return Promise.resolve({ list: [{ id: 'b-two', image: 'https://cdn.example.com/b-two.webp' }], hasMore: false })
      }
      throw new Error('unexpected request')
    }
  })

  await controller.loadFirstPage('user-a')
  const stalePageTwo = controller.loadMore()
  assert.equal(controller.getState().isLoadingMore, true)

  const freshFirstPage = controller.loadFirstPage('user-b')
  assert.equal(controller.getState().isLoadingMore, false)
  pageOneForB.resolve({ list: [{ id: 'b-one', image: 'https://cdn.example.com/b-one.webp' }], hasMore: true })
  await freshFirstPage
  pageTwoForA.reject(new Error('stale'))
  await stalePageTwo

  assert.deepEqual(controller.getState().items.map(item => item.id), ['b-one'])
  assert.equal(controller.getState().currentPage, 1)
  assert.equal(controller.getState().isLoadingMore, false)

  await controller.loadMore()
  assert.deepEqual(controller.getState().items.map(item => item.id), ['b-one', 'b-two'])
  assert.deepEqual(calls, [
    { userId: 'user-a', page: 1 },
    { userId: 'user-a', page: 2 },
    { userId: 'user-b', page: 1 },
    { userId: 'user-b', page: 2 }
  ])
})

test('history controller ignores stale page-two success after a user reset and keeps new-user pagination available', async() => {
  const pageTwoForA = deferred()
  const pageOneForB = deferred()
  const controller = createAiCreationHistoryController({
    requestHistory: ({ userId, page }) => {
      if (userId === 'user-a' && page === 1) {
        return Promise.resolve({ list: [{ id: 'a-one', image: 'https://cdn.example.com/a-one.webp' }], hasMore: true })
      }
      if (userId === 'user-a' && page === 2) return pageTwoForA.promise
      if (userId === 'user-b' && page === 1) return pageOneForB.promise
      if (userId === 'user-b' && page === 2) {
        return Promise.resolve({ list: [{ id: 'b-two', image: 'https://cdn.example.com/b-two.webp' }], hasMore: false })
      }
      throw new Error('unexpected request')
    }
  })

  await controller.loadFirstPage('user-a')
  const stalePageTwo = controller.loadMore()
  const freshFirstPage = controller.loadFirstPage('user-b')
  pageOneForB.resolve({ list: [{ id: 'b-one', image: 'https://cdn.example.com/b-one.webp' }], hasMore: true })
  await freshFirstPage
  pageTwoForA.resolve({ list: [{ id: 'a-two', image: 'https://cdn.example.com/a-two.webp' }], hasMore: false })
  await stalePageTwo

  assert.deepEqual(controller.getState().items.map(item => item.id), ['b-one'])
  assert.equal(controller.getState().currentPage, 1)
  assert.equal(controller.getState().isLoadingMore, false)

  await controller.loadMore()
  assert.deepEqual(controller.getState().items.map(item => item.id), ['b-one', 'b-two'])
})

test('history controller integrates alias dedupe and stable URL-based card keys across pages', async() => {
  const responseForPage = page => page === 1
    ? {
      list: [
        { taskId: 'task-one', id: 'shared-id', image: 'https://cdn.example.com/one.webp' },
        { image: 'https://cdn.example.com/url-only-one.webp' },
        { image: 'https://cdn.example.com/url-only-two.webp' },
        { cover: 'https://cdn.example.com/unrenderable.webp' }
      ],
      hasMore: true
    }
    : {
      list: [
        { id: 'shared-id', image: 'https://cdn.example.com/one.webp' },
        { image: 'https://cdn.example.com/url-only-two.webp' }
      ],
      hasMore: false
    }
  const controller = createAiCreationHistoryController({
    requestHistory: ({ page }) => Promise.resolve(responseForPage(page))
  })

  await controller.loadFirstPage('user-a')
  await controller.loadMore()
  const state = controller.getState()
  assert.deepEqual(state.items.map(item => item.id), ['shared-id', '', ''])
  assert.equal(new Set(state.items.map(item => item.clientId)).size, 3)
  assert.deepEqual(state.items.slice(1).map(item => item.clientId), [
    'history-url%3Ahttps%3A%2F%2Fcdn.example.com%2Furl-only-one.webp',
    'history-url%3Ahttps%3A%2F%2Fcdn.example.com%2Furl-only-two.webp'
  ])
})

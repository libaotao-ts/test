import assert from 'node:assert/strict'
import test from 'node:test'
import {
  MEDIA_TYPE,
  TASK_STATUS,
  classifyPollingError,
  countActiveTasks,
  createTaskRecord,
  getCreateCenterFlowQuery,
  getConcurrencyLimit,
  mergeHistoryCards,
  normalizeHistoryCard,
  normalizeHistoryPage,
  normalizeMediaUrl,
  normalizePosterUrl,
  normalizeTaskResponse,
  resolveHistoryLoadFailure,
  resolveHistoryPage
} from '../../src/views/frontend/pages/ai-creation/aiCreationModels.mjs'

test('uses independent image and video concurrency limits', () => {
  assert.equal(getConcurrencyLimit(MEDIA_TYPE.IMAGE), 5)
  assert.equal(getConcurrencyLimit(MEDIA_TYPE.VIDEO), 3)
})

test('counts only submitting and processing tasks of the requested media type', () => {
  const tasks = [
    { mediaType: MEDIA_TYPE.IMAGE, status: TASK_STATUS.SUBMITTING },
    { mediaType: MEDIA_TYPE.IMAGE, status: TASK_STATUS.PROCESSING },
    { mediaType: MEDIA_TYPE.IMAGE, status: TASK_STATUS.FAILED },
    { mediaType: MEDIA_TYPE.VIDEO, status: TASK_STATUS.PROCESSING }
  ]
  assert.equal(countActiveTasks(tasks, MEDIA_TYPE.IMAGE), 2)
  assert.equal(countActiveTasks(tasks, MEDIA_TYPE.VIDEO), 1)
})

test('uses server poster before request reference image', () => {
  assert.equal(
    normalizePosterUrl(
      { poster: 'https://cdn.example.com/server.webp' },
      {
        image: [
          'https://cdn.example.com/first.webp',
          'https://cdn.example.com/second.webp'
        ]
      }
    ),
    'https://cdn.example.com/server.webp'
  )
  assert.equal(
    normalizePosterUrl({}, { image: ['https://cdn.example.com/first.webp'] }),
    'https://cdn.example.com/first.webp'
  )
})

test('normalizes image and video result fields without using a video poster as the video', () => {
  assert.equal(
    normalizeMediaUrl({ image: 'https://cdn.example.com/image.webp' }, MEDIA_TYPE.IMAGE),
    'https://cdn.example.com/image.webp'
  )
  assert.equal(
    normalizeMediaUrl({ url: 'https://cdn.example.com/image.webp' }, MEDIA_TYPE.IMAGE),
    'https://cdn.example.com/image.webp'
  )
  assert.equal(
    normalizeMediaUrl({
      video: 'https://cdn.example.com/movie.mp4',
      image: 'https://cdn.example.com/poster.webp'
    }, MEDIA_TYPE.VIDEO),
    'https://cdn.example.com/movie.mp4'
  )
  assert.equal(
    normalizeMediaUrl({ image: 'https://cdn.example.com/poster.webp' }, MEDIA_TYPE.VIDEO),
    ''
  )
})

test('rejects local and non-remote task result media', () => {
  for (const url of [
    'data:image/png;base64,aGVsbG8=',
    'blob:https://app.example/local-1',
    'file:///tmp/local.png',
    '/relative/result.webp',
    'result.webp'
  ]) {
    assert.equal(normalizeMediaUrl({ image: url }, MEDIA_TYPE.IMAGE), '')
  }
})

test('normalizes terminal and processing task responses', () => {
  assert.deepEqual(
    normalizeTaskResponse({
      status: 'completed',
      image: 'https://cdn.example.com/done.webp',
      progress: 100
    }, MEDIA_TYPE.IMAGE),
    {
      status: TASK_STATUS.COMPLETED,
      progress: 100,
      resultUrl: 'https://cdn.example.com/done.webp'
    }
  )
  assert.deepEqual(
    normalizeTaskResponse({ code: 202, status: 'processing', progress: 37 }, MEDIA_TYPE.IMAGE),
    { status: TASK_STATUS.PROCESSING, progress: 37, resultUrl: '' }
  )
  assert.deepEqual(
    normalizeTaskResponse({ code: 500, status: 'failed' }, MEDIA_TYPE.VIDEO),
    { status: TASK_STATUS.FAILED, progress: null, resultUrl: '' }
  )
})

test('keeps interrupted polling separate from generation failure', () => {
  assert.deepEqual(classifyPollingError({ response: { status: 404 } }, 1), {
    shouldContinue: false,
    errorKind: 'client_error'
  })
  assert.deepEqual(classifyPollingError({ response: { status: 503 } }, 2), {
    shouldContinue: true,
    errorKind: 'temporary'
  })
  assert.deepEqual(classifyPollingError({ response: { status: 503 } }, 3), {
    shouldContinue: false,
    errorKind: 'polling_interrupted'
  })
})

test('normalizes every supported history envelope', () => {
  assert.deepEqual(normalizeHistoryPage({ images: [{ id: 1 }], hasMore: false }), {
    items: [{ id: 1 }],
    hasMore: false
  })
  assert.deepEqual(normalizeHistoryPage({ list: [{ id: 2 }] }).items, [{ id: 2 }])
  assert.deepEqual(normalizeHistoryPage({ data: [{ id: 3 }] }).items, [{ id: 3 }])
  assert.deepEqual(normalizeHistoryPage([{ id: 4 }]).items, [{ id: 4 }])
})

test('normalizes server history cards into preview tasks and only classifies real videos', () => {
  assert.deepEqual(
    normalizeHistoryCard({
      task_id: 'video-1',
      type: 'OC_VIDEO',
      video: 'https://cdn.example.com/video-1.mp4',
      cover: 'https://cdn.example.com/video-1-cover.webp'
    }, 0),
    {
      clientId: 'history-task%3Avideo-1',
      taskId: 'video-1',
      id: '',
      mediaType: MEDIA_TYPE.VIDEO,
      resultUrl: 'https://cdn.example.com/video-1.mp4',
      posterUrl: 'https://cdn.example.com/video-1-cover.webp'
    }
  )
  assert.equal(
    normalizeHistoryCard({ id: 2, image: 'https://cdn.example.com/poster.webp' }, 1).mediaType,
    MEDIA_TYPE.IMAGE
  )
  assert.equal(
    normalizeHistoryCard({ id: 3, url: 'https://cdn.example.com/movie.mp4' }, 2).mediaType,
    MEDIA_TYPE.VIDEO
  )
  assert.equal(
    normalizeHistoryCard({ id: 4, type: 'video', cover: 'https://cdn.example.com/poster.webp' }, 3).resultUrl,
    ''
  )
})

test('merges history cards by taskId, then id, then normalized media URL without mutating inputs', () => {
  const existing = [
    { taskId: 'task-1', id: 'shared-id', resultUrl: 'https://cdn.example.com/one.webp' },
    { taskId: '', id: 'image-2', resultUrl: 'https://cdn.example.com/two.webp' },
    { taskId: '', id: '', resultUrl: 'https://cdn.example.com/three.webp' }
  ]
  const incoming = [
    { taskId: 'task-1', id: 'new-id', resultUrl: 'https://cdn.example.com/new.webp' },
    { taskId: '', id: 'image-2', resultUrl: 'https://cdn.example.com/replaced.webp' },
    { taskId: '', id: '', resultUrl: 'https://cdn.example.com/three.webp' },
    { taskId: 'task-2', id: 'shared-id', resultUrl: 'https://cdn.example.com/four.webp' }
  ]
  const existingBefore = structuredClone(existing)
  const incomingBefore = structuredClone(incoming)

  assert.deepEqual(mergeHistoryCards(existing, incoming), existing)
  assert.deepEqual(existing, existingBefore)
  assert.deepEqual(incoming, incomingBefore)
})

test('uses a stable identity for URL-only cards and drops records with no server identity or media', () => {
  assert.equal(
    normalizeHistoryCard({ image: 'https://cdn.example.com/result.webp' }, 0).clientId,
    'history-url%3Ahttps%3A%2F%2Fcdn.example.com%2Fresult.webp'
  )
  assert.equal(normalizeHistoryCard({ cover: 'https://cdn.example.com/poster.webp' }, 1), null)
})

test('deduplicates history records through every available identity alias without mutating inputs', () => {
  const existing = [{
    taskId: 'task-one',
    id: 'shared-id',
    resultUrl: 'https://cdn.example.com/one.webp'
  }]
  const incoming = [{
    taskId: '',
    id: 'shared-id',
    resultUrl: 'https://cdn.example.com/one.webp'
  }]
  const existingBefore = structuredClone(existing)
  const incomingBefore = structuredClone(incoming)

  assert.deepEqual(mergeHistoryCards(existing, incoming), existing)
  assert.deepEqual(existing, existingBefore)
  assert.deepEqual(incoming, incomingBefore)
})

test('resolves history pagination and keeps successful cards when requests fail', () => {
  const existing = [{ taskId: 'task-1', id: '', resultUrl: 'https://cdn.example.com/one.webp' }]
  const success = resolveHistoryPage({ items: existing, currentPage: 1 }, {
    items: [
      { taskId: 'task-1', id: '', resultUrl: 'https://cdn.example.com/one.webp' },
      { taskId: 'task-2', id: '', resultUrl: 'https://cdn.example.com/two.webp' }
    ],
    hasMore: false
  }, 2)

  assert.deepEqual(success, {
    items: [
      ...existing,
      { taskId: 'task-2', id: '', resultUrl: 'https://cdn.example.com/two.webp' }
    ],
    currentPage: 2,
    hasMore: false,
    pageState: 'success',
    loadMoreError: false
  })
  assert.deepEqual(resolveHistoryLoadFailure(success, false), {
    ...success,
    loadMoreError: true
  })
  assert.deepEqual(resolveHistoryLoadFailure(success, true), success)
  assert.deepEqual(resolveHistoryLoadFailure({ items: existing, pageState: 'loading' }, true), {
    items: existing,
    pageState: 'success',
    loadMoreError: false
  })
  assert.deepEqual(resolveHistoryLoadFailure({ items: [], pageState: 'loading' }, true), {
    items: [],
    pageState: 'error',
    loadMoreError: false
  })
})

test('creates a serializable task record', () => {
  const task = createTaskRecord({
    clientId: 'local-1',
    mediaType: MEDIA_TYPE.IMAGE,
    requestSnapshot: { description: 'portrait', styles: ['cinematic', 'warm'] },
    posterUrl: 'https://cdn.example.com/posters/local-1.webp',
    now: 100
  })
  assert.deepEqual(task, {
    clientId: 'local-1',
    taskId: '',
    mediaType: MEDIA_TYPE.IMAGE,
    status: TASK_STATUS.SUBMITTING,
    progress: null,
    requestSnapshot: { description: 'portrait', styles: ['cinematic', 'warm'] },
    resultUrl: '',
    posterUrl: 'https://cdn.example.com/posters/local-1.webp',
    errorKind: '',
    createdAt: 100,
    completedAt: null
  })
  assert.doesNotThrow(() => JSON.stringify(task))
})

test('rejects non-plain and binary values from persistent request snapshots', () => {
  class FileLike {
    constructor() {
      this.name = 'portrait.png'
    }
  }

  assert.throws(
    () => createTaskRecord({ requestSnapshot: { source: new FileLike() } }),
    /JSON-safe/
  )
  assert.throws(
    () => createTaskRecord({ requestSnapshot: { source: new Blob(['image']) } }),
    /JSON-safe/
  )
})

test('rejects preview data from persistent task records', () => {
  assert.throws(
    () => createTaskRecord({ requestSnapshot: { preview: 'data:image/png;base64,aGVsbG8=' } }),
    /local preview/
  )
  assert.throws(
    () => createTaskRecord({ requestSnapshot: { preview: 'blob:https://app.example/local-1' } }),
    /local preview/
  )
  assert.throws(
    () => createTaskRecord({ requestSnapshot: {}, posterUrl: 'blob:https://app.example/local-1' }),
    /remote HTTP\(S\) URL/
  )
  assert.throws(
    () => createTaskRecord({ requestSnapshot: {}, posterUrl: 'data:image/png;base64,aGVsbG8=' }),
    /remote HTTP\(S\) URL/
  )
  assert.throws(
    () => createTaskRecord({ requestSnapshot: { preview: 'file:///tmp/local.png' } }),
    /local preview/
  )
})

test('preserves only a validated Create Center flow query', () => {
  assert.deepEqual(getCreateCenterFlowQuery({
    source: 'create-center',
    draftToken: 'draft-1',
    unrelated: 'drop-me'
  }), {
    source: 'create-center',
    draftToken: 'draft-1'
  })
  assert.deepEqual(getCreateCenterFlowQuery({
    source: 'other',
    draftToken: 'draft-1'
  }), {})
  assert.deepEqual(getCreateCenterFlowQuery({
    source: 'create-center',
    draftToken: ['draft-1']
  }), {})
})

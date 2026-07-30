import assert from 'node:assert/strict'
import test from 'node:test'
import {
  copySessionValue,
  makeSessionKey,
  normalizeRemoteMediaUrl,
  readUserSession,
  removeUserSession,
  writeUserSession
} from '../../src/store/aiCreation/session.mjs'
import {
  createAiCreationPersistedState,
  createAiCreationUserState,
  normalizeConfigMediaType,
  normalizeTaskRecord,
  patchAiCreationTasks
} from '../../src/store/aiCreation/state.mjs'
import {
  copyDraft,
  createDraftPersistedState,
  createDraftReturnTransition,
  hydrateDraftState
} from '../../src/store/createCharacterDraft/state.mjs'

const makeStorage = () => {
  const values = new Map()
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  }
}

test('namespaces session state by scope and user', () => {
  assert.equal(makeSessionKey('tasks', 'user-a'), 'ai-creation:tasks:user-a')
  assert.equal(makeSessionKey('draft', 'user-a'), 'ai-creation:draft:user-a')
})

test('does not expose one user session to another user', () => {
  const storage = makeStorage()
  writeUserSession(storage, 'tasks', 'user-a', { tasks: [{ taskId: 'a' }] })
  assert.deepEqual(readUserSession(storage, 'tasks', 'user-a', {}), {
    tasks: [{ taskId: 'a' }]
  })
  assert.deepEqual(readUserSession(storage, 'tasks', 'user-b', {}), {})
})

test('falls back for malformed session data and supports explicit clearing', () => {
  const storage = makeStorage()
  storage.setItem(makeSessionKey('draft', 'user-a'), '{broken')
  assert.deepEqual(readUserSession(storage, 'draft', 'user-a', { draft: null }), {
    draft: null
  })
  writeUserSession(storage, 'draft', 'user-a', { draft: { name: 'A' } })
  removeUserSession(storage, 'draft', 'user-a')
  assert.deepEqual(readUserSession(storage, 'draft', 'user-a', { draft: null }), {
    draft: null
  })
})

test('rejects File-like non-serializable payloads before writing', () => {
  const storage = makeStorage()
  assert.throws(
    () => writeUserSession(storage, 'draft', 'user-a', {
      file: { arrayBuffer() { return Promise.resolve(new ArrayBuffer(0)) } }
    }),
    /serializable/
  )
})

const task = {
  clientId: 'client-1',
  taskId: 'task-1',
  mediaType: 'oc_image',
  status: 'processing',
  progress: 30,
  requestSnapshot: { prompt: 'portrait' },
  resultUrl: '',
  posterUrl: 'https://cdn.example.com/poster.webp',
  errorKind: '',
  createdAt: 100,
  completedAt: null
}

test('replaces AI Creation state for a new user and leaves configs unhydrated', () => {
  const state = createAiCreationUserState('user-b', {
    tasks: [{ ...task, clientId: 'user-b-task', component: { name: 'Preview' } }],
    selectedTaskId: 'user-b-task'
  })

  assert.deepEqual(state, {
    activeUserId: 'user-b',
    imageConfig: null,
    videoConfig: null,
    configState: { image: 'idle', video: 'idle' },
    tasks: [{ ...task, clientId: 'user-b-task' }],
    selectedTaskId: 'user-b-task'
  })
})

test('maps API media types to their image and video config buckets', () => {
  assert.equal(normalizeConfigMediaType('oc_image'), 'image')
  assert.equal(normalizeConfigMediaType('oc_video'), 'video')
  assert.equal(normalizeConfigMediaType('unknown'), '')
})

test('persists only normalized task fields and the selected task ID', () => {
  const persisted = createAiCreationPersistedState({
    tasks: [{ ...task, component: { name: 'Preview' }, timer: 12 }],
    selectedTaskId: 'client-1',
    imageConfig: { shouldNot: 'persist' },
    videoConfig: { shouldNot: 'persist' }
  })

  assert.deepEqual(persisted, {
    tasks: [task],
    selectedTaskId: 'client-1'
  })
})

test('normalizes task patches before replacing live task state', () => {
  const tasks = [normalizeTaskRecord(task)]
  const unchanged = structuredClone(tasks)

  assert.throws(
    () => patchAiCreationTasks(tasks, 'client-1', {
      requestSnapshot: {
        source: { arrayBuffer() { return Promise.resolve(new ArrayBuffer(0)) } }
      }
    }),
    /JSON-safe/
  )
  assert.deepEqual(tasks, unchanged)

  const patched = patchAiCreationTasks(tasks, 'client-1', {
    status: 'completed',
    component: { name: 'Preview' }
  })
  assert.equal(patched[0].status, 'completed')
  assert.equal('component' in patched[0], false)
})

test('keeps only HTTP(S) task poster and result URLs while preserving the task', () => {
  const invalidMedia = [
    'data:image/png;base64,aGVsbG8=',
    'blob:https://app.example/local-1',
    'file:///tmp/local.png',
    '/relative/result.webp',
    new File(['image'], 'local.png', { type: 'image/png' }),
    new Blob(['image'], { type: 'image/png' })
  ]

  for (const media of invalidMedia) {
    const normalized = normalizeTaskRecord({
      ...task,
      posterUrl: media,
      resultUrl: media
    })
    assert.equal(normalized.posterUrl, '')
    assert.equal(normalized.resultUrl, '')
  }
})

test('sanitizes draft media and falls back from local previews to remote upload URLs', () => {
  const draft = copyDraft({
    name: 'A',
    cover: 'data:image/png;base64,aGVsbG8=',
    coverUrl: 'https://cdn.example.com/cover.webp',
    avatar: new File(['avatar'], 'avatar.png', { type: 'image/png' }),
    avatarUrl: 'blob:https://app.example/avatar'
  })

  assert.deepEqual(draft, {
    name: 'A',
    cover: 'https://cdn.example.com/cover.webp',
    coverUrl: 'https://cdn.example.com/cover.webp',
    avatar: '',
    avatarUrl: ''
  })
})

test('rejects local, binary, and non-remote selected generation media', () => {
  const invalidMedia = [
    'data:image/png;base64,aGVsbG8=',
    'blob:https://app.example/local-1',
    'file:///tmp/local.png',
    '/relative/result.webp',
    new File(['image'], 'local.png', { type: 'image/png' }),
    new Blob(['image'], { type: 'image/png' })
  ]

  for (const url of invalidMedia) {
    const persisted = createDraftPersistedState({
      selectedGeneration: { url, taskId: 'task-1' }
    })
    assert.equal(persisted.selectedGeneration, null)
  }

  assert.deepEqual(createDraftPersistedState({
    selectedGeneration: {
      url: 'https://cdn.example.com/result.webp',
      taskId: 'task-1'
    }
  }).selectedGeneration, {
    url: 'https://cdn.example.com/result.webp',
    taskId: 'task-1'
  })
})

test('normalizes remote media without weakening generic session serialization', () => {
  assert.equal(
    normalizeRemoteMediaUrl('https://cdn.example.com/image.webp'),
    'https://cdn.example.com/image.webp'
  )
  for (const value of [
    'data:image/png;base64,aGVsbG8=',
    'blob:https://app.example/local-1',
    'file:///tmp/local.png',
    'relative.webp',
    new File(['image'], 'local.png', { type: 'image/png' }),
    new Blob(['image'], { type: 'image/png' })
  ]) {
    assert.equal(normalizeRemoteMediaUrl(value), '')
  }
  assert.throws(() => copySessionValue(new Blob(['binary'])), /serializable/)
})

test('draft hydration and persistence keep only approved draft fields', () => {
  const saved = {
    token: 'token-1',
    draft: {
      name: 'A',
      tags: ['warm'],
      internalFile: { arrayBuffer() { return Promise.resolve(new ArrayBuffer(0)) } }
    },
    selectedGeneration: {
      url: 'https://cdn.example.com/result.webp',
      taskId: 'task-1'
    },
    pendingReturnToken: 'token-1'
  }
  const hydrated = hydrateDraftState('user-a', saved)
  const persisted = createDraftPersistedState({
    ...hydrated,
    draft: { ...hydrated.draft, component: { name: 'Preview' } }
  })

  assert.deepEqual(hydrated.draft, { name: 'A', tags: ['warm'] })
  assert.deepEqual(persisted.draft, { name: 'A', tags: ['warm'] })
  assert.equal('component' in persisted.draft, false)
})

test('taking draft return context clears only transient return state', () => {
  const transition = createDraftReturnTransition({
    activeUserId: 'user-a',
    token: 'token-1',
    draft: { name: 'A', extra: 'discard' },
    selectedGeneration: {
      url: 'https://cdn.example.com/result.webp',
      taskId: 'task-1'
    },
    pendingReturnToken: 'token-1'
  })

  assert.deepEqual(transition.context, {
    draft: { name: 'A' },
    selectedGeneration: {
      url: 'https://cdn.example.com/result.webp',
      taskId: 'task-1'
    }
  })
  assert.deepEqual(transition.state, {
    activeUserId: 'user-a',
    token: 'token-1',
    draft: { name: 'A' },
    selectedGeneration: null,
    pendingReturnToken: ''
  })
})

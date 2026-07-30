import assert from 'node:assert/strict'
import test from 'node:test'
import { MEDIA_TYPE, TASK_STATUS } from '../../src/views/frontend/pages/ai-creation/aiCreationModels.mjs'
import { createAiGenerationTasks } from '../../src/views/frontend/pages/ai-creation/aiGenerationTaskManager.mjs'

const flush = () => new Promise(resolve => setImmediate(resolve))

const createScheduler = () => {
  let nextId = 0
  const jobs = new Map()
  return {
    schedule(callback) {
      const id = ++nextId
      jobs.set(id, callback)
      return id
    },
    cancel(id) {
      jobs.delete(id)
    },
    async runAll() {
      const callbacks = [...jobs.values()]
      jobs.clear()
      for (const callback of callbacks) callback()
      await flush()
    },
    get size() {
      return jobs.size
    }
  }
}

const createStore = tasks => ({
  tasks: [...tasks],
  patches: [],
  addTask(task) {
    this.tasks.push(task)
  },
  patchTask(clientId, patch) {
    this.patches.push({ clientId, patch })
    this.tasks = this.tasks.map(task => task.clientId === clientId ? { ...task, ...patch } : task)
  },
  selectTask(clientId) {
    this.selectedTaskId = clientId
  },
  hydrateForUser(userId) {
    this.hydratedFor = userId
    this.tasks = this.hydratedTasks[userId] || []
  },
  hydratedTasks: {}
})

const processingTask = (clientId, taskId = 'server-task') => ({
  clientId,
  taskId,
  mediaType: MEDIA_TYPE.IMAGE,
  status: TASK_STATUS.PROCESSING,
  progress: null,
  requestSnapshot: { type: MEDIA_TYPE.IMAGE },
  resultUrl: '',
  posterUrl: '',
  errorKind: '',
  createdAt: 1,
  completedAt: null
})

const deferred = () => {
  let resolve
  let reject
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

const createManager = ({ tasks = [], getStatus = async() => ({ status: 'processing' }), createTask, hidden = false } = {}) => {
  const store = createStore(tasks)
  const scheduler = createScheduler()
  const settings = { showGemsDialog: false }
  let onDialogChange = () => undefined
  let isHidden = hidden
  let updates = 0
  const manager = createAiGenerationTasks({
    aiStore: store,
    createTask: createTask || (async() => ({ taskId: 'created-task' })),
    getTaskStatus: getStatus,
    refreshUser: () => { updates += 1 },
    settings,
    generateClientId: (() => { let id = 0; return () => `client-${++id}` })(),
    schedule: callback => scheduler.schedule(callback),
    cancel: id => scheduler.cancel(id),
    isDocumentHidden: () => isHidden,
    observeGemsDialog: callback => { onDialogChange = callback }
  })
  return {
    manager,
    scheduler,
    settings,
    store,
    get updates() { return updates },
    setHidden(value) { isHidden = value },
    notifyDialog(isOpen, wasOpen) { onDialogChange(isOpen, wasOpen) }
  }
}

test('clears a missing task runtime so a later task can reuse its server taskId', async() => {
  const subject = createManager({ tasks: [processingTask('user-a-task', 'shared-task')] })

  subject.manager.resumePendingPolling()
  await flush()
  assert.equal(subject.scheduler.size, 1)

  subject.store.tasks = []
  await subject.scheduler.runAll()
  subject.store.tasks = [processingTask('user-b-task', 'shared-task')]
  subject.manager.resumePendingPolling()
  await flush()

  assert.equal(subject.scheduler.size, 1)
})

test('switches users by clearing old timers and polling only the new user pending tasks', async() => {
  let polls = 0
  const subject = createManager({
    tasks: [processingTask('user-a-task', 'shared-task')],
    getStatus: async() => {
      polls += 1
      return { status: 'processing' }
    }
  })
  subject.store.hydratedTasks.userB = [processingTask('user-b-task', 'shared-task')]

  subject.manager.resumePendingPolling()
  await flush()
  assert.equal(subject.scheduler.size, 1)
  assert.equal(polls, 1)

  subject.manager.handleUserChange('userB')
  await flush()

  assert.equal(subject.store.hydratedFor, 'userB')
  assert.equal(subject.scheduler.size, 1)
  assert.equal(polls, 2)
})

test('does not let a stale successful poll completion stop or patch the new taskId runtime', async() => {
  const oldResponse = deferred()
  let polls = 0
  const subject = createManager({
    tasks: [processingTask('user-a-task', 'shared-task')],
    getStatus: () => {
      polls += 1
      return polls === 1 ? oldResponse.promise : Promise.resolve({ status: 'processing' })
    }
  })
  subject.store.hydratedTasks.userB = [processingTask('user-b-task', 'shared-task')]

  subject.manager.resumePendingPolling()
  await flush()
  subject.manager.handleUserChange('userB')
  await flush()
  assert.equal(subject.scheduler.size, 1)

  oldResponse.resolve({ status: 'completed', image: 'https://cdn.example.com/old.webp' })
  await flush()

  assert.equal(subject.scheduler.size, 1)
  assert.equal(subject.store.tasks[0].status, TASK_STATUS.PROCESSING)
  assert.equal(subject.store.patches.some(entry => entry.clientId === 'user-a-task'), false)
})

test('does not let a stale poll failure stop or patch the new taskId runtime', async() => {
  const oldResponse = deferred()
  let polls = 0
  const subject = createManager({
    tasks: [processingTask('user-a-task', 'shared-task')],
    getStatus: () => {
      polls += 1
      return polls === 1 ? oldResponse.promise : Promise.resolve({ status: 'processing' })
    }
  })
  subject.store.hydratedTasks.userB = [processingTask('user-b-task', 'shared-task')]

  subject.manager.resumePendingPolling()
  await flush()
  subject.manager.handleUserChange('userB')
  await flush()
  assert.equal(subject.scheduler.size, 1)

  oldResponse.reject({ response: { status: 404 } })
  await flush()

  assert.equal(subject.scheduler.size, 1)
  assert.equal(subject.store.tasks[0].status, TASK_STATUS.PROCESSING)
  assert.equal(subject.store.patches.some(entry => entry.clientId === 'user-a-task'), false)
})

test('keeps one poller per server taskId and clears terminal polling timers', async() => {
  let calls = 0
  const subject = createManager({
    tasks: [processingTask('one', 'same-task'), processingTask('two', 'same-task')],
    getStatus: async() => {
      calls += 1
      return { status: 'completed', image: 'https://cdn.example.com/done.webp' }
    }
  })

  subject.manager.resumePendingPolling()
  await flush()

  assert.equal(calls, 1)
  assert.equal(subject.scheduler.size, 0)
})

test('pauses hidden polling and resumes visible pending tasks', async() => {
  const subject = createManager({ tasks: [processingTask('task-a')] })
  subject.manager.resumePendingPolling()
  await flush()
  assert.equal(subject.scheduler.size, 1)

  subject.setHidden(true)
  subject.manager.handleVisibilityChange()
  assert.equal(subject.scheduler.size, 0)

  subject.setHidden(false)
  subject.manager.handleVisibilityChange()
  await flush()
  assert.equal(subject.scheduler.size, 1)
})

test('allows retry and resume only for their matching task states', async() => {
  let creates = 0
  const subject = createManager({
    tasks: [
      { ...processingTask('processing'), status: TASK_STATUS.PROCESSING },
      { ...processingTask('failed'), status: TASK_STATUS.FAILED },
      { ...processingTask('interrupted'), status: TASK_STATUS.POLLING_INTERRUPTED }
    ],
    createTask: async() => {
      creates += 1
      return { taskId: `retry-${creates}` }
    }
  })

  assert.equal(subject.manager.retryGeneration('processing'), null)
  subject.manager.resumePolling('processing')
  assert.equal(creates, 0)

  await subject.manager.retryGeneration('failed')
  subject.manager.resumePolling('interrupted')
  await flush()

  assert.equal(creates, 1)
  assert.equal(subject.store.tasks.find(task => task.clientId === 'interrupted').status, TASK_STATUS.PROCESSING)
})

test('opens gems on a 403 and refreshes once more only after that dialog closes', async() => {
  let createAttempts = 0
  const subject = createManager({
    createTask: async() => {
      createAttempts += 1
      throw { response: { status: 403 } }
    }
  })

  await subject.manager.startGeneration({ type: MEDIA_TYPE.IMAGE })
  assert.equal(subject.settings.showGemsDialog, true)
  assert.equal(subject.updates, 1)

  subject.settings.showGemsDialog = false
  subject.notifyDialog(false, true)
  assert.equal(subject.updates, 2)
  assert.equal(createAttempts, 1)
})

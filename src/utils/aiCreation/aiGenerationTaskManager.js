import {
  TASK_STATUS,
  classifyPollingError,
  countActiveTasks,
  createTaskRecord,
  getConcurrencyLimit,
  normalizePosterUrl,
  normalizeTaskResponse
} from './aiCreationModels'

const readTaskId = payload => String(payload?.taskId || '').trim()

const createClientId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export const createAiGenerationTasks = ({
  aiStore,
  createTask,
  getTaskStatus,
  refreshUser,
  settings,
  generateClientId = createClientId,
  schedule = callback => setTimeout(callback, 3000),
  cancel = timeoutId => clearTimeout(timeoutId),
  isDocumentHidden = () => document.hidden,
  observeGemsDialog = () => undefined
}) => {
  const pollers = new Map()
  let openedGemDialogForGeneration = false

  const stopPolling = taskId => {
    const runtime = pollers.get(taskId)
    if (!runtime) return
    runtime.stopped = true
    if (runtime.timeoutId !== null) cancel(runtime.timeoutId)
    pollers.delete(taskId)
  }

  const stopPollingForClient = clientId => {
    for (const [taskId, runtime] of pollers) {
      if (runtime.clientId === clientId) stopPolling(taskId)
    }
  }

  const scheduleNextPoll = (taskId, clientId) => {
    const runtime = pollers.get(taskId)
    if (!runtime || runtime.stopped) return
    runtime.timeoutId = schedule(() => {
      runtime.timeoutId = null
      void pollOnce(clientId)
    })
  }

  const pollOnce = async clientId => {
    const task = aiStore.tasks.find(item => item.clientId === clientId)
    if (!task) {
      stopPollingForClient(clientId)
      return
    }
    const runtime = pollers.get(task.taskId)
    if (!runtime || runtime.stopped || isDocumentHidden()) return

    try {
      const payload = await getTaskStatus(task.taskId)
      // 轮询可能在停止后才返回，必须确认仍是当前运行实例再更新 Store。
      if (runtime.stopped || pollers.get(task.taskId) !== runtime) return
      runtime.consecutiveErrors = 0
      const normalized = normalizeTaskResponse(payload, task.mediaType)
      aiStore.patchTask(clientId, {
        ...normalized,
        posterUrl: normalizePosterUrl(payload, task.requestSnapshot),
        completedAt: normalized.status === TASK_STATUS.COMPLETED ? Date.now() : null
      })
      if ([TASK_STATUS.COMPLETED, TASK_STATUS.FAILED].includes(normalized.status)) {
        stopPolling(task.taskId)
        return
      }
    } catch (error) {
      if (runtime.stopped || pollers.get(task.taskId) !== runtime) return
      runtime.consecutiveErrors += 1
      const decision = classifyPollingError(error, runtime.consecutiveErrors)
      if (!decision.shouldContinue) {
        aiStore.patchTask(clientId, {
          status: TASK_STATUS.POLLING_INTERRUPTED,
          errorKind: decision.errorKind
        })
        stopPolling(task.taskId)
        return
      }
    }
    scheduleNextPoll(task.taskId, clientId)
  }

  const startPolling = task => {
    if (!task?.taskId || pollers.has(task.taskId) || isDocumentHidden()) return
    pollers.set(task.taskId, {
      clientId: task.clientId,
      stopped: false,
      timeoutId: null,
      consecutiveErrors: 0
    })
    void pollOnce(task.clientId)
  }

  // 新建和失败重试共用提交链路，确保状态更新、额度刷新和轮询启动保持一致。
  const submitGeneration = async(clientId, request) => {
    try {
      const payload = await createTask(request)
      const taskId = readTaskId(payload)
      if (!taskId) {
        aiStore.patchTask(clientId, { status: TASK_STATUS.FAILED, errorKind: 'submit_error' })
        return clientId
      }
      aiStore.patchTask(clientId, {
        taskId,
        status: TASK_STATUS.PROCESSING,
        posterUrl: normalizePosterUrl(payload, request),
        errorKind: ''
      })
      void refreshUser()
      startPolling(aiStore.tasks.find(task => task.clientId === clientId))
    } catch (error) {
      aiStore.patchTask(clientId, { status: TASK_STATUS.FAILED, errorKind: 'submit_error' })
      if (error?.response?.status === 403) {
        openedGemDialogForGeneration = true
        void refreshUser()
        settings.showGemsDialog = true
      }
    }
    return clientId
  }

  const startGeneration = async request => {
    const mediaType = request?.type
    if (!mediaType) throw new TypeError('AI generation request must include type')
    if (countActiveTasks(aiStore.tasks, mediaType) >= getConcurrencyLimit(mediaType)) {
      throw new Error('AI generation concurrency limit reached')
    }

    const clientId = generateClientId()
    aiStore.addTask(createTaskRecord({
      clientId,
      mediaType,
      requestSnapshot: request,
      posterUrl: ''
    }))
    return submitGeneration(clientId, request)
  }

  const retryGeneration = clientId => {
    const task = aiStore.tasks.find(item => item.clientId === clientId)
    if (!task || task.status !== TASK_STATUS.FAILED) return null
    const request = { ...task.requestSnapshot, type: task.requestSnapshot.type || task.mediaType }
    if (countActiveTasks(aiStore.tasks, task.mediaType) >= getConcurrencyLimit(task.mediaType)) {
      throw new Error('AI generation concurrency limit reached')
    }

    // 重试复用原卡片，避免新任务成功后旧失败卡仍残留在结果区。
    stopPollingForClient(clientId)
    aiStore.patchTask(clientId, {
      taskId: '',
      status: TASK_STATUS.SUBMITTING,
      progress: null,
      requestSnapshot: request,
      resultUrl: '',
      posterUrl: '',
      errorKind: '',
      completedAt: null
    })
    return submitGeneration(clientId, request)
  }

  const resumePolling = clientId => {
    const task = aiStore.tasks.find(item => item.clientId === clientId)
    if (!task || task.status !== TASK_STATUS.POLLING_INTERRUPTED) return
    aiStore.patchTask(clientId, { status: TASK_STATUS.PROCESSING, errorKind: '' })
    startPolling(aiStore.tasks.find(item => item.clientId === clientId))
  }

  const pauseAllPolling = () => Array.from(pollers.keys()).forEach(stopPolling)

  // 页面重新可见或用户态恢复后，只续查已有服务端 taskId 的处理中任务。
  const resumePendingPolling = () => {
    aiStore.tasks
      .filter(task => task.status === TASK_STATUS.PROCESSING && task.taskId)
      .forEach(startPolling)
  }

  const handleVisibilityChange = () => {
    if (isDocumentHidden()) pauseAllPolling()
    else resumePendingPolling()
  }

  const handleUserChange = userId => {
    // 先清理上一用户的定时器，避免旧任务结果写入当前用户会话。
    pauseAllPolling()
    aiStore.hydrateForUser(userId)
    resumePendingPolling()
  }

  observeGemsDialog((isOpen, wasOpen) => {
    if (wasOpen && !isOpen && openedGemDialogForGeneration) {
      openedGemDialogForGeneration = false
      void refreshUser()
    }
  })

  return {
    startGeneration,
    retryGeneration,
    resumePolling,
    pauseAllPolling,
    resumePendingPolling,
    selectTask: clientId => aiStore.selectTask(clientId),
    handleVisibilityChange,
    handleUserChange
  }
}

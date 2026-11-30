import {
  MEDIA_TYPE,
  TASK_STATUS,
  classifyPollingError,
  countActiveTasks,
  createTaskRecord,
  getConcurrencyLimit,
  normalizePosterUrl,
  normalizeTaskResponse
} from './aiCreationModels'
import { logEvent } from '@/utils/logger'

const readTaskId = payload => String(payload?.taskId || '').trim()

const createClientId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

const resolveGenerationType = mediaType =>
  mediaType === MEDIA_TYPE.VIDEO ? 'video' : 'image'

const resolveTemplateId = request => {
  if (!request || typeof request !== 'object') return ''
  const firstPromptInputId = Array.isArray(request.promptInputIds)
    ? String(request.promptInputIds[0] || '').trim()
    : ''
  if (firstPromptInputId) return firstPromptInputId
  const templateId = String(request.id || '').trim()
  return templateId || ''
}

const logGenerationUsage = (eventName, eventParams = {}) => {
  logEvent(eventName, {
    place: 'ai_creation',
    ...eventParams
  })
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
  observeGemsDialog = () => undefined,
  openGemsPurchase = () => { settings.showGemsDialog = true }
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
    if (!runtime || runtime.stopped) return
    if (isDocumentHidden()) {
      // 计时器触发与 visibilitychange 可能竞态；移除运行记录，让恢复逻辑重新注册轮询。
      stopPolling(task.taskId)
      return
    }

    try {
      // silent：轮询失败由下面的 catch 分类兜底，不要再弹全局错误弹窗
      const payload = await getTaskStatus(task.taskId, { silent: true })
      // 轮询可能在停止后才返回，必须确认仍是当前运行实例再更新 Store。
      if (runtime.stopped || pollers.get(task.taskId) !== runtime) return
      runtime.consecutiveErrors = 0
      const normalized = normalizeTaskResponse(payload, task.mediaType)
      const resolvedPosterUrl = normalizePosterUrl(payload, task.requestSnapshot)
      aiStore.patchTask(clientId, {
        ...normalized,
        // 后端部分视频把视频地址放在 cover 上，不能当封面图用；这次算不出封面时保留原封面。
        posterUrl: resolvedPosterUrl && resolvedPosterUrl !== normalized.resultUrl
          ? resolvedPosterUrl
          : task.posterUrl,
        completedAt: normalized.status === TASK_STATUS.COMPLETED ? Date.now() : null
      })
      if ([TASK_STATUS.COMPLETED, TASK_STATUS.FAILED].includes(normalized.status)) {
        const generationType = resolveGenerationType(task.mediaType)
        const durationMs = Math.max(0, Date.now() - Number(task.createdAt || Date.now()))
        const eventName = normalized.status === TASK_STATUS.COMPLETED
          ? `generate_${generationType}_success`
          : `generate_${generationType}_failed`
        const reason = normalized.status === TASK_STATUS.FAILED
          ? `status_code_${String(payload?.code || payload?.status || 'unknown')}`
          : undefined
        logGenerationUsage(eventName, {
          userId: String(task.requestSnapshot?.userId || ''),
          taskId: task.taskId,
          templateId: resolveTemplateId(task.requestSnapshot),
          trigger: task.requestSnapshot?.retryOf ? 'retry' : 'initial',
          durationMs,
          ...(reason ? { reason } : {})
        })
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
        const generationType = resolveGenerationType(task.mediaType)
        logGenerationUsage(`generate_${generationType}_failed`, {
          userId: String(task.requestSnapshot?.userId || ''),
          taskId: task.taskId,
          templateId: resolveTemplateId(task.requestSnapshot),
          trigger: task.requestSnapshot?.retryOf ? 'retry' : 'initial',
          reason: `polling_${decision.errorKind}`
        })
        stopPolling(task.taskId)
        return
      }
    }
    scheduleNextPoll(task.taskId, clientId)
  }

  const startPolling = task => {
    if (!task?.taskId || pollers.has(task.taskId) || isDocumentHidden()) return
    // 重新进入页面时进度先从 0 开始，下一次轮询再显示真实进度
    if (Number(task.progress) > 0) aiStore.patchTask(task.clientId, { progress: 0 })
    pollers.set(task.taskId, {
      clientId: task.clientId,
      stopped: false,
      timeoutId: null,
      consecutiveErrors: 0
    })
    void pollOnce(task.clientId)
  }

  // 新建和失败重试共用提交链路，确保状态更新、额度刷新和轮询启动保持一致。
  const submitGeneration = async(clientId, request, trigger = 'initial') => {
    // 埋点统一以任务记录里的 mediaType（前端标准格式）为准；request.type 是后端参数格式
    const taskRecord = aiStore.tasks.find(item => item.clientId === clientId)
    const generationType = resolveGenerationType(taskRecord?.mediaType || request?.type)
    const userId = String(request?.userId || '')
    const templateId = resolveTemplateId(request)

    try {
      const payload = await createTask(request)
      const taskId = readTaskId(payload)
      if (!taskId) {
        aiStore.patchTask(clientId, { status: TASK_STATUS.FAILED, errorKind: 'submit_error' })
        logGenerationUsage(`generate_${generationType}_failed`, {
          userId,
          templateId,
          trigger,
          reason: 'missing_task_id'
        })
        return clientId
      }
      aiStore.patchTask(clientId, {
        taskId,
        status: TASK_STATUS.PROCESSING,
        posterUrl: normalizePosterUrl(payload, request),
        errorKind: ''
      })
      logGenerationUsage(`generate_${generationType}_task_created`, {
        userId,
        taskId,
        templateId,
        trigger
      })
      // 任务创建成功后后端可能已经扣除钻石，刷新 userinfo 让顶部余额及时同步。
      // 刷新失败不影响已经创建成功的任务，仍继续启动轮询。
      void Promise.resolve()
        .then(() => refreshUser())
        .catch(error => {
          console.warn('同步 AI 创作用户余额失败:', error)
        })
      startPolling(aiStore.tasks.find(task => task.clientId === clientId))
    } catch (error) {
      aiStore.patchTask(clientId, { status: TASK_STATUS.FAILED, errorKind: 'submit_error' })
      logGenerationUsage(`generate_${generationType}_failed`, {
        userId,
        templateId,
        trigger,
        reason: 'create_task_error'
      })
      if (error?.response?.status === 403) {
        openedGemDialogForGeneration = true
        void refreshUser()
        openGemsPurchase()
      }
    }
    return clientId
  }

  // 角色页等旧调用方的请求体里 type 是后端参数（album / video），媒体类型需要显式传入。
  // options.enforceConcurrencyLimit 默认开启，仅角色主页允许关闭以支持无上限连续生成。
  const startGeneration = async(request, mediaType = request?.type, options = {}) => {
    if (!mediaType) throw new TypeError('AI generation request must include type')
    const { enforceConcurrencyLimit = true } = options || {}
    if (
      enforceConcurrencyLimit &&
      countActiveTasks(aiStore.tasks, mediaType) >= getConcurrencyLimit(mediaType)
    ) {
      throw new Error('AI generation concurrency limit reached')
    }

    const clientId = generateClientId()
    const generationType = resolveGenerationType(mediaType)
    logGenerationUsage(`generate_${generationType}_start`, {
      userId: String(request?.userId || ''),
      templateId: resolveTemplateId(request),
      trigger: 'initial'
    })

    // 判断媒体类型请用 mediaType / task.mediaType
    aiStore.addTask(createTaskRecord({
      clientId,
      mediaType,
      requestSnapshot: request,
      posterUrl: ''
    }))
    return submitGeneration(clientId, request, 'initial')
  }

  const retryGeneration = clientId => {
    const task = aiStore.tasks.find(item => item.clientId === clientId)
    if (!task || task.status !== TASK_STATUS.FAILED) return null
    const request = {
      ...task.requestSnapshot,
      type: task.requestSnapshot.type || task.mediaType,
      retryOf: task.taskId || ''
    }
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
    const generationType = resolveGenerationType(task.mediaType)
    logGenerationUsage(`generate_${generationType}_start`, {
      userId: String(request?.userId || ''),
      templateId: resolveTemplateId(request),
      trigger: 'retry'
    })
    return submitGeneration(clientId, request, 'retry')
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

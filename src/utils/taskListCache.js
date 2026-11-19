import { getTask } from '@/utils/api'

const taskListCache = new Map()
const taskListRequests = new Map()
const SOCIAL_TASK_CATALOG_KEY = 'benefits_social_task_catalog'
const SOCIAL_TASK_COMPLETED_KEY = (userId) => `benefits_completed_social_tasks_${userId}`

const SOCIAL_PLATFORM_RULES = [
  { name: 'x', match: (task) => /(^|\b)(x|twitter)(\b|$)/i.test(`${task?.title || ''} ${task?.url || ''} ${task?.action || ''}`) },
  { name: 'tiktok', match: (task) => /tiktok/i.test(`${task?.title || ''} ${task?.url || ''} ${task?.action || ''}`) },
  { name: 'instagram', match: (task) => /instagram/i.test(`${task?.title || ''} ${task?.url || ''} ${task?.action || ''}`) },
  { name: 'youtube', match: (task) => /youtube/i.test(`${task?.title || ''} ${task?.url || ''} ${task?.action || ''}`) },
  { name: 'discord', match: (task) => /discord/i.test(`${task?.title || ''} ${task?.url || ''} ${task?.action || ''}`) }
]

export const getSocialPlatform = (task) => {
  const icon = String(task?.icon || '').toLowerCase().replace(/^social_/, '')
  if (SOCIAL_PLATFORM_RULES.some((rule) => rule.name === icon)) return icon
  return SOCIAL_PLATFORM_RULES.find((rule) => rule.match(task))?.name || ''
}

const normalizeSocialTask = (task, groupKey = '') => {
  const platform = getSocialPlatform(task)
  if (!platform) return null
  return { ...task, icon: `social_${platform}`, __taskGroupKey: groupKey }
}

const getTaskGroupKey = (group) => String(group?.key || '').trim().toLowerCase()

const getRawSocialTasks = (payload) => {
  const groups = Array.isArray(payload?.task) ? payload.task : []
  return groups
    .filter((group) => ['social', 'community'].includes(getTaskGroupKey(group)))
    .flatMap((group) => (Array.isArray(group?.tasks) ? group.tasks : [])
      .map((task) => normalizeSocialTask(task, getTaskGroupKey(group))))
    .filter(Boolean)
}

export const getTaskGroupTasks = (payload, key) => {
  const targetKey = String(key || '').trim().toLowerCase()
  const groups = Array.isArray(payload?.task) ? payload.task : []
  return groups
    .filter((group) => getTaskGroupKey(group) === targetKey)
    .flatMap((group) => Array.isArray(group?.tasks) ? group.tasks : [])
}

const getCacheKey = (userId) => String(userId || '')

const readStoredTasks = (userId) => {
  try {
    const stored = JSON.parse(localStorage.getItem(SOCIAL_TASK_CATALOG_KEY) || '{}')
    return Array.isArray(stored?.[getCacheKey(userId)]) ? stored[getCacheKey(userId)] : []
  } catch {
    return []
  }
}

const readCompletedTaskIds = (userId) => {
  try {
    const completed = JSON.parse(localStorage.getItem(SOCIAL_TASK_COMPLETED_KEY(userId)) || '[]')
    return new Set(Array.isArray(completed) ? completed : [])
  } catch {
    return new Set()
  }
}

const rememberSocialTasks = (userId, tasks) => {
  const key = getCacheKey(userId)
  if (!key || !tasks.length) return

  const merged = new Map(readStoredTasks(key).map((task) => [task.task_id, task]))
  tasks.forEach((task) => {
    if (task?.task_id) merged.set(task.task_id, normalizeSocialTask(task) || task)
  })

  try {
    const stored = JSON.parse(localStorage.getItem(SOCIAL_TASK_CATALOG_KEY) || '{}')
    stored[key] = [...merged.values()]
    localStorage.setItem(SOCIAL_TASK_CATALOG_KEY, JSON.stringify(stored))
  } catch {
    // 缓存失败不影响接口任务和页面显示。
  }
}

export const preloadTaskList = (userId, { forceRefresh = false } = {}) => {
  const key = getCacheKey(userId)
  if (!key) return Promise.resolve(null)
  if (forceRefresh) taskListCache.delete(key)
  if (taskListCache.has(key)) return Promise.resolve(taskListCache.get(key))
  if (taskListRequests.has(key)) return taskListRequests.get(key)

  const request = getTask({ userId: key })
    .then((payload) => {
      taskListCache.set(key, payload)
      rememberSocialTasks(key, getRawSocialTasks(payload))
      return payload
    })
    .catch((error) => {
      taskListRequests.delete(key)
      throw error
    })

  taskListRequests.set(key, request)
  return request
}

export const getCachedTaskList = (userId) => taskListCache.get(getCacheKey(userId))

export const isSocialTask = (task) => Boolean(getSocialPlatform(task))

export const getSocialTasks = (payload, userId = '', { includeCompleted = false } = {}) => {
  const currentTasks = getRawSocialTasks(payload)
  const knownTasks = new Map(readStoredTasks(userId).map((task) => [task.task_id, task]))
  currentTasks.forEach((task) => {
    if (task?.task_id) knownTasks.set(task.task_id, task)
  })
  const completedTaskIds = readCompletedTaskIds(userId)

  return [...knownTasks.values()].map((task) => ({
    ...task,
    icon: `social_${getSocialPlatform(task)}`,
    state: completedTaskIds.has(task.task_id) ? 2 : Number(task.state) || 0
  })).filter((task) => getSocialPlatform(task) && (includeCompleted || !completedTaskIds.has(task.task_id)))
}

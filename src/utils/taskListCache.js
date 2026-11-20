import localForage from 'localforage'
import { getTask } from '@/utils/api'

const TASK_LIST_DB_KEY = 'taskListByUser'
const SOCIAL_TASK_DB_KEY = 'socialTasksByUser'
export const SOCIAL_TASK_STATE_KEY = (userId) => `benefits_social_task_states_${userId}`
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
  const tasks = Array.isArray(payload)
    ? payload
    : (Array.isArray(payload?.task)
        ? payload.task
          .filter((group) => ['social', 'community'].includes(getTaskGroupKey(group)))
          .flatMap((group) => Array.isArray(group?.tasks) ? group.tasks : [])
        : [])
  return tasks.map((task) => normalizeSocialTask(task, 'social')).filter(Boolean)
}

export const getTaskGroupTasks = (payload, key) => {
  const targetKey = String(key || '').trim().toLowerCase()
  const groups = Array.isArray(payload?.task) ? payload.task : []
  return groups
    .filter((group) => getTaskGroupKey(group) === targetKey)
    .flatMap((group) => Array.isArray(group?.tasks) ? group.tasks : [])
}

const readPersistedTaskList = async(userId) => {
  try {
    const stored = await localForage.getItem(TASK_LIST_DB_KEY)
    return stored?.[getCacheKey(userId)] || null
  } catch {
    return null
  }
}

const persistTaskList = async(userId, payload) => {
  try {
    const stored = await localForage.getItem(TASK_LIST_DB_KEY)
    await localForage.setItem(TASK_LIST_DB_KEY, {
      ...(stored && typeof stored === 'object' ? stored : {}),
      [getCacheKey(userId)]: payload
    })
  } catch {
    // IndexedDB 不可用时继续使用内存缓存。
  }
}

const persistSocialTasks = async(userId, tasks) => {
  try {
    const stored = await localForage.getItem(SOCIAL_TASK_DB_KEY)
    const previous = Array.isArray(stored?.[getCacheKey(userId)]) ? stored[getCacheKey(userId)] : []
    const merged = new Map(previous.map((task) => [task.task_id, task]))
    tasks.forEach((task) => {
      if (task?.task_id) merged.set(task.task_id, task)
    })
    await localForage.setItem(SOCIAL_TASK_DB_KEY, {
      ...(stored && typeof stored === 'object' ? stored : {}),
      [getCacheKey(userId)]: [...merged.values()]
    })
  } catch {
    // IndexedDB 不可用时继续使用内存缓存。
  }
}

export const getPersistedSocialTasks = async(userId) => {
  try {
    const stored = await localForage.getItem(SOCIAL_TASK_DB_KEY)
    return Array.isArray(stored?.[getCacheKey(userId)]) ? stored[getCacheKey(userId)] : []
  } catch {
    return []
  }
}

export const markSocialTaskVisited = (userId, platform) => {
  const key = String(platform || '').toLowerCase()
  if (!key) return
  try {
    const storageKey = SOCIAL_TASK_STATE_KEY(userId)
    const states = JSON.parse(localStorage.getItem(storageKey) || '{}')
    states[key] = 1
    localStorage.setItem(storageKey, JSON.stringify(states))
  } catch {
    // 本地状态写入失败时不影响外链跳转。
  }
}

export const getFixedSocialTasks = async(payload, userId) => {
  const knownTasks = new Map((await getPersistedSocialTasks(userId)).map((task) => [task.task_id, task]))
  getRawSocialTasks(payload).forEach((task) => {
    if (task?.task_id) knownTasks.set(task.task_id, task)
  })
  return [...knownTasks.values()]
    .map((task) => ({ ...task, icon: `social_${getSocialPlatform(task)}` }))
    .filter((task) => getSocialPlatform(task) && task.url)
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

export const preloadTaskList = async(userId, { forceRefresh = false } = {}) => {
  const key = getCacheKey(userId)
  if (!key) return null
  if (!forceRefresh && !taskListCache.has(key)) {
    const persisted = await readPersistedTaskList(key)
    if (persisted) taskListCache.set(key, persisted)
  }
  if (forceRefresh) {
    taskListCache.delete(key)
    taskListRequests.delete(key)
  }
  if (taskListCache.has(key)) return taskListCache.get(key)
  if (taskListRequests.has(key)) return taskListRequests.get(key)

  const request = getTask({ userId: key })
    .then((payload) => {
      taskListCache.set(key, payload)
      rememberSocialTasks(key, getRawSocialTasks(payload))
      persistTaskList(key, payload)
      persistSocialTasks(key, getRawSocialTasks(payload))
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

export const getSocialTasks = (payload) => {
  return getRawSocialTasks(payload).map((task) => ({
    ...task,
    icon: `social_${getSocialPlatform(task)}`,
    state: Number(task.state) || 0
  })).filter((task) => getSocialPlatform(task))
}

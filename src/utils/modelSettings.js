import { changeModels } from '@/utils/api'
import { clearModelConfigCache } from '@/utils/modelConfigCache'

/**
 * 会话的模型 / 记忆上限设置。
 *
 * 聊天页和剧场页共用同一份逻辑：默认值、全局「套用到所有角色」的保存与回滚
 * 必须完全一致，否则同一个会话在两个入口会读到不同的模型/记忆。
 */

// 后端没给出滑块范围时的记忆默认值
export const DEFAULT_MEMORY_LIMIT = 4000
export const isValidMemoryLimit = (value) => Number.isFinite(Number(value)) && Number(value) > 0

// 当前会话是否跟随全局设置：全局存在、记忆有效、且该会话没有单独退出全局
export const resolveGlobalModelState = (store, conversationId = '') => {
  const modelId = store.allCharactersModelId || ''
  const memoryLimit = Number(store.allCharactersMemoryLimit || 0)
  const disabled = conversationId ? store.isConversationGlobalModelDisabled(conversationId) : false
  return {
    modelId,
    memoryLimit,
    disabled,
    applies: Boolean(modelId) && memoryLimit > 0 && !disabled
  }
}

// 已经同步过全局值的会话签名，避免每条消息都重复打 changeModels
const globalModelSyncByConversation = new Map()
const globalModelSyncInflight = new Map()

export const registerConversationModelSnapshot = (store, conversationId, modelId, memoryLimit) => {
  if (!conversationId) return
  if (modelId) store.setConversationModel(String(modelId), conversationId, false)
  if (isValidMemoryLimit(memoryLimit)) {
    store.setConversationMemoryLimit(Number(memoryLimit), conversationId, false)
  }
}

export const resetGlobalModelSync = (conversationId = '') => {
  if (conversationId) {
    globalModelSyncByConversation.delete(conversationId)
    for (const key of globalModelSyncInflight.keys()) {
      if (key.startsWith(`${conversationId}:`)) globalModelSyncInflight.delete(key)
    }
  } else {
    globalModelSyncByConversation.clear()
    globalModelSyncInflight.clear()
  }
}

/**
 * 会话还在跟随全局设置时，把全局模型/记忆同步到服务端。
 * 已单独退出全局的会话直接跳过。
 */
export const syncConversationGlobalModel = async(store, conversationId = '') => {
  if (!conversationId || store.isConversationGlobalModelDisabled(conversationId)) return
  const globalModelId = store.allCharactersModelId
  const globalMemoryLimit = store.allCharactersMemoryLimit
  if (!globalModelId || !isValidMemoryLimit(globalMemoryLimit)) return

  const signature = `${globalModelId}:${globalMemoryLimit}`
  if (globalModelSyncByConversation.get(conversationId) === signature) return
  const inflightKey = `${conversationId}:${signature}`
  if (globalModelSyncInflight.has(inflightKey)) return globalModelSyncInflight.get(inflightKey)

  const request = (async() => {
    const result = await changeModels({
      conversationId,
      memoryLimit: globalMemoryLimit,
      modelId: globalModelId,
      applyToAll: false
    }, { silent: true })
    if (result?.success !== true) throw new Error(result?.message || '模型设置同步失败')
    globalModelSyncByConversation.set(conversationId, signature)
  })()
  globalModelSyncInflight.set(inflightKey, request)
  const clearInflight = () => {
    if (globalModelSyncInflight.get(inflightKey) === request) globalModelSyncInflight.delete(inflightKey)
  }
  request.then(clearInflight, clearInflight)
  return request
}

const restoreConversationModel = async(item) => {
  const params = {
    conversationId: item.conversationId,
    memoryLimit: item.memoryLimit,
    modelId: item.modelId,
    applyToAll: false
  }
  let lastResult = null
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      lastResult = await changeModels(params, { silent: true })
      if (lastResult?.success === true) return lastResult
    } catch {
      lastResult = null
    }
  }
  return lastResult
}

// 恢复已有会话时限制并发，避免会话多时瞬间打满后端
export const restoreConversationModelsWithLimit = async(items, concurrency = 3) => {
  const results = new Array(items.length)
  let nextIndex = 0
  const workerCount = Math.min(Math.max(Number(concurrency) || 1, 1), items.length)

  const worker = async() => {
    while (nextIndex < items.length) {
      const index = nextIndex
      nextIndex += 1
      results[index] = await restoreConversationModel(items[index])
    }
  }

  await Promise.all(Array.from({ length: workerCount }, worker))
  return results
}

/**
 * 保存一个会话的模型/记忆。
 *
 * useGlobal=true 等同于聊天页的「套用到所有角色」：只把当前会话同步到服务端，
 * 全局模型/记忆保存在本地；其他会话等真正进入并发送/推进时，再由
 * syncConversationGlobalModel 懒同步，避免保存时按会话数量批量调用 changeModels。
 *
 * useGlobal=false 只保存当前会话，并把它标记为「已退出全局」——
 * 全局默认值保留，其他仍在跟随全局的会话/新会话不受影响。
 */
export const saveConversationModelSettings = async(store, {
  conversationId,
  modelId,
  memoryLimit,
  useGlobal = false
}) => {
  const normalizedModelId = String(modelId || '').trim()
  const normalizedMemoryLimit = Number(memoryLimit)
  if (!conversationId || !normalizedModelId || !isValidMemoryLimit(normalizedMemoryLimit)) return false

  // 全局开关只保存本地默认值；服务端先只改当前会话。
  // 其它会话在真正进入/发送时由 syncConversationGlobalModel 懒同步。
  const result = await changeModels({
    conversationId,
    memoryLimit: normalizedMemoryLimit,
    modelId: normalizedModelId,
    applyToAll: false
  }, { silent: true })

  if (result?.success !== true) {
    throw new Error(result?.message || '模型设置保存失败')
  }

  if (useGlobal) {
    // 不再恢复其他会话：applyToAll 成功后，其他会话都先按本地全局状态运行，
    // 真正发送/推进时由 syncConversationGlobalModel 单独懒同步。
    store.applyModelToAll(normalizedModelId, normalizedMemoryLimit)
    store.clearAllConversationGlobalDisabled()
    store.setConversationModel(normalizedModelId, conversationId)
    store.setConversationMemoryLimit(normalizedMemoryLimit, conversationId)
    store.clearConversationGlobalModelDisabled(conversationId)

    clearModelConfigCache()
    resetGlobalModelSync()
    return true
  }

  store.setConversationGlobalModelDisabled(conversationId, true)
  store.setConversationModel(normalizedModelId, conversationId)
  store.setConversationMemoryLimit(normalizedMemoryLimit, conversationId)
  clearModelConfigCache(conversationId)
  resetGlobalModelSync(conversationId)
  return true
}

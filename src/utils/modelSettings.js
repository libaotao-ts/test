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
 * useGlobal=true 等同于聊天页的「套用到所有角色」：服务端 applyToAll 会临时覆盖
 * 所有会话，所以先在本地记下每个会话原本的模型/记忆，保存成功后逐个恢复，
 * 全部恢复成功才提交本地 store 的全局状态；任何一步失败都抛错、不动本地状态。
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

  const previousGlobalModelId = store.allCharactersModelId
  const previousGlobalMemoryLimit = store.allCharactersMemoryLimit

  // 先记下其他会话原本的模型/记忆：全局接口会暂时覆盖它们，随后需要恢复
  const conversationIds = new Set([
    ...store.chatArr.map((item) => item?.init?.conversation).filter(Boolean),
    ...Object.keys(store.conversationModelSnapshots || {}),
    ...Object.keys(store.conversationMemoryLimits || {})
  ])
  const existingConversationSettings = Array.from(conversationIds)
    .map((id) => {
      if (!id || id === conversationId) return null
      const localModelId = store.getConversationBaseModel(id)
      const localMemoryLimit = store.getConversationBaseMemoryLimit(id)
      // 优先恢复会话自身原值；只有从未建立本地快照时才回退到旧全局值
      const resolvedModelId = localModelId || previousGlobalModelId
      const resolvedMemoryLimit = isValidMemoryLimit(localMemoryLimit)
        ? localMemoryLimit
        : Number(previousGlobalMemoryLimit || 0)
      return resolvedModelId && isValidMemoryLimit(resolvedMemoryLimit)
        ? { conversationId: id, modelId: resolvedModelId, memoryLimit: resolvedMemoryLimit }
        : null
    })
    .filter(Boolean)

  const result = await changeModels({
    conversationId,
    memoryLimit: normalizedMemoryLimit,
    modelId: normalizedModelId,
    applyToAll: useGlobal
  }, { silent: true })

  if (result?.success !== true) {
    throw new Error(result?.message || '模型设置保存失败')
  }

  if (useGlobal) {
    const restoreResults = await restoreConversationModelsWithLimit(existingConversationSettings, 3)
    const failedRestores = existingConversationSettings.filter((_, index) =>
      restoreResults[index]?.success !== true
    )
    if (failedRestores.length) {
      // 恢复未全部成功时不提交任何本地变更，保留原始快照，便于用户重试
      clearModelConfigCache()
      resetGlobalModelSync()
      throw new Error(`已有会话模型设置恢复失败（${failedRestores.length} 个会话）`)
    }

    store.applyModelToAll(normalizedModelId, normalizedMemoryLimit)
    store.setConversationModel(normalizedModelId, conversationId)
    store.setConversationMemoryLimit(normalizedMemoryLimit, conversationId)
    store.clearConversationGlobalModelDisabled(conversationId)

    existingConversationSettings.forEach((item) => {
      store.setConversationModel(item.modelId, item.conversationId, false)
      store.setConversationMemoryLimit(item.memoryLimit, item.conversationId, false)
      store.setConversationGlobalModelDisabled(item.conversationId, true)
    })

    store.freezeExistingGlobalConversations(
      conversationId,
      previousGlobalModelId || normalizedModelId,
      previousGlobalMemoryLimit || normalizedMemoryLimit,
      existingConversationSettings.map(item => item.conversationId)
    )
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

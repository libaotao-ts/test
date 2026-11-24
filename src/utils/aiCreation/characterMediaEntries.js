import { MEDIA_TYPE, isReferenceImagePoster } from '@/utils/aiCreation/aiCreationModels'

/**
 * 角色本地媒体记录：角色主页（role-info.vue）、聊天页（chat-content.vue）和
 * 「角色主页 → 自定义 → AI 创作」这条链路共用同一份 localStorage：
 *
 *   char-media:<userId>:<characterId> → [{ taskId, mediaType, resultUrl, posterUrl, prompt }]
 *
 * key 与字段必须和 role-info.vue 的 mediaStorageKey / chat-content.vue 的
 * appendRoleMediaEntry 保持一致，否则三处各写各的，同一批生成结果会散在多个 key 下。
 */
export const characterMediaStorageKey = (userId, characterId) =>
  `char-media:${userId || 'guest'}:${characterId || ''}`

export const readCharacterMediaEntries = (userId, characterId, options = {}) => {
  try {
    const raw = JSON.parse(localStorage.getItem(characterMediaStorageKey(userId, characterId)) || '[]')
    const entries = Array.isArray(raw) ? raw : []
    const { source, storySessionId, conversationId } = options
    const sources = Array.isArray(source) ? source : (source ? [source] : [])
    return entries.filter((entry) => {
      const entrySource = entry?.source || 'legacy'
      if (sources.length && !sources.includes(entrySource)
        && !(entrySource === 'legacy' && sources.includes('chat'))) return false
      if (storySessionId && String(entry?.storySessionId || '') !== String(storySessionId)) return false
      // 仅兼容升级前的 legacy 聊天媒体；新记录缺少会话 ID 时仍应隔离，避免跨会话串图。
      if (conversationId && entrySource !== 'legacy'
        && String(entry?.conversationId || '') !== String(conversationId)) return false
      return true
    })
  } catch {
    return []
  }
}

// 参考图可能是单个地址，也可能是 AI 创作页传进来的地址数组，这里统一取第一个有效地址。
const firstMediaReference = value => {
  if (Array.isArray(value)) {
    return value.find(item => typeof item === 'string' && item.trim()) || ''
  }
  return typeof value === 'string' ? value : ''
}

/**
 * 生成任务 → 角色媒体记录。
 *
 * 视频封面只认后端真实返回的海报：poster 等于发起任务时带的参考图时，
 * 说明它只是 normalizePosterUrl 的 request.image 兜底值（角色封面 / 上传的参考图），
 * 不是这条视频的封面，留空交给卡片显示首帧，否则整列视频卡片会是同一张角色封面。
 * 「等于参考图」由 isReferenceImagePoster 统一判断：签名 URL 续期后同源同路径也要算同一张，
 * 否则「让他动起来」这种带签名参考图的影片会保住角色大图当封面。
 */
export const buildCharacterMediaEntry = (task = {}) => {
  const taskId = String(task.taskId || '')
  const mediaType = task.mediaType
  const resultUrl = String(task.resultUrl || '')
  if (!taskId || !resultUrl || !mediaType) return null

  // normalizePosterUrl 会用 request.image / request.cover 兜底，两者都是这次生成带的参考图。
  const references = [
    firstMediaReference(task.requestSnapshot?.image),
    firstMediaReference(task.requestSnapshot?.cover)
  ].filter(Boolean)
  const posterUrl = String(task.posterUrl || '')
  return {
    taskId,
    mediaType,
    resultUrl,
    posterUrl: mediaType === MEDIA_TYPE.VIDEO
      ? (posterUrl && !isReferenceImagePoster(posterUrl, task.requestSnapshot) ? posterUrl : '')
      : (posterUrl || references[0] || ''),
    prompt: String(task.requestSnapshot?.prompt || task.requestSnapshot?.description || ''),
    source: task.source || task.requestSnapshot?.source || (
      task.requestSnapshot?.storySessionId
        ? 'story'
        : (task.conversationId || task.requestSnapshot?.conversation ? 'chat' : 'character')
    ),
    conversationId: String(task.conversationId || task.requestSnapshot?.conversation || ''),
    storySessionId: String(task.storySessionId || task.requestSnapshot?.storySessionId || '')
  }
}

/**
 * 把生成的图片 / 视频补写进角色本地媒体记录（按 taskId 去重、最新的排最前）。
 * 返回本次真正新增的记录（可能为空数组），调用方不需要关心去重和容量裁剪。
 */
// 「后生成的排在最前」不能依赖 store 里的任务顺序：多个任务并发完成时，
// 传进来的数组是创建顺序（旧的在前），直接写入会让旧结果排在新结果前面。
// 统一按完成时间倒序（缺失时回落到创建时间），保证一次同步进来的多条也是新的在前。
const taskSettledAt = task => Number(task?.completedAt || task?.createdAt || 0)

const sortTasksNewestFirst = tasks =>
  [...tasks].sort((left, right) => taskSettledAt(right) - taskSettledAt(left))

export const appendCharacterMediaEntries = (userId, characterId, tasks = []) => {
  if (!characterId) return []

  const entries = sortTasksNewestFirst(Array.isArray(tasks) ? tasks : [])
    .map(buildCharacterMediaEntry)
    .filter(Boolean)
  if (!entries.length) return []

  try {
    const current = readCharacterMediaEntries(userId, characterId)
    // 已存在的 taskId 不再写：轮询 / 重新进入工作区都会重复触发同步。
    const seenTaskIds = new Set(current.map(entry => String(entry?.taskId || '')))
    const added = entries.filter(entry => {
      if (seenTaskIds.has(entry.taskId)) return false
      seenTaskIds.add(entry.taskId)
      return true
    })
    if (!added.length) return []

    // 容量口径与 role-info.vue 的 persistMediaEntries 一致，只保留最近 60 条。
    const next = [...added, ...current].slice(0, 60)
    localStorage.setItem(characterMediaStorageKey(userId, characterId), JSON.stringify(next))
    return added
  } catch (error) {
    console.warn('[AI创作] 同步角色媒体失败:', error)
    return []
  }
}

/**
 * 自动生图（聊天接口直接返回 image）补录一条角色本地媒体记录。
 * 角色主页「相簿」和聊天页右侧栏读的都是这份 localStorage；
 * 聊天页 / 剧场共用，避免两边各写一套 key 和字段。
 */
export const appendCharacterMediaEntry = ({
  userId,
  characterId,
  taskId,
  resultUrl,
  posterUrl = '',
  prompt = '',
  mediaType = MEDIA_TYPE.IMAGE,
  source = 'chat',
  conversationId = '',
  storySessionId = ''
} = {}) => {
  const scopeUserId = String(userId || '').trim()
  const id = String(characterId || '').trim()
  const url = String(resultUrl || '').trim()
  if (!scopeUserId || !id || !url) return false
  const mediaTaskId = String(taskId || `auto-${id}-${Date.now()}`)

  try {
    const current = readCharacterMediaEntries(scopeUserId, id)
    if (current.some(entry => String(entry?.taskId || '') === mediaTaskId)) return false
    const entry = {
      taskId: mediaTaskId,
      mediaType,
      resultUrl: url,
      posterUrl: String(posterUrl || ''),
      prompt: String(prompt || ''),
      source,
      conversationId: String(conversationId || ''),
      storySessionId: String(storySessionId || '')
    }
    localStorage.setItem(
      characterMediaStorageKey(scopeUserId, id),
      JSON.stringify([entry, ...current].slice(0, 60))
    )
    return true
  } catch (error) {
    console.warn('[AI创作] 同步角色媒体失败:', error)
    return false
  }
}

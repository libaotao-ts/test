import { useAiCreationStore } from '@/store/aiCreation'
import { MEDIA_TYPE, TASK_STATUS } from '@/utils/aiCreation/aiCreationModels'

// 补录任务的 clientId 前缀。用它区分「补录进来的任务」和「任务管理器创建的任务」，
// 因为两者的 requestSnapshot 都可能带 character（角色主页生成带角色 uuid，
// 聊天页补录带的是当前会话的角色 uuid），只看 character 分不开。
const EXTERNAL_TASK_CLIENT_ID_PREFIX = 'external-'

/**
 * 是否为补录的本地任务（聊天页 / 创作中心）。
 * @param {object} task
 * @returns {boolean}
 */
export const isBackfilledHistoryTask = task =>
  String(task?.clientId || '').startsWith(EXTERNAL_TASK_CLIENT_ID_PREFIX)

/**
 * 是否为「角色主页」专属的生成任务：由任务管理器创建、带 character 归属，
 * 结果只写进角色页自己的媒体列表，不进用户级创作历史。
 *
 * 判断必须带上「非补录」这一条：聊天页和创作中心的补录记录也带 character，
 * 只判 character 会把它们一起过滤掉，表现为历史页看不到聊天页生成的图片和视频。
 *
 * @param {object} task
 * @returns {boolean}
 */
export const isCharacterScopedTask = task =>
  Boolean(task?.requestSnapshot?.character) && !isBackfilledHistoryTask(task)

/**
 * 把「非 AI 创作页」产生的生成结果（聊天页 / 角色主页 / 创作中心）补录进 AI 创作历史。
 *
 * AI 创作历史页的列表 = 服务端历史 + 本地 aiStore 中已完成的任务；
 * 这些入口不走 AI 创作页的任务管理器，所以需要显式补录一条本地完成任务，
 * 否则要等服务端历史同步（表现为「刷新后才出现」）。
 *
 * @param {object} options
 * @param {string} options.taskId   后端生成任务 id
 * @param {string} options.url      生成结果地址（必须是远端 http(s) 地址）
 * @param {object} options.payload  透传给接口的请求参数，用作 requestSnapshot
 * @param {string} options.mediaType 'oc_image' | 'oc_video'
 * @param {string} options.userId   当前用户 id（缺失时回落到本地 currentUserId）
 * @returns {boolean} 是否写入成功
 */
export const saveMediaToAiCreationHistory = ({
  taskId,
  url,
  payload = {},
  mediaType = MEDIA_TYPE.IMAGE,
  userId = ''
} = {}) => {
  try {
    if (!taskId || !url || !/^https?:\/\//.test(url)) {
      console.warn('[AI创作历史] 跳过写入，参数无效:', { taskId, url, mediaType })
      return false
    }

    const aiStore = useAiCreationStore()
    // 确保 store 已绑定当前用户，否则 persist 会被跳过，
    // 且历史页的 activeUserId 校验不通过，本地任务不会展示
    const resolvedUserId = userId || localStorage.getItem('currentUserId') || ''

    // 拿不到任何用户身份时不能继续：hydrateForUser('') 会把作用域归一化成 'guest'，
    // 记录被写进 guest 作用域，而历史页按真实 userId 过滤，卡片不会展示，
    // 函数却仍然返回 true —— 变成完全静默的失败。宁可明确失败并告警。
    if (!resolvedUserId) {
      console.warn('[AI创作历史] 跳过写入，无法确定用户身份:', { taskId, mediaType })
      return false
    }

    // 作用域守卫：store 已经绑定在另一个真实用户上时，hydrateForUser 会整体切换用户作用域，
    // 把这条记录写进别人的历史，还会让调用方后续按旧作用域做的摘除 / 持久化作用在错误的数据上
    //（表现为「本角色的任务摘不掉、别人的任务被误删」）。这时直接拒绝，不改任何作用域。
    // 只有 guest / 空作用域（首屏还没 hydrate）才允许切到真实用户。
    const activeUserId = String(aiStore.activeUserId || '')
    // 比较口径必须和 activeUserId 一致：调用方（chat-content / create-center）传进来的
    // user_id 可能是数字，直接 !== 会把 "123" 和 123 判成两个用户，导致本用户的写入被拒；
    // 反过来也可能放过真实的越权写入。这里同样 String() 归一化后再比。
    const resolvedUserIdKey = String(resolvedUserId || '')
    const isRealUserId = value => Boolean(value) && value !== 'guest'
    if (
      isRealUserId(activeUserId) &&
      isRealUserId(resolvedUserIdKey) &&
      activeUserId !== resolvedUserIdKey
    ) {
      console.warn('[AI创作历史] 跳过写入，用户作用域不一致:', {
        taskId,
        mediaType,
        activeUserId,
        resolvedUserId: resolvedUserIdKey
      })
      return false
    }

    aiStore.hydrateForUser(resolvedUserId)

    const now = Date.now()
    // requestSnapshot 必须是纯 JSON 安全值（不能有 undefined / 响应式代理 / Blob），
    // JSON 序列化会自动丢掉 undefined 并把响应式代理脱壳
    const requestSnapshot = JSON.parse(JSON.stringify(payload ?? {}))

    aiStore.addTask({
      clientId: `${EXTERNAL_TASK_CLIENT_ID_PREFIX}${mediaType}-${taskId}`,
      taskId,
      mediaType,
      status: TASK_STATUS.COMPLETED,
      progress: 100,
      resultUrl: url,
      // 视频没有封面图时不写 poster，由历史卡片自行取首帧
      posterUrl: mediaType === MEDIA_TYPE.VIDEO ? '' : url,
      requestSnapshot,
      createdAt: now,
      completedAt: now
    })

    console.log('[AI创作历史] 已写入本地历史:', taskId, url, mediaType, 'activeUserId=', aiStore.activeUserId)
    return true
  } catch (error) {
    console.error('[AI创作历史] 写入失败:', error)
    return false
  }
}

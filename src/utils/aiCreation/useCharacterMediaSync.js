import { useAiCreationStore } from '@/store/aiCreation'
import { TASK_STATUS } from '@/utils/aiCreation/aiCreationModels'
import { appendCharacterMediaEntries } from '@/utils/aiCreation/characterMediaEntries'
import { watch } from 'vue'

/**
 * 角色主页「自定义」→ AI image / AI video 这条链路的回写。
 *
 * 生成任务的轮询只在本进程里跑，谁在页面上谁才看得到状态变化，所以两个入口都要挂：
 * - AI 创作页（AiCreationLayout）：用户在工作区里等到结果出来
 * - 角色主页（role-info）：用户点完生成就返回角色主页，任务是在这里轮询完成的
 *
 * 归属按任务逐个判定：每个任务归给「创建它时最近一次登记的」那个角色
 * （startedAt <= task.createdAt 里 startedAt 最大的那条）。这样 A 角色生成到一半
 * 又去 B 角色点「自定义」，两个任务各自写在 A / B 的媒体列表里；同时也把工作区里
 * 早就存在的历史任务排除在外。
 * 没有登记归属（侧边栏直接进 AI 创作、聊天页进来等）时列表为空，什么都不做。
 *
 * @param {object} options
 * @param {(added: object[], target: object) => void} [options.onSynced] 新写入记录后的回调
 */
export const useCharacterMediaSync = ({ onSynced } = {}) => {
  const aiStore = useAiCreationStore()
  const syncedClientIds = new Set()

  // 任务归属：createdAt 之前最近登记的那条；登记的 startedAt 比任务创建时间晚的都不算。
  const resolveTargetForTask = task => {
    // 任务自己已经写明归属（角色主页对话框生成、聊天页补录的历史记录）时，绝不能再按时间
    // 把它算到别的角色头上。否则角色主页点过「自定义」留下的那条归属登记会一直生效，
    // 之后别的角色的完成结果只要时间更晚就会被写进这个角色主页 —— 表现为「A 角色主页
    // 出现 B 角色生成的图片 / 视频」。这类任务各自有页面直接写入，不依赖这里的归属推断。
    if (String(task?.requestSnapshot?.character || '')) return null

    const targets = Array.isArray(aiStore.pendingCharacterMediaTargets)
      ? aiStore.pendingCharacterMediaTargets
      : []
    const createdAt = Number(task.createdAt || 0)
    let matched = null
    for (const target of targets) {
      const startedAt = Number(target?.startedAt || 0)
      if (!target?.characterId || startedAt > createdAt) continue
      if (!matched || startedAt > Number(matched.startedAt || 0)) matched = target
    }
    return matched
  }

  const syncCompletedTasks = () => {
    const completed = aiStore.tasks.filter(task =>
      task.status === TASK_STATUS.COMPLETED &&
      task.resultUrl &&
      !syncedClientIds.has(String(task.clientId || ''))
    )
    if (!completed.length) return

    // 先登记再写盘：写盘内部按 taskId 去重，这里避免每次任务变化都重复扫一遍。
    const groups = new Map()
    for (const task of completed) {
      syncedClientIds.add(String(task.clientId || ''))
      const target = resolveTargetForTask(task)
      if (!target) continue
      const groupKey = `${target.userId}\u0000${target.characterId}`
      const group = groups.get(groupKey)
      if (group) group.tasks.push(task)
      else groups.set(groupKey, { target, tasks: [task] })
    }

    for (const { target, tasks } of groups.values()) {
      const added = appendCharacterMediaEntries(target.userId, target.characterId, tasks)
      if (added.length) onSynced?.(added, target)
    }
  }

  // 任务状态由任务管理器改动（patchTask 会换掉数组引用），用摘要字符串兜住 push / patch 两种更新。
  watch(
    () => aiStore.tasks
      .map(task => `${task.clientId}:${task.status}:${task.resultUrl}`)
      .join('|'),
    syncCompletedTasks,
    { immediate: true }
  )

  return { syncCompletedTasks }
}

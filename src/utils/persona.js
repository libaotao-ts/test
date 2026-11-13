import { getCharacterCollection } from '@/utils/api'
import { settingStore } from '@/store/notPresist'

export const getSavedChatNickname = (userId) => {
  if (!userId || typeof localStorage === 'undefined') return ''
  try {
    if (localStorage.getItem('currentUserId') !== String(userId)) return ''
    return String(localStorage.getItem('nikeName') || '').trim()
  } catch {
    return ''
  }
}

// 检查是否有人设；没有则弹出创建人设弹窗并返回 false
// @param {string} userId
// @param {'first-open'|'chat'} source - 弹窗触发来源（chat 来源时关闭弹窗=取消跳转）
export const ensurePersona = async(userId, source = 'first-open') => {
  if (!userId) return true
  try {
    const res = await getCharacterCollection({ userId, type: 3, page: 1 })
    if (!(res?.data || []).length) {
      const setStore = settingStore()
      setStore.personaDialogSource = source
      setStore.personaDialogMode = 'persona'
      setStore.showPersonaCreate = true
      return false
    }
    return true
  } catch (error) {
    console.error('检查人设失败:', error)
    return true // 出错时不阻断导航
  }
}

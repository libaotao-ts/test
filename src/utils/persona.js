import { getCharacterCollection, queryCharacter } from '@/utils/api'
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

// 本会话内已确认过「服务端有昵称」的组合，避免每次进场都多打一次 queryCharacter。
const verifiedStoryNicknameKeys = new Set()

/**
 * 进入剧场前的昵称/人设校验。
 * 返回 false 表示已经弹出「填昵称 / 创建人设」选择弹窗，调用方必须中止本次进入
 * （此时还没建会话，也就不会白白调一次 chat）。
 *
 * @param {object} opts
 * @param {string} opts.userId
 * @param {object} opts.character 要进入剧场的角色（带 uuid/_id）
 * @param {'feed'|'setup'} opts.owner 昵称保存后由谁负责续跳
 */
export const ensurePersonaBeforeStory = async({ userId, character, owner = 'setup' } = {}) => {
  const uid = String(userId || '').trim()
  const characterId = String(character?.uuid || character?._id || '').trim()
  if (!uid || !characterId) return true

  let nickname = getSavedChatNickname(uid)
  if (!nickname) {
    const cacheKey = `${uid}:${characterId}`
    if (verifiedStoryNicknameKeys.has(cacheKey)) return true
    try {
      const res = await queryCharacter({ userId: uid, characterId: [characterId] })
      const info = Array.isArray(res) ? res[0] : null
      nickname = String(info?.user_role?.name || '').trim()
      if (nickname) {
        verifiedStoryNicknameKeys.add(cacheKey)
        return true
      }
    } catch (error) {
      // 查询失败不能当成「没昵称」去弹窗；放行，让后续流程给出自己的网络提示。
      console.error('检查剧场昵称失败:', error)
      return true
    }
  }
  if (nickname) return true

  const setStore = settingStore()
  setStore.pendingStoryCharacter = character
  setStore.pendingStoryCharacterId = characterId
  setStore.pendingStoryEntryOwner = owner
  // 剧场里设置完昵称不应该被带去普通聊天
  setStore.pendingChatCharacterId = ''
  setStore.personaDialogSource = 'first-open'
  setStore.personaDialogMode = 'choice'
  setStore.showPersonaCreate = true
  return false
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

import { ElMessage } from 'element-plus'
import i18n from '@/i18n'
import { settingStore } from '@/store/notPresist'
import { useMainStore } from '@/store/main'
import { favorite, like, unfavorite, unlike } from '@/utils/api'
import {
  clearInteractionIntentRecord,
  ensureInteractionHydrated,
  markInteractionIntentRecord,
  readInteractionIntent,
  subscribeInteractionChanges
} from '@/utils/characterInteractionRepository'

const interactionRequestLocks = new Map()

export const submitCharacterInteraction = async({ type, active, characterId }) => {
  const userId = String(useMainStore().user?.user_id || '')
  if (!userId) {
    settingStore().showLogin = true
    ElMessage.warning(i18n.global.t('store.userNotLoggedIn'))
    return { ok: false, reason: 'login_required' }
  }
  if (!characterId) return { ok: false, reason: 'missing_character' }

  const requestKey = `${userId}:${characterId}:${type}`
  if (interactionRequestLocks.has(requestKey)) return { ok: false, reason: 'in_flight' }

  const request = type === 'favorite'
    ? (active ? favorite : unfavorite)
    : (active ? like : unlike)
  interactionRequestLocks.set(requestKey, true)

  try {
    const res = await request({ userId, characterId })
    if (res && res.success === false) {
      ElMessage.error(res.message || i18n.global.t('common.unexpectedErrorTryLater'))
      return { ok: false, reason: res.message || 'request_failed' }
    }
    return { ok: true, userId }
  } catch (error) {
    console.error('[characterInteraction] 点赞/收藏请求失败:', error)
    ElMessage.error(i18n.global.t('common.unexpectedErrorTryLater'))
    return { ok: false, reason: 'request_error', error }
  } finally {
    interactionRequestLocks.delete(requestKey)
  }
}

const INTENT_TTL_MS = 7 * 24 * 60 * 60 * 1000

const getIntentUserId = () => {
  try {
    return String(useMainStore().user?.user_id || '')
  } catch {
    return ''
  }
}

export { ensureInteractionHydrated, subscribeInteractionChanges }

export const markInteractionIntent = (characterId, type, value) =>
  markInteractionIntentRecord(getIntentUserId(), characterId, type, value)

export const clearInteractionIntent = (characterId, type, token) =>
  clearInteractionIntentRecord(getIntentUserId(), characterId, type, token)

const resolveIntentState = ({ characterId, liked = false, favorited = false, likes = 0, favorites = 0, useTtl }) => {
  const resolved = {
    liked: Boolean(liked),
    favorited: Boolean(favorited),
    likes: Number(likes) || 0,
    favorites: Number(favorites) || 0
  }
  const userId = getIntentUserId()
  const key = String(characterId || '')
  if (!userId || !key) return resolved

  const now = Date.now()
  const apply = (type, field, countField) => {
    const intent = readInteractionIntent(userId, key, type)
    if (!intent || (useTtl && now - (Number(intent.at) || 0) > INTENT_TTL_MS)) return
    if (resolved[field] === Boolean(intent.value)) return
    resolved[field] = Boolean(intent.value)
    resolved[countField] = Math.max(0, resolved[countField] + (resolved[field] ? 1 : -1))
  }
  apply('like', 'liked', 'likes')
  apply('favorite', 'favorited', 'favorites')
  return resolved
}

export const resolveInteractionState = params => resolveIntentState({ ...params, useTtl: true })
export const applyPendingInteractionIntent = params => resolveIntentState({ ...params, useTtl: false })

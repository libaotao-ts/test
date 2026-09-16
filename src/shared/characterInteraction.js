import { ElMessage } from 'element-plus'
import i18n from '@/i18n'
import { settingStore } from '@/store/notPresist'
import { useMainStore } from '@/store/main'
import {
  favoriteCharacter,
  likeCharacter,
  unfavoriteCharacter,
  unlikeCharacter
} from '@/utils/api'

/**
 * 提交角色的点赞 / 收藏切换请求。
 *
 * 约定的接口行为（与移动端一致）：
 * - 入参 { userId, characterId }
 * - 成功返回 { success: true, message: 'Liked successfully' }
 * - 返回值里没有数量，所以数量由调用方做本地 ±1（乐观更新），失败时回滚
 *
 * 调用方负责乐观更新与回滚，这里只负责登录校验、挑接口、解析返回值。
 */
export const submitCharacterInteraction = async({ type, active, characterId }) => {
  const userId = String(useMainStore().user?.user_id || '')
  if (!userId) {
    settingStore().showLogin = true
    ElMessage.warning(i18n.global.t('store.userNotLoggedIn'))
    return { ok: false, reason: 'login_required' }
  }

  if (!characterId) return { ok: false, reason: 'missing_character' }

  const request = type === 'favorite'
    ? (active ? favoriteCharacter : unfavoriteCharacter)
    : (active ? likeCharacter : unlikeCharacter)

  try {
    const res = await request({ userId, characterId })
    // 后端用 success 字段表示业务结果，失败时把后端文案透出
    if (res && res.success === false) {
      ElMessage.error(res.message || i18n.global.t('common.unexpectedErrorTryLater'))
      return { ok: false, reason: res.message || 'request_failed' }
    }
    return { ok: true, userId }
  } catch (error) {
    console.error('[characterInteraction] 点赞/收藏请求失败:', error)
    ElMessage.error(i18n.global.t('common.unexpectedErrorTryLater'))
    return { ok: false, reason: 'request_error', error }
  }
}

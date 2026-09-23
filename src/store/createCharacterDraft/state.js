import {
  copySessionValue,
  normalizeRemoteMediaUrl
} from '../aiCreation/session'

export const DRAFT_FIELDS = Object.freeze([
  'name',
  'gender',
  'age',
  'avatar',
  'cover',
  'intro',
  'personality',
  'background',
  'dialogue',
  'greeting',
  'tags',
  'isPublic',
  'coverUrl',
  'avatarUrl',
  'uuid'
])

const emptyDraftState = activeUserId => ({
  activeUserId: activeUserId === '' ? '' : String(activeUserId || 'guest'),
  token: '',
  draft: null,
  selectedGeneration: null,
  pendingReturnToken: ''
})

export const copyDraft = draft => {
  if (!draft || typeof draft !== 'object') return {}
  const copy = Object.fromEntries(
    DRAFT_FIELDS
      .filter(field => !['avatar', 'cover', 'coverUrl', 'avatarUrl'].includes(field))
      .filter(field => Object.prototype.hasOwnProperty.call(draft, field))
      .map(field => [field, copySessionValue(draft[field])])
  )
  const coverUrl = normalizeRemoteMediaUrl(draft.coverUrl)
  const avatarUrl = normalizeRemoteMediaUrl(draft.avatarUrl)
  if (Object.prototype.hasOwnProperty.call(draft, 'cover')) {
    copy.cover = normalizeRemoteMediaUrl(draft.cover) || coverUrl
  }
  if (Object.prototype.hasOwnProperty.call(draft, 'avatar')) {
    copy.avatar = normalizeRemoteMediaUrl(draft.avatar) || avatarUrl
  }
  if (Object.prototype.hasOwnProperty.call(draft, 'coverUrl')) copy.coverUrl = coverUrl
  if (Object.prototype.hasOwnProperty.call(draft, 'avatarUrl')) copy.avatarUrl = avatarUrl
  return copy
}

const copySelectedGeneration = value => {
  if (!value || typeof value !== 'object') return null
  const url = normalizeRemoteMediaUrl(value.url)
  if (!url) return null
  return {
    url,
    taskId: typeof value.taskId === 'string' ? value.taskId : ''
  }
}

export const hydrateDraftState = (userId, savedState) => {
  const saved = savedState && typeof savedState === 'object' ? savedState : {}
  const state = emptyDraftState(userId)
  try {
    state.draft = saved.draft ? copyDraft(saved.draft) : null
  } catch {
    state.draft = null
  }
  try {
    state.selectedGeneration = copySelectedGeneration(saved.selectedGeneration)
  } catch {
    state.selectedGeneration = null
  }
  state.token = typeof saved.token === 'string' ? saved.token : ''
  state.pendingReturnToken = typeof saved.pendingReturnToken === 'string'
    ? saved.pendingReturnToken
    : ''
  return state
}

export const createDraftPersistedState = state => ({
  activeUserId: String(state?.activeUserId || 'guest'),
  token: typeof state?.token === 'string' ? state.token : '',
  draft: state?.draft ? copyDraft(state.draft) : null,
  selectedGeneration: copySelectedGeneration(state?.selectedGeneration),
  pendingReturnToken: typeof state?.pendingReturnToken === 'string'
    ? state.pendingReturnToken
    : ''
})

// 返回令牌必须与当前草稿一致，避免旧创作页把结果写入后续新建的角色草稿。
export const createDraftReturnTransition = state => {
  const normalized = createDraftPersistedState(state)
  if (!normalized.pendingReturnToken ||
    normalized.pendingReturnToken !== normalized.token ||
    !normalized.draft) {
    return { state: normalized, context: null }
  }
  return {
    state: {
      ...normalized,
      selectedGeneration: null,
      pendingReturnToken: ''
    },
    context: {
      draft: copyDraft(normalized.draft),
      selectedGeneration: copySelectedGeneration(normalized.selectedGeneration)
    }
  }
}

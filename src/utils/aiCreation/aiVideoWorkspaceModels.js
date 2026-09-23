import { normalizeRemoteMediaUrl } from '@/store/aiCreation/session'

const readRoot = payload => {
  if (!payload || typeof payload !== 'object') return {}
  return payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)
    ? payload.data
    : payload
}

const readCount = value => Number.isFinite(Number(value)) ? Number(value) : 0

const normalizeTemplate = template => {
  if (!template || typeof template !== 'object') return null
  const id = String(template.id ?? template.template_id ?? '').trim()
  const prompt = String(template.prompt ?? template.description ?? template.content ?? '').trim()
  const cover = normalizeRemoteMediaUrl(template.cover ?? template.image ?? template.url ?? '')
  const videoUrl = normalizeRemoteMediaUrl(template.video ?? template.video_url ?? '')
  const genderValue = template.gender
  const gender = Number.isFinite(Number(genderValue)) ? Number(genderValue) : genderValue ?? ''
  if (!id || !prompt || !cover) return null
  const normalized = { id, prompt, cover, gender }
  if (videoUrl) normalized.videoUrl = videoUrl
  if (typeof template.multiple === 'boolean') normalized.multiple = template.multiple
  return normalized
}

const readTemplates = source => {
  const raw = source.templates ?? source.template ?? source.list ?? []
  return Array.isArray(raw) ? raw : [raw]
}

export const normalizeAiVideoConfig = payload => {
  const source = readRoot(payload)
  return {
    templates: readTemplates(source).flatMap(template => {
      const normalized = normalizeTemplate(template)
      return normalized ? [normalized] : []
    }),
    quota: {
      freeCount: readCount(source.free_count),
      remainsCount: readCount(source.remains_count),
      gemsCost: readCount(source.gems)
    }
  }
}

export const getVisibleVideoTemplates = (templates, expanded, limit = 8) => {
  const list = Array.isArray(templates) ? templates : []
  if (expanded) return [...list]
  const safeLimit = Number.isFinite(Number(limit)) ? Math.max(0, Number(limit)) : 8
  return list.slice(0, safeLimit)
}

// 后端用 multiple 区分单图和双图模板，筛选规则需与 iOS 端保持一致。
export const filterVideoTemplatesByReferenceCount = (templates, referenceCount = 0) => {
  const list = Array.isArray(templates) ? templates : []
  const parsedCount = Number(referenceCount)
  const count = Number.isFinite(parsedCount) ? Math.max(0, Math.floor(parsedCount)) : 0
  if (count === 0) return [...list]
  if (count === 1) return list.filter(template => template?.multiple !== true)
  return list.filter(template => template?.multiple === true)
}

const normalizeReferenceUrls = referenceUrls =>
  (Array.isArray(referenceUrls) ? referenceUrls : [referenceUrls])
    .map(normalizeRemoteMediaUrl)
    .filter(Boolean)
    .slice(0, 2)

export const buildAiVideoRequest = ({
  userId = '',
  prompt = '',
  referenceUrls = [],
  templateId = '',
  makeItHotter = false
} = {}) => {
  const images = normalizeReferenceUrls(referenceUrls)
  return {
    userId: String(userId || ''),
    character: '',
    type: 'oc_video',
    description: String(prompt || '').trim(),
    image: images.length === 1 ? images[0] : images,
    promptInputType: 'video_custom',
    promptInputId: String(templateId || ''),
    makeItHotter: Boolean(makeItHotter)
  }
}

export const validateAiVideoForm = ({
  referenceUrls = [],
  prompt = '',
  activeTaskCount = 0,
  uploading = false,
  submitting = false
} = {}) => {
  if (submitting) return 'submitting'
  if (uploading) return 'uploading'
  if (!normalizeReferenceUrls(referenceUrls).length) return 'referenceRequired'
  if (!String(prompt || '').trim()) return 'promptRequired'
  if (Number(activeTaskCount) >= 3) return 'processingVideoLimit'
  return ''
}

const parseSignedUrlExpiry = url => {
  const match = String(url || '').match(/[?&]exp=(\d+)/)
  return match ? Number(match[1]) * 1000 : 0
}

const isSignedUrlExpiring = url => {
  const expiry = parseSignedUrlExpiry(url)
  return expiry > 0 && expiry - Date.now() <= 5 * 60 * 1000
}

export const getVideoPosterUrl = (task = {}, referenceUrls = []) => {
  const fallbackReference = normalizeReferenceUrls(referenceUrls)[0] || ''
  const requestReference = normalizeRemoteMediaUrl(task?.requestSnapshot?.image || task?.requestSnapshot?.cover || '')
  const posterUrl = normalizeRemoteMediaUrl(task.posterUrl || '')

  if (!posterUrl) return requestReference || fallbackReference
  if (isSignedUrlExpiring(posterUrl)) return requestReference || fallbackReference
  return posterUrl
}

export const sortCompletedVideoTasks = tasks =>
  [...(Array.isArray(tasks) ? tasks : [])].sort((left, right) =>
    Number(right?.completedAt || 0) - Number(left?.completedAt || 0)
  )

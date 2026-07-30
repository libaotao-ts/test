import { normalizeRemoteMediaUrl } from '../../../../store/aiCreation/session.mjs'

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
  const genderValue = template.gender
  const gender = Number.isFinite(Number(genderValue)) ? Number(genderValue) : genderValue ?? ''
  return id && prompt && cover ? { id, prompt, cover, gender } : null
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
      gems: readCount(source.gems)
    }
  }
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

export const getVideoPosterUrl = (task = {}, referenceUrls = []) =>
  normalizeRemoteMediaUrl(task.posterUrl || '') || normalizeReferenceUrls(referenceUrls)[0] || ''

export const sortCompletedVideoTasks = tasks =>
  [...(Array.isArray(tasks) ? tasks : [])].sort((left, right) =>
    Number(right?.completedAt || 0) - Number(left?.completedAt || 0)
  )

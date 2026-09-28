import { normalizeRemoteMediaUrl } from '@/store/aiCreation/session'
import { isSignedUrlExpired } from './signedMediaUrl'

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

// 参考图入参可能是单张字符串、参考图数组，或调用方再包一层的嵌套数组
// （如 [task.requestSnapshot.image]）。这里统一拍平后只保留合法的远程 http(s) 地址，
// 否则数组会被 normalizeRemoteMediaUrl 判为非法值丢掉，兜底封面就变成空字符串。
const flattenRemoteUrls = (value, depth = 2) => {
  if (depth < 0 || value === undefined || value === null) return []
  if (Array.isArray(value)) return value.flatMap(item => flattenRemoteUrls(item, depth - 1))
  const url = normalizeRemoteMediaUrl(value)
  return url ? [url] : []
}

const normalizeReferenceUrls = referenceUrls => flattenRemoteUrls(referenceUrls).slice(0, 2)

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

/**
 * 视频封面地址。
 *
 * 优先用服务端给的封面；封面缺失或已经失效时退回本次请求的参考图，
 * 保证卡片不会渲染出空 poster（空 poster 在浏览器里就是黑底 / 无封面）。
 *
 * 注意这里用的是「已失效」而不是「临期」：临期地址在续期完成前仍然可用，
 * 提前切到参考图会让封面先闪一下参考图再跳回真封面。
 * 续期逻辑见 aiCreationMediaUrlRefresher。
 */
export const getVideoPosterUrl = (task = {}, referenceUrls = []) => {
  const fallbackReference = normalizeReferenceUrls(referenceUrls)[0] || ''
  // requestSnapshot.image 在双参考图时是数组，必须走统一的拍平逻辑。
  const requestReference = flattenRemoteUrls([
    task?.requestSnapshot?.image,
    task?.requestSnapshot?.cover
  ])[0] || ''
  const posterUrl = normalizeRemoteMediaUrl(task.posterUrl || '')

  if (!posterUrl) return requestReference || fallbackReference
  if (isSignedUrlExpired(posterUrl)) return requestReference || fallbackReference
  return posterUrl
}

export const sortCompletedVideoTasks = tasks =>
  [...(Array.isArray(tasks) ? tasks : [])].sort((left, right) =>
    Number(right?.completedAt || 0) - Number(left?.completedAt || 0)
  )

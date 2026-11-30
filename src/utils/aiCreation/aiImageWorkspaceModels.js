// 集中适配图片创作配置、模板与表单校验，页面不直接依赖后端字段差异。
const GENDER_BY_VALUE = Object.freeze({
  0: 'female',
  1: 'male',
  2: 'other',
  female: 'female',
  male: 'male',
  other: 'other',
  'non-binary': 'other'
})

const readRoot = payload => {
  if (!payload || typeof payload !== 'object') return {}
  if (
    payload.data &&
    typeof payload.data === 'object' &&
    !Array.isArray(payload.data) &&
    !payload.image_style
  ) {
    return payload.data
  }
  return payload
}

const normalizeGender = value => GENDER_BY_VALUE[String(value ?? '').toLowerCase()] || ''

const readRemoteUrl = value => {
  if (typeof value !== 'string') return ''
  const url = value.trim()
  if (!url) return ''
  try {
    const protocol = new URL(url).protocol
    return protocol === 'http:' || protocol === 'https:' ? url : ''
  } catch {
    return ''
  }
}

const normalizeStyles = styles =>
  (Array.isArray(styles) ? styles : []).flatMap(style => {
    if (!style || typeof style !== 'object') return []
    const id = String(style.id ?? '').trim()
    const name = String(style.name ?? '').trim()
    const gender = normalizeGender(style.gender)
    return id && name && gender ? [{ id, name, gender }] : []
  })

const readOptionalCount = value => {
  if (value === undefined || value === null || value === '') return null
  const count = Number(value)
  return Number.isFinite(count) ? Math.max(0, count) : null
}

const readCount = value => readOptionalCount(value) ?? 0

const normalizeResolutions = resolutions =>
  (Array.isArray(resolutions) ? resolutions : []).flatMap(resolution => {
    const source = resolution && typeof resolution === 'object'
      ? resolution
      : { value: resolution }
    const value = String(source.value ?? '').trim()
    const label = String(source.quality ?? source.label ?? value).trim()
    const gems = readOptionalCount(source.gems)
    return value && label
      ? [{ label, value, ...(gems === null ? {} : { gems }) }]
      : []
  })

const normalizeRecommendedPhotos = photos =>
  (Array.isArray(photos) ? photos : []).flatMap((photo, index) => {
    if (!photo || typeof photo !== 'object') return []
    const url = readRemoteUrl(photo.url || photo.src || photo.cover || photo.image)
    if (!url) return []
    return [{
      id: String(photo.id ?? `recommended-${index}`),
      url,
      prompt: String(photo.prompt ?? '').trim()
    }]
  })

export const normalizeQuickImageTemplates = payload => {
  const templates = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data) ? payload.data : []

  return templates.flatMap(template => {
    if (!template || typeof template !== 'object') return []
    const id = String(template.id ?? '').trim()
    const prompt = String(
      template.prompt ?? template.description ?? ''
    ).trim()
    const cover = readRemoteUrl(
      template.cover || template.src || template.image || template.url
    )
    const videoUrl = readRemoteUrl(template.video || template.video_url)
    if (!id || !cover) return []
    const parsedGender = template.gender === undefined || template.gender === null
      ? null
      : Number(template.gender)
    // 快速范本自带的钻石消耗：后端字段可能是 gems 或 gem，拿不到就不显示角标。
    const gems = readOptionalCount(template.gems ?? template.gem)
    return [{
      id,
      title: String(template.title ?? template.categorize ?? prompt ?? id).trim() || id,
      prompt,
      cover,
      gender: Number.isFinite(parsedGender) ? parsedGender : null,
      ...(gems === null ? {} : { gems }),
      ...(videoUrl ? { videoUrl } : {})
    }]
  })
}

export const getVisibleQuickImageTemplates = (templates, expanded, limit = 8) => {
  const list = Array.isArray(templates) ? templates : []
  if (expanded) return [...list]
  const safeLimit = Number.isFinite(Number(limit)) ? Math.max(0, Number(limit)) : 8
  return list.slice(0, safeLimit)
}

export const normalizeGemBalance = value => readCount(value)

export const normalizeAiImageConfig = payload => {
  const source = readRoot(payload)
  const prompts = source.gender_prompt && typeof source.gender_prompt === 'object'
    ? source.gender_prompt
    : {}
  // 配置里的 gems 是本次生成消耗，账户余额由用户信息中的 user.gems 提供。
  return {
    styles: normalizeStyles(source.image_style),
    resolutions: normalizeResolutions(source.image_resolution),
    genderPrompts: {
      female: String(prompts.female ?? prompts[0] ?? ''),
      male: String(prompts.male ?? prompts[1] ?? ''),
      other: String(prompts.other ?? prompts[2] ?? '')
    },
    recommendedPhotos: normalizeRecommendedPhotos(source.recommended_photos),
    quota: {
      freeCount: readCount(source.free_count),
      remainsCount: readCount(source.remains_count),
      gemsCost: readCount(source.gems)
    }
  }
}

export const normalizeUploadUrl = payload => {
  const source = readRoot(payload)
  return readRemoteUrl(source.url || source.image || source.cover)
}

export const normalizeAiWriterText = payload => {
  if (typeof payload === 'string') return payload.trim()
  const source = readRoot(payload)
  return typeof source.text === 'string' ? source.text.trim() : ''
}

export const resolveGoCreateState = ({
  source,
  draftToken,
  activeDraftToken,
  selectedResultUrl
} = {}) => {
  const requestedToken = String(draftToken ?? '').trim()
  const storedToken = String(activeDraftToken ?? '').trim()
  const visible = source === 'create-center' &&
    Boolean(requestedToken) &&
    requestedToken === storedToken
  return {
    visible,
    enabled: visible && Boolean(readRemoteUrl(selectedResultUrl))
  }
}

export const validateAiImageForm = ({
  prompt,
  gender,
  styleId,
  styles,
  resolution,
  activeTaskCount
} = {}) => {
  if (!String(prompt || '').trim()) return 'promptRequired'
  if (!normalizeGender(gender)) return 'genderRequired'
  const hasValidStyle = (Array.isArray(styles) ? styles : []).some(style =>
    String(style?.id ?? '') === String(styleId ?? '') &&
    normalizeGender(style?.gender) === normalizeGender(gender)
  )
  if (!hasValidStyle) return 'styleRequired'
  if (!String(resolution || '').trim()) return 'resolutionRequired'
  if (Number(activeTaskCount) >= 5) return 'processingImageLimit'
  return ''
}

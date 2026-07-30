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

const normalizeResolutions = resolutions =>
  (Array.isArray(resolutions) ? resolutions : []).flatMap(resolution => {
    const source = resolution && typeof resolution === 'object'
      ? resolution
      : { value: resolution }
    const value = String(source.value ?? '').trim()
    const label = String(source.quality ?? source.label ?? value).trim()
    return value && label ? [{ label, value }] : []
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

const readCount = value => Number.isFinite(Number(value)) ? Number(value) : 0

export const normalizeAiImageConfig = payload => {
  const source = readRoot(payload)
  const prompts = source.gender_prompt && typeof source.gender_prompt === 'object'
    ? source.gender_prompt
    : {}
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
      gems: readCount(source.gems)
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

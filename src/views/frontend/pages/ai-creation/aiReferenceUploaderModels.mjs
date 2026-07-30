import { normalizeUploadUrl } from './aiImageWorkspaceModels.mjs'

export const MAX_REFERENCE_FILE_SIZE = 5 * 1024 * 1024

const ACCEPTED_REFERENCE_TYPES = new Set(['image/png', 'image/jpeg'])

export const validateReferenceFile = file => {
  if (!file || !ACCEPTED_REFERENCE_TYPES.has(file.type)) {
    return 'Only PNG and JPEG images are supported.'
  }
  if (!Number.isFinite(file.size) || file.size > MAX_REFERENCE_FILE_SIZE) {
    return 'Images must be 5 MB or smaller.'
  }
  return ''
}

const normalizeValues = (values, max) =>
  (Array.isArray(values) ? values : [])
    .map(value => normalizeUploadUrl({ url: value }))
    .filter(Boolean)
    .slice(0, Math.max(1, Number(max) || 1))

export const resolveSequentialSlot = (values, requestedIndex, max) => {
  const normalized = normalizeValues(values, max)
  const requested = Math.max(0, Number(requestedIndex) || 0)
  if (requested < normalized.length) return requested
  return Math.min(normalized.length, Math.max(1, Number(max) || 1) - 1)
}

export const applyUploadedReference = (values, index, url, max) => {
  const normalized = normalizeValues(values, max)
  const serverUrl = normalizeUploadUrl({ url })
  if (!serverUrl) return normalized
  const targetIndex = resolveSequentialSlot(normalized, index, max)
  if (targetIndex < normalized.length) normalized[targetIndex] = serverUrl
  else normalized.push(serverUrl)
  return normalized
}

export const removeReference = (values, index) => {
  const normalized = normalizeValues(values, Number.MAX_SAFE_INTEGER)
  normalized.splice(index, 1)
  return normalized
}

export const runReferenceUpload = async({ upload, file }) => {
  const validationError = validateReferenceFile(file)
  if (validationError) {
    return { error: validationError, retryable: false, url: '' }
  }
  try {
    const response = await upload(file)
    const url = normalizeUploadUrl(response)
    return url
      ? { error: '', retryable: false, url }
      : {
        error: 'Upload did not return a server image URL.',
        retryable: true,
        url: ''
      }
  } catch (error) {
    return {
      error: error?.message || 'Image upload failed.',
      retryable: true,
      url: ''
    }
  }
}

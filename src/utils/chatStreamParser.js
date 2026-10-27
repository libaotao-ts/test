const terminalEventNames = new Set(['done', 'complete', 'completed', 'end', 'finish', 'result'])

const getChatStreamChunkText = (payload) => {
  const candidates = [
    payload?.delta,
    payload?.token,
    payload?.text,
    payload?.content,
    payload?.reply,
    payload?.answer,
    payload?.data,
    payload?.message?.content,
    payload?.data?.message?.content,
    payload?.choices?.[0]?.delta?.content,
    payload?.choices?.[0]?.message?.content,
    payload?.data?.content
  ]
  return candidates.find(value => typeof value === 'string') || ''
}

const getChatStreamFinalText = (payload) => {
  const candidates = [
    payload?.message?.content,
    payload?.content,
    payload?.answer,
    payload?.reply,
    payload?.text,
    payload?.data?.message?.content,
    payload?.data?.content,
    payload?.choices?.[0]?.message?.content
  ]
  return candidates.find(value => typeof value === 'string') || ''
}

const getChatStreamErrorMessage = (payload) => {
  if (typeof payload === 'string') return payload.trim()
  if (!payload || typeof payload !== 'object') return ''

  const candidates = [
    payload.error,
    payload.error?.message,
    payload.message,
    payload.data?.error,
    payload.data?.error?.message,
    payload.data?.message
  ]
  return candidates.find(value => typeof value === 'string' && value.trim())?.trim() || ''
}

const parseChatStreamBlock = (block) => {
  let eventName = 'message'
  const dataLines = []
  for (const line of block.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/)) {
    if (line.startsWith('event:')) {
      eventName = line.slice(6).trim()
    } else if (line.startsWith('data:')) {
      const value = line.slice(5)
      dataLines.push(value.startsWith(' ') ? value.slice(1) : value)
    }
  }
  return { eventName, dataLines }
}

const getChatStreamBlockText = (block) => {
  const { eventName, dataLines } = parseChatStreamBlock(block)
  if (!dataLines.length || terminalEventNames.has(eventName)) return ''

  const dataText = dataLines.join('\n')
  if (dataText === '[DONE]') return ''

  let payload = dataText
  try {
    payload = JSON.parse(dataText)
  } catch {
    // 非 JSON 的 data 按文本增量处理。
  }
  if (eventName === 'error' || payload?.error) return ''
  return typeof payload === 'string' ? payload : getChatStreamChunkText(payload)
}

const getChatStreamBlockPayload = (block) => {
  const { eventName, dataLines } = parseChatStreamBlock(block)
  if (!dataLines.length) return null
  const dataText = dataLines.join('\n')
  if (dataText === '[DONE]') return null
  try {
    const payload = JSON.parse(dataText)
    return payload && typeof payload === 'object' ? payload : null
  } catch {
    return null
  }
}

export const createChatStreamProgressHandler = (onChunk) => {
  let consumedLength = 0
  let pending = ''

  const processBlock = (block) => {
    const text = getChatStreamBlockText(block)
    const payload = getChatStreamBlockPayload(block)
    // 即使当前事件没有文本增量，也要把 masked / paid 等状态传给界面。
    if (text || payload) onChunk(text, payload)
  }

  const processPending = (flush = false) => {
    const blocks = pending.split(/(?:\r\n|\r|\n){2,}/)
    pending = blocks.pop() || ''
    blocks.forEach(processBlock)

    if (flush && pending.trim()) {
      processBlock(pending)
      pending = ''
    }
  }

  const handleProgress = (event) => {
    const responseText = event?.target?.responseText ??
      event?.event?.target?.responseText ??
      event?.currentTarget?.responseText
    if (typeof responseText !== 'string' || responseText.length <= consumedLength) return

    pending += responseText.slice(consumedLength)
    consumedLength = responseText.length
    processPending()
  }

  handleProgress.flush = () => {
    processPending(true)
  }

  return handleProgress
}

export const parseChatStreamResponse = (raw) => {
  if (typeof raw !== 'string') return raw

  const text = raw.replace(/^\uFEFF/, '').trim()
  if (!text) return raw
  const isSse = /^(?:event|data|id|retry):|^:/.test(text)
  if (!isSse) {
    try {
      return JSON.parse(text)
    } catch {
      return raw
    }
  }

  let finalPayload = null
  let lastPayload = null
  let streamedText = ''

  for (const block of text.split(/(?:\r\n|\r|\n){2,}/)) {
    if (!block.trim()) continue

    const { eventName, dataLines } = parseChatStreamBlock(block)
    if (!dataLines.length) continue

    const dataText = dataLines.join('\n')
    if (dataText === '[DONE]') continue
    let payload = dataText
    try {
      payload = JSON.parse(dataText)
    } catch {
      // 非 JSON 的 data 按文本增量处理。
    }

    if (eventName === 'error' || payload?.error) {
      throw new Error(getChatStreamErrorMessage(payload) || 'Chat stream error')
    }

    if (terminalEventNames.has(eventName)) {
      if (payload && typeof payload === 'object') finalPayload = payload
      else if (typeof payload === 'string') streamedText = payload
      continue
    }

    if (typeof payload === 'string') {
      streamedText += payload
      continue
    }
    if (!payload || typeof payload !== 'object') continue

    lastPayload = {
      ...lastPayload,
      ...payload,
      ...(lastPayload?.message && payload.message
        ? { message: { ...lastPayload.message, ...payload.message } }
        : {})
    }

    streamedText += getChatStreamChunkText(payload)
  }

  if (finalPayload) {
    const finalText = getChatStreamFinalText(finalPayload)
    const content = finalText || streamedText
    if (content) {
      return {
        ...lastPayload,
        ...finalPayload,
        message: {
          ...(lastPayload?.message || {}),
          ...(finalPayload.message || {}),
          content
        }
      }
    }
    return { ...lastPayload, ...finalPayload }
  }
  const responsePayload = lastPayload
  if (responsePayload) {
    const content = streamedText || getChatStreamFinalText(responsePayload)
    if (content) {
      return {
        ...responsePayload,
        message: {
          ...(responsePayload.message || {}),
          content
        }
      }
    }
    return responsePayload
  }
  if (streamedText) {
    return {
      ...(lastPayload || {}),
      message: {
        ...(lastPayload?.message || {}),
        content: streamedText
      }
    }
  }
  return lastPayload ?? {}
}

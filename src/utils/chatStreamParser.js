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

const getChatStreamBlockText = (block) => {
  let eventName = 'message'
  const dataLines = []
  for (const line of block.split(/\r?\n/)) {
    if (line.startsWith('event:')) {
      eventName = line.slice(6).trim()
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trimStart())
    }
  }
  if (!dataLines.length) return ''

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

export const createChatStreamProgressHandler = (onChunk) => {
  let consumedLength = 0
  let pending = ''

  return (event) => {
    const responseText = event?.target?.responseText ??
      event?.event?.target?.responseText ??
      event?.currentTarget?.responseText
    if (typeof responseText !== 'string' || responseText.length <= consumedLength) return

    pending += responseText.slice(consumedLength).replace(/\r\n/g, '\n')
    consumedLength = responseText.length

    const blocks = pending.split('\n\n')
    pending = blocks.pop() || ''
    for (const block of blocks) {
      const text = getChatStreamBlockText(block)
      if (text) onChunk(text)
    }
  }
}

export const parseChatStreamResponse = (raw) => {
  if (typeof raw !== 'string') return raw

  const text = raw.trim()
  if (!text) return raw
  if (!text.startsWith('event:') && !text.startsWith('data:')) {
    try {
      return JSON.parse(text)
    } catch {
      return raw
    }
  }

  let finalPayload = null
  let lastPayload = null
  let streamedText = ''

  for (const block of text.split(/\r?\n\r?\n+/)) {
    if (!block.trim()) continue

    let eventName = 'message'
    const dataLines = []
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim()
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart())
      }
    }
    if (!dataLines.length) {
      if (['done', 'complete', 'completed', 'end', 'finish'].includes(eventName)) {
        finalPayload = lastPayload
      }
      continue
    }

    const dataText = dataLines.join('\n')
    if (dataText === '[DONE]') {
      finalPayload = lastPayload
      continue
    }
    let payload = dataText
    try {
      payload = JSON.parse(dataText)
    } catch {
      // 非 JSON 的 data 按文本增量处理。
    }

    if (eventName === 'error' || payload?.error) {
      throw new Error(
        typeof payload === 'object'
          ? payload.error || 'Chat stream error'
          : String(payload || 'Chat stream error')
      )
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

    if (['done', 'complete', 'completed', 'end', 'finish', 'result'].includes(eventName)) {
      finalPayload = payload
    } else {
      streamedText += getChatStreamChunkText(payload)
    }
  }

  if (finalPayload) {
    if (streamedText && !getChatStreamChunkText(finalPayload)) {
      return {
        ...finalPayload,
        message: {
          ...(finalPayload.message || {}),
          content: streamedText
        }
      }
    }
    return finalPayload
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

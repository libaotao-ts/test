// Quote pairs used by the chat/story text renderers.
// The marks themselves are hidden in the UI, while the wrapped text keeps
// the dialogue style instead of being treated as narration.
export const RESPONSE_QUOTE_PAIRS = {
  '"': '"',
  '“': '”',
  '「': '」',
  '『': '』'
}

export const getResponseQuotePair = (opening) => RESPONSE_QUOTE_PAIRS[opening] || ''

// Keep the source marks in stored messages. Renderers remove only the visual
// quote marks while preserving the dialogue color/style.
export const stripOuterResponseQuotes = (value) => String(value ?? '').trim()

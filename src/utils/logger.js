import { fireLogEvent } from "./firebase"
import { trackEvents } from "./api"

const MAX_EVENTS_PER_BATCH = 5
const MAX_BATCH_SIZE = 50
const UPLOAD_INTERVAL = 10000
const RETRY_INTERVAL = 10000
const ERROR_WINDOW = 60000
const MAX_UNIQUE_ERRORS_PER_WINDOW = 50
const PENDING_EVENTS_KEY = 'pendingEvents'

const loadPendingEvents = () => {
  try {
    const pendingEvents = JSON.parse(localStorage.getItem(PENDING_EVENTS_KEY) || '[]')
    return Array.isArray(pendingEvents) ? pendingEvents : []
  } catch {
    return []
  }
}

const persistPendingEvents = (events) => {
  try {
    if (events.length > 0) {
      localStorage.setItem(PENDING_EVENTS_KEY, JSON.stringify(events))
    } else {
      localStorage.removeItem(PENDING_EVENTS_KEY)
    }
  } catch {
    // Keep reporting in memory when storage is unavailable or full.
  }
}

const eventQueue = loadPendingEvents()
let flushTimer = null
let isFlushing = false
let errorWindowTimer = null
let errorBuckets = new Map()
let suppressedErrorCount = 0

const scheduleFlush = (delay = UPLOAD_INTERVAL) => {
  if (flushTimer || eventQueue.length === 0) return
  flushTimer = setTimeout(() => {
    flushTimer = null
    flushEvents()
  }, delay)
}

const enqueueEvent = (event) => {
  eventQueue.push(event)
  persistPendingEvents(eventQueue)
  if (eventQueue.length >= MAX_EVENTS_PER_BATCH) {
    flushEvents()
  } else {
    scheduleFlush()
  }
}

export const flushEvents = async() => {
  if (isFlushing || eventQueue.length === 0) return

  if (flushTimer) {
    clearTimeout(flushTimer)
    flushTimer = null
  }

  const batch = eventQueue.slice(0, MAX_BATCH_SIZE)
  isFlushing = true

  try {
    await trackEvents(batch)
    eventQueue.splice(0, batch.length)
    persistPendingEvents(eventQueue)
  } catch {
    scheduleFlush(RETRY_INTERVAL)
  } finally {
    isFlushing = false
    if (eventQueue.length > 0) {
      scheduleFlush(eventQueue.length >= MAX_EVENTS_PER_BATCH ? 0 : UPLOAD_INTERVAL)
    }
  }
}

const flushErrorSummary = () => {
  for (const { eventName, eventParams, repeatCount } of errorBuckets.values()) {
    if (repeatCount === 0) continue

    const summary = {
      ...eventParams,
      repeat_count: repeatCount,
      aggregated: true,
      window_seconds: ERROR_WINDOW / 1000
    }
    enqueueEvent({ [eventName]: summary })
    fireLogEvent(eventName, summary)
  }

  if (suppressedErrorCount > 0) {
    const summary = {
      repeat_count: suppressedErrorCount,
      aggregated: true,
      window_seconds: ERROR_WINDOW / 1000
    }
    enqueueEvent({ client_error_rate_limited: summary })
    fireLogEvent('client_error_rate_limited', summary)
  }

  errorBuckets = new Map()
  suppressedErrorCount = 0
  errorWindowTimer = null
}

const logErrorEvent = (eventName, eventParams = {}) => {
  const fingerprint = [
    eventName,
    eventParams.message || String(eventParams),
    eventParams.stack || '',
    eventParams.info || ''
  ].join('|')
  const existing = errorBuckets.get(fingerprint)

  if (existing) {
    existing.repeatCount += 1
    return
  }

  if (!errorWindowTimer) {
    errorWindowTimer = setTimeout(flushErrorSummary, ERROR_WINDOW)
  }

  if (errorBuckets.size >= MAX_UNIQUE_ERRORS_PER_WINDOW) {
    suppressedErrorCount += 1
    return
  }

  errorBuckets.set(fingerprint, { eventName, eventParams, repeatCount: 0 })
  enqueueEvent({ [eventName]: eventParams })
  fireLogEvent(eventName, eventParams)
}

export const logEvent = (eventName, eventParams) => {
  if (eventName === 'js_error' || eventName === 'unhandled_rejection') {
    logErrorEvent(eventName, eventParams)
    return
  }

  enqueueEvent({ [eventName]: eventParams })
  fireLogEvent(eventName, eventParams)
}

if (typeof document !== 'undefined') {
  if (eventQueue.length > 0) scheduleFlush(0)

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushEvents()
  })
}

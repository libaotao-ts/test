// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBDTzlBYGxQzKBhOWSTR8OCmjv6vC5bpjw",
  authDomain: "comtextphototool.firebaseapp.com",
  projectId: "comtextphototool",
  storageBucket: "comtextphototool.firebasestorage.app",
  messagingSenderId: "411966686716",
  appId: "1:411966686716:web:3e1904b155998bc3cf9e79",
  measurementId: "G-6J53EW4FZT"
}

// Firebase 埋点 SDK（app + analytics）体积较大，原先在入口被静态 import，直接进首屏包并和 LCP 抢带宽。
// 现在改成：事件先入内存队列，等页面 load 完并空闲时再动态加载 SDK 并补发；SDK 不可用时只影响埋点，不影响业务。
const MAX_QUEUED_EVENTS = 50
const ANALYTICS_LOAD_FALLBACK_MS = 6000
const MAX_ANALYTICS_LOAD_RETRIES = 3
const queuedEvents = []
let analyticsRuntime = null
let loadScheduled = false
let analyticsLoadAttempts = 0
// 达到重试上限后置为 true：之后不再调度/执行加载。
// 否则 loadAnalytics 失败时会把 loadScheduled 置回 false，下一条事件又会
// 触发一轮加载，反复拉 SDK 并重复打警告，与「停止继续重试」的意图不符。
let analyticsLoadGaveUp = false

const flushQueuedEvents = () => {
  if (!analyticsRuntime) return
  queuedEvents.splice(0).forEach(({ eventName, eventParams }) => {
    try {
      analyticsRuntime.logEvent(analyticsRuntime.analytics, eventName, eventParams)
    } catch (error) {
      console.warn('[firebase] 事件上报失败:', error)
    }
  })
}

const loadAnalytics = async() => {
  if (analyticsRuntime) return analyticsRuntime
  // 重试次数已用尽：直接视为不可用，不再尝试（也不再打警告刷屏）
  if (analyticsLoadGaveUp) return null
  try {
    const [{ initializeApp }, { getAnalytics, logEvent }] = await Promise.all([
      import(/* webpackChunkName: "firebase-analytics" */ 'firebase/app'),
      import(/* webpackChunkName: "firebase-analytics" */ 'firebase/analytics')
    ])
    analyticsRuntime = { analytics: getAnalytics(initializeApp(firebaseConfig)), logEvent }
    analyticsLoadAttempts = 0
    loadScheduled = false
    flushQueuedEvents()
  } catch (error) {
    // 例如被广告拦截插件拦掉：只丢掉埋点，不影响页面功能
    console.warn('[firebase] 初始化失败:', error)
    analyticsLoadAttempts += 1
    loadScheduled = false

    if (analyticsLoadAttempts >= MAX_ANALYTICS_LOAD_RETRIES) {
      analyticsLoadGaveUp = true
      console.warn('[firebase] Firebase analytics 重试次数达到上限，后续仅保留当前队列并停止继续重试。')
      return null
    }
  }
  return analyticsRuntime
}

const scheduleAnalyticsLoad = () => {
  if (loadScheduled || analyticsLoadGaveUp || typeof window === 'undefined') return
  loadScheduled = true

  const run = () => {
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(() => { void loadAnalytics() }, { timeout: 3000 })
    } else {
      setTimeout(() => { void loadAnalytics() }, 1200)
    }
  }

  if (document.readyState === 'complete') {
    run()
    return
  }

  let started = false
  const start = () => {
    if (started) return
    started = true
    run()
  }
  window.addEventListener('load', start, { once: true })
  // 页面迟迟不 load（首屏很慢）时也要兜底加载，避免埋点一直不发出
  setTimeout(start, ANALYTICS_LOAD_FALLBACK_MS)
}

export const fireLogEvent = (eventName, eventParams) => {
  if (analyticsRuntime) {
    try {
      analyticsRuntime.logEvent(analyticsRuntime.analytics, eventName, eventParams)
    } catch (error) {
      console.warn('[firebase] 事件上报失败:', error)
    }
    return
  }
  if (queuedEvents.length < MAX_QUEUED_EVENTS) {
    queuedEvents.push({ eventName, eventParams })
  }
  scheduleAnalyticsLoad()
}

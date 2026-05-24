const SESSION_KEYS = {
  strongShown: 'downloadPromptStrongShownInSession',
  bannerShown: 'downloadPromptBannerShownInSession',
  bannerDismissed: 'downloadPromptBannerDismissedInSession',
}

const LOCAL_KEYS = {
  strongShownDay: 'downloadPromptStrongShownDay',
}

const getToday = () => {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const safeSessionGet = (key) => {
  try {
    return sessionStorage.getItem(key)
  } catch (error) {
    return null
  }
}

const safeSessionSet = (key, value) => {
  try {
    sessionStorage.setItem(key, value)
  } catch (error) {
    // Ignore storage failures in private mode.
  }
}

const safeLocalGet = (key) => {
  try {
    return localStorage.getItem(key)
  } catch (error) {
    return null
  }
}

const safeLocalSet = (key, value) => {
  try {
    localStorage.setItem(key, value)
  } catch (error) {
    // Ignore storage failures in private mode.
  }
}

export const shouldShowStrongPrompt = () => {
  if (safeSessionGet(SESSION_KEYS.strongShown) === 'true') {
    return false
  }

  return safeLocalGet(LOCAL_KEYS.strongShownDay) !== getToday()
}

export const markStrongPromptShown = () => {
  safeSessionSet(SESSION_KEYS.strongShown, 'true')
  safeLocalSet(LOCAL_KEYS.strongShownDay, getToday())
}

export const shouldShowBannerAfterFirstMessage = () => {
  if (safeSessionGet(SESSION_KEYS.bannerDismissed) === 'true') {
    return false
  }

  if (safeSessionGet(SESSION_KEYS.bannerShown) === 'true') {
    return false
  }

  // If a strong popup has already been shown in this session, avoid extra promotion.
  if (safeSessionGet(SESSION_KEYS.strongShown) === 'true') {
    return false
  }

  return true
}

export const markBannerShown = () => {
  safeSessionSet(SESSION_KEYS.bannerShown, 'true')
}

export const dismissBannerForSession = () => {
  safeSessionSet(SESSION_KEYS.bannerDismissed, 'true')
}

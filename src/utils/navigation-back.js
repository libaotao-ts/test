import { getPreferredLanguage, resolveSupportedLanguage } from '@/i18n'

export const LAST_INTERNAL_ROUTE_KEY = 'lastInternalRoute'
export const LAST_STABLE_INTERNAL_ROUTE_KEY = 'lastStableInternalRoute'
export const REDIRECT_BACK_ORIGIN_KEY = 'redirectBackOrigin'
const BACK_ORIGIN_PREFIX = 'backOrigin:'

const getLocalizedFallbackPath = (route, defaultBasePath) => {
  const routeLang = typeof route?.params?.lang === 'string' ? route.params.lang : ''
  const normalizedLang = resolveSupportedLanguage(routeLang) || getPreferredLanguage()
  return `/${normalizedLang}/${defaultBasePath}`
}

const isValidInternalPath = (path, currentPath) => {
  return typeof path === 'string' && path.startsWith('/') && path !== currentPath
}

export const getBackOriginKey = (key) => `${BACK_ORIGIN_PREFIX}${key}`

export const safeBackNavigate = ({ router, route, defaultBasePath, stickyKey = '' }) => {
  const currentPath = route?.fullPath || ''
  const previousPath = window.history.state?.back
  const hasInAppHistory = isValidInternalPath(previousPath, currentPath)

  const queryReturnPath = typeof route?.query?.returnTo === 'string' ? route.query.returnTo : ''
  const stickyPath = stickyKey ? sessionStorage.getItem(getBackOriginKey(stickyKey)) || '' : ''
  const lastInternalRoute = sessionStorage.getItem(LAST_INTERNAL_ROUTE_KEY) || ''
  const lastStableInternalRoute = sessionStorage.getItem(LAST_STABLE_INTERNAL_ROUTE_KEY) || ''

  const currentRouteName = route?.name ? String(route.name) : ''
  const previousRouteName = typeof previousPath === 'string' ? previousPath.split('?')[0].split('/').filter(Boolean).pop() || '' : ''
  const isTransientCreateLoop =
    (currentRouteName === 'create-clone' && previousRouteName === 'create-center')
    || (currentRouteName === 'create-center' && previousRouteName === 'create-clone')

  // 检查 previousPath 是否指向一个 transientBackOrigin 页面（如 create-center）
  // 这种情况下 router.back() 会跳到错误的页面，应该跳过
  const resolvedPrevious = hasInAppHistory && router?.resolve ? router.resolve(previousPath) : null
  const isPreviousTransient = resolvedPrevious?.meta?.transientBackOrigin === true

  if (isValidInternalPath(queryReturnPath, currentPath)) {
    router.replace(queryReturnPath)
    return
  }

  if (isValidInternalPath(stickyPath, currentPath)) {
    router.replace(stickyPath)
    return
  }

  // Vue Router 的 redirect 内部使用 replace，导致 window.history.state?.back 跳过了
  // redirect 来源页面。在 beforeEach 中保存的 redirectBackOrigin 可弥补这一缺陷。
  const redirectBackOrigin = sessionStorage.getItem(REDIRECT_BACK_ORIGIN_KEY) || ''
  if (isValidInternalPath(redirectBackOrigin, currentPath)) {
    sessionStorage.removeItem(REDIRECT_BACK_ORIGIN_KEY)
    router.replace(redirectBackOrigin)
    return
  }

  if (hasInAppHistory && !isTransientCreateLoop && !isPreviousTransient) {
    router.back()
    return
  }

  if (isValidInternalPath(lastStableInternalRoute, currentPath)) {
    router.replace(lastStableInternalRoute)
    return
  }

  if (!isTransientCreateLoop && isValidInternalPath(lastInternalRoute, currentPath)) {
    router.replace(lastInternalRoute)
    return
  }

  router.replace(getLocalizedFallbackPath(route, defaultBasePath))
}

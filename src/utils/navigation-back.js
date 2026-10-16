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

// 只比路径本身（忽略 query / hash / 结尾斜杠），用来判断两个位置是不是同一个页面。
// 页面之间的互相跳转（如个人中心 → 某个用户主页）靠它区分「去一个新页面」和「返回来源页」。
export const isSameRoutePath = (left, right) => {
  const normalize = (value) => {
    const path = String(value || '').split('?')[0].split('#')[0]
    return path.length > 1 ? path.replace(/\/+$/, '') : path
  }
  const leftPath = normalize(left)
  const rightPath = normalize(right)
  return Boolean(leftPath) && Boolean(rightPath) && leftPath === rightPath
}

export const getBackOriginKey = (key) => `${BACK_ORIGIN_PREFIX}${key}`

export const safeBackNavigate = ({ router, route, defaultBasePath, stickyKey = '', skipRouteNames = [] }) => {
  const currentPath = route?.fullPath || ''
  const previousPath = window.history.state?.back
  const hasInAppHistory = isValidInternalPath(previousPath, currentPath)

  // 有些页面互为兄弟（例如 /store 与 /store1）：从一页点进另一页后，
  // 浏览器历史的上一页和 guard 记录的上一页都是那个兄弟页 —— 直接 back 会在两者之间来回弹，
  // 连兜底目标也是它。命中 skipRouteNames 的路径一律不作为返回目标，继续往下找更早的稳定页。
  const isSkippedPath = path => {
    if (!skipRouteNames.length || !path) return false
    const resolved = router?.resolve ? router.resolve(path) : null
    return skipRouteNames.includes(String(resolved?.name || ''))
  }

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

  // replace 返回后 router.afterEach 会把「当前离开页」记成 last route，
  // 导致返回目标页后再点返回又跳回当前页形成死循环。
  // 所以每次 replace 后同步把记录修正为真正的目标路径。
  const replaceReturn = (targetPath) => {
    router.replace(targetPath)
    sessionStorage.setItem(LAST_INTERNAL_ROUTE_KEY, targetPath)
    sessionStorage.setItem(LAST_STABLE_INTERNAL_ROUTE_KEY, targetPath)
  }

  if (isValidInternalPath(queryReturnPath, currentPath)) {
    replaceReturn(queryReturnPath)
    return
  }

  // 上一页就是记录下来的「来源页」时，不要用 replace —— 那会把当前页覆盖成来源页，
  // 历史里就出现两条一样的记录（「个人中心 → 某个用户主页 → 返回」之后再点返回
  // 会出现一次「按了没反应」）。这种情况交给下面的 router.back() 走真正的返回。
  const previousIsStickyOrigin = hasInAppHistory
    && !isPreviousTransient
    && isSameRoutePath(previousPath, stickyPath)

  if (!previousIsStickyOrigin && isValidInternalPath(stickyPath, currentPath)) {
    replaceReturn(stickyPath)
    return
  }

  // Vue Router 的 redirect 内部使用 replace，导致 window.history.state?.back 跳过了
  // redirect 来源页面。在 beforeEach 中保存的 redirectBackOrigin 可弥补这一缺陷。
  const redirectBackOrigin = sessionStorage.getItem(REDIRECT_BACK_ORIGIN_KEY) || ''
  if (isValidInternalPath(redirectBackOrigin, currentPath)) {
    sessionStorage.removeItem(REDIRECT_BACK_ORIGIN_KEY)
    replaceReturn(redirectBackOrigin)
    return
  }

  if (hasInAppHistory && !isTransientCreateLoop && !isPreviousTransient && !isSkippedPath(previousPath)) {
    router.back()
    return
  }
  if (isValidInternalPath(lastStableInternalRoute, currentPath) && !isSkippedPath(lastStableInternalRoute)) {
    replaceReturn(lastStableInternalRoute)
    return
  }

  if (
    !isTransientCreateLoop
    && isValidInternalPath(lastInternalRoute, currentPath)
    && !isSkippedPath(lastInternalRoute)
  ) {
    replaceReturn(lastInternalRoute)
    return
  }

  router.replace(getLocalizedFallbackPath(route, defaultBasePath))
}

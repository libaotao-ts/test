import { commonOnlyPay } from '@/utils/onlypay'
import { getPreferredLanguage, resolveSupportedLanguage } from '@/i18n'

const getLocalizedHomeCallbackPath = () => {
  if (typeof window === 'undefined') {
    return '/en/home'
  }

  const firstSegment = (window.location.pathname || '/')
    .split('/')
    .filter(Boolean)[0] || ''
  const pathLanguage = resolveSupportedLanguage(firstSegment)
  const language = pathLanguage || getPreferredLanguage() || 'en'

  return `/${language}/home`
}

// 购买宝石套餐
export const buyGemsSetmeal = (user, productId) => {
  return commonOnlyPay({
    userId: user.user_id,
    productId: productId,
    frontEndCallbackPathname: getLocalizedHomeCallbackPath()
  })
}

// 购买订阅
export const buySubscription = (user, productId) => {
  return commonOnlyPay({
    userId: user.user_id,
    productId: productId,
    frontEndCallbackPathname: getLocalizedHomeCallbackPath()
  })
}

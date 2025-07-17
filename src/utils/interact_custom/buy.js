import { commonOnlyPay } from '@/utils/onlypay'

// 购买宝石套餐
export const buyGemsSetmeal = (user, productId) => {
  return commonOnlyPay({
    userId: user.user_id,
    productId: productId,
    frontEndCallbackPathname: '/#/home'
  })
}

// 购买订阅
export const buySubscription = (user, productId) => {
  return commonOnlyPay({
    userId: user.user_id,
    productId: productId,
    frontEndCallbackPathname: '/#/home'
  })
}

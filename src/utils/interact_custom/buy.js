import { commonOnlyPay } from '@/utils/onlypay'

// 购买宝石套餐
export const buyGemsSetmeal = (user, item) => {
  return commonOnlyPay({
    userId: user.user_id,
    priceStr: item.price,
    frontEndCallbackPathname: '/#/home',
    backEndCallbackPathname: '/#/home',
    setmeal: {
      name: 'Test Item',
      category: 'digital',
      sku: 'SKU12345',
      url: 'https://your-site.com/item/sku12345',
      unitPrice: 100,
      quantity: 1
    }
  })
}

// 购买订阅
export const buySubscription = (user, subscriptionPlan) => {
  return commonOnlyPay({
    userId: user.user_id,
    priceStr: subscriptionPlan.price,
    frontEndCallbackPathname: '/#/home',
    backEndCallbackPathname: '/#/home',
    setmeal: {
      name: 'Subscription',
      category: 'subscription',
      sku: 'SKU12345',
      url: 'https://your-site.com/item/sku12345',
      unitPrice: subscriptionPlan.price,
      quantity: 1
    }
  })
}
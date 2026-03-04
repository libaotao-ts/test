import { subscribeOrBuy } from '@/utils/api'
// import { uuidv7 } from 'uuidv7'

// const MCH_ID = '1725013877'
// const APP_ID = '1725013962893'
// const PRODUCT_ID = '8000'

const DEFAULT_EXTRA = {
  // email: '',
  // billingFirstName: '',
  // billingLastName: '',
  // billingAddress: '',
  billingCity: 'New York',
  // billingState: '',
  billingCountry: 'US',
  billingZipCode: '11111'
  // billingPhone: '',
  // shippingFirstName: '',
  // shippingLastName: '',
  // shippingAddress: '',
  // shippingCity: 'US'
  // shippingState: '',
  // shippingCountry: '',
  // shippingZipCode: '',
  // shippingPhone: ''
}

// 生成订单号
// const generateOrderId = () => {
//   return uuidv7()
// }

export const commonOnlyPay = (params) => {
  // const { priceStr, frontEndCallbackPathname, setmeal, userId } = params
  const { frontEndCallbackPathname, userId, productId } = params

  // const orderId = generateOrderId()
  // const amount = parseFloat(priceStr.replace('$', '').replace(' ', '')) * 100  // 金额转换为美分
  const frontEndCallbackUrl = window.location.origin + frontEndCallbackPathname

  return subscribeOrBuy({
    'userId': userId,
    // 'mchId': MCH_ID,
    // 'appId': APP_ID,
    'product': productId,
    // 'mchOrderNo': orderId,
    // 'currency': 'USD',
    // 'amount': amount,
    // 'type': 'weekly',
    'returnUrl': frontEndCallbackUrl,
    // 'quantity': '1',
    // 'items': [setmeal],
    'extra': DEFAULT_EXTRA,  // 额外信息
  })
}

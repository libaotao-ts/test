import { uuidv7 } from 'uuidv7'
import axios from 'axios'

// const MCH_ID = '1725013877'
// const APP_ID = '1725013962893'
// const PRODUCT_ID = '8000'

const DEFAULT_EXTRA = {
  // email: '',
  // billingFirstName: '',
  // billingLastName: '',
  // billingAddress: '',
  // billingCity: '',
  // billingState: '',
  // billingCountry: '',
  // billingZipCode: '',
  // billingPhone: '',
  // shippingFirstName: '',
  // shippingLastName: '',
  // shippingAddress: '',
  shippingCity: 'US',
  // shippingState: '',
  // shippingCountry: '',
  // shippingZipCode: '',
  // shippingPhone: ''
}

// 生成订单号
const generateOrderId = () => {
  return uuidv7()
}

// 第三方支付onlypay的购买功能
export const payByOnlyPay = (data) => {
  // 测试链接
  return axios.post('https://op.aiplus2.com/pay', data, {
    headers: {
      'Content-Type': 'application/json'
    }
  })
}

export const commonOnlyPay = (params) => {
  // const { priceStr, frontEndCallbackPathname, setmeal, userId } = params
  const { frontEndCallbackPathname, userId } = params

  // const orderId = generateOrderId()
  // const amount = parseFloat(priceStr.replace('$', '').replace(' ', '')) * 100  // 金额转换为美分
  const frontEndCallbackUrl = window.location.origin + frontEndCallbackPathname

  return payByOnlyPay({
    'userId': userId,
    // 'mchId': MCH_ID,
    // 'appId': APP_ID,
    // 'productId': PRODUCT_ID,
    // 'mchOrderNo': orderId,
    // 'currency': 'USD',
    // 'amount': amount,
    // 'type': 'weekly',
    'returnUrl': frontEndCallbackUrl,
    // 'quantity': '1',
    // 'items': [setmeal],
    'extra': DEFAULT_EXTRA  // 额外信息
  })
}

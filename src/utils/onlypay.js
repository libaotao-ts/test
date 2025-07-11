import { uuidv7 } from 'uuidv7'
import axios from 'axios'

const MCH_ID = '1725013877'
const APP_ID = '1725013962893'
const PRODUCT_ID = '8000'

const DEFAULT_EXTRA = {
  email: 'abc@example.com',
  billingFirstName: 'John',
  billingLastName: 'Doe',
  billingAddress: '123 Main St',
  billingCity: 'New York',
  billingState: 'NY',
  billingCountry: 'US',
  billingZipCode: '10001',
  billingPhone: '1234567890',
  shippingFirstName: 'John',
  shippingLastName: 'Doe',
  shippingAddress: '123 Main St',
  shippingCity: 'New York',
  shippingState: 'NY',
  shippingCountry: 'US',
  shippingZipCode: '10001',
  shippingPhone: '1234567890'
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
  const { priceStr, frontEndCallbackPathname, backEndCallbackPathname, setmeal, userId } = params

  const orderId = generateOrderId()
  const amount = parseFloat(priceStr.replace('$', '').replace(' ', '')) * 100  // 金额转换为美分
  const frontEndCallbackUrl = window.location.origin + frontEndCallbackPathname
  const backEndCallbackUrl = window.location.origin + backEndCallbackPathname

  console.log('frontEndCallbackUrl', frontEndCallbackUrl)

  return payByOnlyPay({
    'userId': 'f54a2cf7-d5fa-4498-9275-6c7563fd0f44',
    // 'mchId': MCH_ID,
    // 'appId': APP_ID,
    'productId': PRODUCT_ID,
    'mchOrderNo': orderId,
    'currency': 'USD',
    'amount': amount,
    'type': 'weekly',
    'returnUrl': frontEndCallbackUrl,
    // 'notifyUrl': backEndCallbackUrl,
    'quantity': '1',
    'items': [setmeal],
    'extra': DEFAULT_EXTRA  // 额外信息
  })
}

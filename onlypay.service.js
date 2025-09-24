const axios = require('axios')
const crypto = require('crypto')
require('dotenv').config()
const { WebTransaction, AiTransaction } = require('../models')
const Constant = require('./constants')
const taskAPI = require('./baseservice/aitask')
const releaseKey = process.env.ONLYPAY_RELEASE;
const debugKey = process.env.ONLYPAY_DEBUG;
const releaseMchId = process.env.ONLYPAY_RELEASE_MCHID;
const debugMchId = process.env.ONLYPAY_DEBUG_MCHID;
const releaseAppId = process.env.ONLYPAY_RELEASE_APPID;
const debugAppId = process.env.ONLYPAY_DEBUG_APPID;
const notifyURL = process.env.ONLYPAY_NOTIFY_URL;

let sortJsonObject = function (jsonObj) {
  const sorted = {};
  const keys = Object.keys(jsonObj);
  const sortedKeys = keys.sort();

  for (let i = 0; i < sortedKeys.length; i++) {
    const key = sortedKeys[i];
    sorted[key] = jsonObj[key];
  }

  return sorted;
};

let stringifySortedJson = function (jsonObj) {
  const sortedObj = sortJsonObject(jsonObj);
  const jsonString = JSON.stringify(sortedObj);
  return jsonString;
};

let md5 = function (input) {
  const md5Hasher = crypto.createHash('md5');
  const buffer = md5Hasher.update(input, 'utf-8');
  const hash = buffer.digest('hex');
  const upperHash = hash.toUpperCase();
  return upperHash;
};

let shouldIncludeParam = function (key, value) {
  const isSignField = key === 'sign';
  const isEmpty = value === null || value === '';

  if (isSignField) {
    return false;
  }

  if (isEmpty) {
    return false;
  }

  return true;
};

let formatParamValue = function (value) {
  const isObject = typeof value === 'object';
  let result;

  if (isObject) {
    const jsonString = stringifySortedJson(value);
    result = jsonString;
  } else {
    result = value;
  }

  return result;
};

let filterAndFormatParams = function (params) {
  const keyValuePairs = [];

  for (let key in params) {
    const value = params[key];

    const include = shouldIncludeParam(key, value);
    if (!include) {
      continue;
    }

    const formattedValue = formatParamValue(value);
    const pair = key + '=' + formattedValue;

    keyValuePairs.push(pair);
  }

  return keyValuePairs;
};

let sortAndJoinParams = function (keyValuePairs) {
  const sortedPairs = keyValuePairs.sort(function (a, b) {
    const keyA = a.split('=')[0];
    const keyB = b.split('=')[0];
    const result = keyA.localeCompare(keyB);

    return result;
  });

  const joined = sortedPairs.join('&');
  return joined;
};

let generateSign = function (params, key) {
  const filtered = filterAndFormatParams(params);
  const sortedString = sortAndJoinParams(filtered);

  const stringToSign = sortedString + '&key=' + key;
  const signature = md5(stringToSign);

  return signature;
};

let normalizeExtra = function (extra = {}) {
  return {
    email: extra.email?.trim() || '',
    billingFirstName: extra.billingFirstName?.trim() || '',
    billingLastName: extra.billingLastName?.trim() || '',
    billingAddress: extra.billingAddress?.trim() || '',
    billingCity: extra.billingCity?.trim() || '',
    billingState: extra.billingState?.trim() || '',
    billingCountry: extra.billingCountry?.trim() || '',
    billingZipCode: extra.billingZipCode?.trim() || '',
    billingPhone: extra.billingPhone?.trim() || '',
    shippingFirstName: extra.shippingFirstName?.trim() || '',
    shippingLastName: extra.shippingLastName?.trim() || '',
    shippingAddress: extra.shippingAddress?.trim() || '',
    shippingCity: extra.shippingCity?.trim() || '',
    shippingState: extra.shippingState?.trim() || '',
    shippingCountry: extra.shippingCountry?.trim() || '',
    shippingZipCode: extra.shippingZipCode?.trim() || '',
    shippingPhone: extra.shippingPhone?.trim() || '',
    cardNo: extra.cardNo?.trim() || '',
    cvv: extra.cvv?.trim() || '',
    expYear: extra.expYear?.toString().padStart(4, '0') || '',
    expMonth: extra.expMonth?.toString().padStart(2, '0') || ''
  };
}

let buildPaymentParams = function (payParams, info, debug = false) {
  const normalizedItems = [{
    name: info?.product_id || '',
    category: info?.type || '',
    sku: info?.product_id || '',
    url: '',
    unitPrice: info.amount / 100,
    quantity: 1
  }];

  const normalizedExtra = normalizeExtra(payParams.extra);

  const randomStr = Math.random().toString(36).substring(2, 15);
  const timestamp = Date.now();
  const mchOrderNo = `${randomStr}_${timestamp}`; // 生成唯一订单号

  const signKey = debug ? debugKey : releaseKey;
  const mchId = debug ? debugMchId : releaseMchId;
  const appId = debug ? debugAppId : releaseAppId;
  const notifyUrl = `${notifyURL}?debug=${debug}`; //处理release or debug
  console.log(`Notify URL: ${notifyUrl}`);

  const params = {
    amount: info?.amount || 0,
    appId,
    currency: "USD",
    extra: JSON.stringify(normalizedExtra),
    items: JSON.stringify(normalizedItems),
    mchId,
    mchOrderNo,
    notifyUrl,
    productId: payParams.productId || '8000',
    returnUrl: payParams.returnUrl,
  };

  const sign = generateSign(params, signKey);
  params.sign = sign;

  return params;
};

let createPaymentOrder = async function (payParams, debug) {
  const { product } = payParams;
  const info = Constant.AiProducts.find(item => item.product_id === product);
  if (!info) {
    throw new Error('Invalid product ID');
  }
  const params = buildPaymentParams(payParams, info, debug);
  const data = JSON.stringify(params);
  const url = debug ? 'https://test.storepay.cn/api/pay/create_order' : 'https://international.storepay.cn/api/pay/create_order';
  const config = {
    method: 'post',
    url,
    headers: {
      'Content-Type': 'application/json',
    },
    data: data
  };

  const response = await axios(config)
  const result = {
    mchOrderNo: params.mchOrderNo,
    ...response.data
  }
  return result;
};

async function handleNotify(body, debug) {
  let gems = 0

  const { sign, ...dataToVerify } = body;
  const key = debug ? debugKey : releaseKey;
  const expectedSign = generateSign(dataToVerify, key);

  if (sign !== expectedSign) {
    console.log('签名验证失败:', sign, expectedSign);

    return { success: false, message: '签名错误' };
  }

  const { mchOrderNo } = body;
  const order = await WebTransaction.findOne({ transaction_id: mchOrderNo });

  console.log(order);

  const { user_id, status, quantity, product_id } = order || {};
  if (status != 0) {
    console.log('订单已处理:', mchOrderNo);
    return { success: true, message: '订单已处理' };
  } else {
    // 处理订单给用户对应权益
    const product = Constant.AiProducts.find(item => item.product_id === product_id);
    const benefits = product ? Constant.subscriptionBenefits.find(item => item.type == product.subscription_type) : null
    const product_gems = product?.gems || 0
    const product_msg = product?.message || 0
    const benefits_gems = benefits?.gems || 0
    const benefits_msg = benefits?.message || 0
    const benefits_character = benefits?.reward || 0
    const ts = Date.now()

    const transaction_obj = {
      user_id,
      product_id,
      transaction_id: mchOrderNo,
      ts,
      type: 0
    }

    const history_transaction = {
      user_id,
      type: product?.subscription_type ? Constant.transactionType.subscription : Constant.transactionType.consumable,
      gems: product?.subscription_type ? benefits_gems : Number(quantity) * product_gems,
      ts
    }

    const user_message = {
      user_id,
      transaction_id: mchOrderNo,
      reward_time: ts
    }

    if (product?.subscription_type) {
      // 根据weekly monthly yearly类型来设置过期时间
      const subscriptionType = product.subscription_type;
      let expireTime;
      if (subscriptionType === 'weekly') {
        expireTime = ts + 7 * 24 * 60 * 60 * 1000; // 一周
      } else if (subscriptionType === 'monthly') {
        expireTime = ts + 30 * 24 * 60 * 60 * 1000; // 一月
      } else if (subscriptionType === 'yearly') {
        expireTime = ts + 365 * 24 * 60 * 60 * 1000; // 一年
      }

      if (expireTime) {
        transaction_obj.expires_date_ms = expireTime;
        transaction_obj.subscription_type = subscriptionType;

        // 订阅赠送权益
        gems += benefits_gems
        user_message.message = benefits_msg
        user_message.expires_date_ms = expireTime
      }
    } else {
      gems += quantity * product_gems
      transaction_obj.gems = product_gems
      transaction_obj.quantity = quantity
    }

    if (product_msg) {
      user_message.message = quantity * product_msg
    }

    // 存储
    await AiTransaction.insertMany([transaction_obj]);

    if (benefits_character) {
      const rewardCase = await taskAPI.findOneUserReward({ user_id })
      if (rewardCase) {
        await taskAPI.updateUserReward({ user_id }, { $inc: { reward: benefits_character } })
      } else {
        await taskAPI.addUserReward({
          user_id,
          type: "character",
          reward: benefits_character
        })
      }
    }
    if (benefits_gems || product_gems) {
      await taskAPI.addUserHistory(history_transaction)
    }
    if (product_msg) await taskAPI.addUserMessage(user_message)
  }
  return { success: true, gems, user_id }
}

const saveWebTransaction = async (transactionData) => {
  try {
    const { userId, product, mchOrderNo } = transactionData;
    const data = {
      user_id: userId,
      product_id: product,
      transaction_id: mchOrderNo,
      status: '0', // 初始状态为待处理
      ts: Date.now()
    }
    await WebTransaction.insertMany([data]);

  } catch (error) {
    console.error('Error saving transaction:', error);
  }
};

module.exports = {
  createPaymentOrder,
  handleNotify,
  saveWebTransaction
}

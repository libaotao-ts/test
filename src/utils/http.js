import axios from 'axios'
import dialogService from '@/hook/dialogService'
import { uuidv7 } from "uuidv7"
import { useMainStore } from '@/store/main'
import i18n from '@/i18n'
// import { useSettingStore } from '@/store/notPresist/index.js'

// 生成uuid 并存到本地
const getUuid = () => {
  let uuid = localStorage.getItem("uuid")
  if (!uuid) {
    uuid = uuidv7()
    localStorage.setItem("uuid", uuid)
  }
  return uuid
}

const service = axios.create({
  baseURL: process.env.NODE_ENV === 'production' ? process.env.VUE_APP_PRODUCTION_BASE_URL : process.env.VUE_APP_DEV_BASE_URL,
  timeout: 100000
})

const commonHeaders = () => {
    return {
    // 'x-user-id': String(localStorage.getItem('currentUserId') || ''),
    'x-uuid': getUuid(),
    'x-client-time': new Date().getTime(),
    'x-build-type': process.env.NODE_ENV === 'production' ? 'web-release' : 'web-debug',
    'x-app-version': '1.10.5',
    'x-bundle-id': 'com.aismart.webchat',
    'x-timezone': new Date().getTimezoneOffset(),
    'x-language': i18n.global.locale.value || 'en'
  }
}

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    const mainStore = useMainStore()
    const persistedUserId = String(localStorage.getItem('currentUserId') || '')
    const activeUserId = String(mainStore.user?.user_id || persistedUserId)
    const shouldAttachUserId = Boolean(persistedUserId) && Boolean(activeUserId)

    // 添加自定义请求头
    Object.entries(commonHeaders()).forEach(([key, value]) => {
      config.headers[key] = value
    })

    config.headers['x-user-id'] = shouldAttachUserId ? activeUserId : ''

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

service.interceptors.response.use(
  async(response) => {
    try {
      return response
    } catch (e) {
      dialogService({
        title: i18n.global.t('network.somethingWrong'),
        message: i18n.global.t('network.problemRefreshClick'),
        type: 'fail',
        confirmText: i18n.global.t('common.ok')
      })
      return Promise.reject(e)
    }
  },
  async(error) => {
    const originalRequest = error.config

    // 1. 判断是否为超时错误（关键特征）
    const isTimeout = error.code === 'ECONNABORTED' &&
      error.message.includes('timeout')

    // 2. 配置重试策略（默认全局参数）
    const maxRetry = 3 // 最大重试次数[2,4](@ref)
    const retryDelay = originalRequest.retryDelay || 1000 // 重试间隔(ms)
    originalRequest.__retryCount = originalRequest.__retryCount || 0

    if (isTimeout && originalRequest.__retryCount < maxRetry) {
      originalRequest.__retryCount += 1
      // 延迟重试（避免瞬时压力）
      await new Promise(resolve => setTimeout(resolve, retryDelay))
      return service(originalRequest) // 重新发起原始请求[6](@ref)
    }

    if (error.response?.data?.action) {
      return Promise.reject(error)
    }
    // 4. 最终失败处理 (no response = network-level failure, don't show modal for retried timeouts)
    if (!error.response) {
      return Promise.reject(error)
    }
    // 轮询等调用可传 { silent: true } 关闭全局错误弹窗，由调用方自行处理失败
    if (originalRequest?.silent) {
      return Promise.reject(error)
    }
    await dialogService({
      title: i18n.global.t('network.somethingWrong'),
      message: i18n.global.t('network.errorRefreshTry'),
      type: 'fail'
    })

    // res.then(() => window.location.reload(true));
    return Promise.reject(error)
  }
)

const http = {
  // 可选 config 支持 { silent: true } 等透传参数（如轮询时关闭全局错误弹窗）
  get: (url, params, config = {}) => {
    return new Promise((resolve, reject) => {
      service
        .get(url, { params, ...config })
        .then((response) => resolve(response.data))
        .catch((error) => reject(error))
    })
  },
  post: (url, data) => {
    return new Promise((resolve, reject) => {
      service
        .post(url, data)
        .then((response) => resolve(response.data))
        .catch((error) => reject(error))
    })
  },
  put: (url, data) => {
    return new Promise((resolve, reject) => {
      service
        .put(url, data)
        .then((response) => resolve(response.data))
        .catch((error) => reject(error))
    })
  },
  delete: (url, config={}) => {
    return new Promise((resolve, reject) => {
      service
        .delete(url, config)
        .then((response) => resolve(response.data))
        .catch((error) => reject(error))
    })
  },
  commonHeaders: commonHeaders // stupid but necessary to expose commonHeaders for external use
}


export default http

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

// 获取当前时区偏移量
const timezoneOffset = new Date().getTimezoneOffset()

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    const mainStore = useMainStore()
    const persistedUserId = String(localStorage.getItem('currentUserId') || '')
    const activeUserId = String(mainStore.user?.user_id || persistedUserId)
    const shouldAttachUserId = Boolean(persistedUserId) && Boolean(activeUserId)
    const requestUserId = String(config.headers['x-user-id'] || '')

    // 添加自定义请求头
    config.headers['x-uuid'] = getUuid()
    config.headers['x-client-time'] = new Date().getTime()
    config.headers['x-build-type'] = process.env.NODE_ENV === 'production' ? 'web-release' : 'web-debug'
    config.headers['x-app-version'] = '1.10.5'
    config.headers['x-bundle-id'] = 'com.aismart.webchat'
    config.headers['x-timezone'] = timezoneOffset
    config.headers['x-language'] = i18n.global.locale.value || 'en'
    config.headers['x-user-id'] = requestUserId || (shouldAttachUserId ? activeUserId : '')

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

    // 2. 配置重试策略（默认全局参数，允许请求级覆盖）
    const maxRetry = originalRequest.maxRetry ?? 3 // 最大重试次数[2,4](@ref)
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
    // 如果请求配置了 silent，则不弹出全局错误提示，由调用方自行处理
    if (!originalRequest.silent) {
      await dialogService({
        title: i18n.global.t('network.somethingWrong'),
        message: i18n.global.t('network.errorRefreshTry'),
        type: 'fail'
      })
    }

    // res.then(() => window.location.reload(true));
    return Promise.reject(error)
  }
)

const http = {
  get: (url, params) => {
    return new Promise((resolve, reject) => {
      service
        .get(url, { params })
        .then((response) => resolve(response.data))
        .catch((error) => reject(error))
    })
  },
  post: (url, data, config = {}) => {
    return new Promise((resolve, reject) => {
      service
        .post(url, data, config)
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
  delete: (url, params) => {
    return new Promise((resolve, reject) => {
      service
        .delete(url, { params })
        .then((response) => resolve(response.data))
        .catch((error) => reject(error))
    })
  }
}


export default http

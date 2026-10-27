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
    'x-app-version': '1.10.7',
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

    // 某些响应转换 / 流式解析异常可能没有附带 Axios config。
    // 这类错误无法安全执行重试，也不能访问请求级配置。
    if (!originalRequest) {
      return Promise.reject(error)
    }

    // 1. 判断是否为超时错误（关键特征）
    const isTimeout = error.code === 'ECONNABORTED' &&
      error.message.includes('timeout')

    // 2. 配置重试策略（默认全局参数）
    // 调用方可传 maxRetry: 0 关掉重试（如 aiGenerateText 的 30s 超时），
    // 此前这里是硬编码 3，导致该配置一直是死配置、超时最坏拖到 4 倍时长。
    const maxRetry = originalRequest.maxRetry ?? 3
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
    // 轮询等调用可传 { silent: true } 关闭全局错误弹窗，由调用方自行处理失败。
    // 该标志由 http.get/post/... 转成 __silent 挂在请求配置上，避免与 axios 原生配置混淆。
    if (originalRequest?.__silent) {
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

/**
 * 把业务字段从 axios 配置里剥离出来。
 * silent 是本项目的业务标志（关掉全局错误弹窗），不该和 axios 原生配置混在一起；
 * 这里改挂到 __silent 自定义属性上，由响应拦截器读取。
 */
const splitBusinessConfig = (config = {}) => {
  const { silent, ...axiosConfig } = config
  if (silent !== undefined) {
    axiosConfig.__silent = silent
  }
  return axiosConfig
}

const http = {
  // config 可传 axios 原生配置（timeout / headers / signal 等）和业务参数 { silent: true }
  get: (url, params, config = {}) => {
    return new Promise((resolve, reject) => {
      service
        // params 放在展开之后：避免调用方在 config 里传 params 把查询参数覆盖掉
        .get(url, { ...splitBusinessConfig(config), params })
        .then((response) => resolve(response.data))
        .catch((error) => reject(error))
    })
  },
  // 第三个参数此前被静默丢弃，导致 getAiText 的 signal/timeout、getAiVideoCreationConfig
  // 的 headers 等全部失效。这里补上透传。
  post: (url, data, config = {}) => {
    return new Promise((resolve, reject) => {
      service
        .post(url, data, splitBusinessConfig(config))
        .then((response) => resolve(response.data))
        .catch((error) => reject(error))
    })
  },
  put: (url, data, config = {}) => {
    return new Promise((resolve, reject) => {
      service
        .put(url, data, splitBusinessConfig(config))
        .then((response) => resolve(response.data))
        .catch((error) => reject(error))
    })
  },
  delete: (url, config = {}) => {
    return new Promise((resolve, reject) => {
      service
        .delete(url, splitBusinessConfig(config))
        .then((response) => resolve(response.data))
        .catch((error) => reject(error))
    })
  },
  patch: (url, data, config = {}) => {
    return new Promise((resolve, reject) => {
      service
        .patch(url, data, splitBusinessConfig(config))
        .then((response) => resolve(response.data))
        .catch((error) => reject(error))
    })
  },
  commonHeaders: commonHeaders // stupid but necessary to expose commonHeaders for external use
}


export default http

import http from './http'
import axios from 'axios'
import { createChatStreamProgressHandler, parseChatStreamResponse } from './chatStreamParser'

let chatStreamEnabledCache

const getChatStreamEnabledCacheKey = () => {
  try {
    return String(localStorage.getItem('currentUserId') || '')
  } catch {
    return ''
  }
}

export const invalidateChatStreamEnabledCache = () => {
  chatStreamEnabledCache = null
}

export const getChatStreamEnabled = ({ forceRefresh = false } = {}) => {
  const cacheKey = getChatStreamEnabledCacheKey()

  if (forceRefresh) {
    invalidateChatStreamEnabledCache()
  }

  if (!chatStreamEnabledCache || chatStreamEnabledCache.key !== cacheKey) {
    const request = getStoreSetting({ silent: true })
      .then((remoteConfig) => {
        let chatStreamConfig = remoteConfig?.chat_stream_config
        if (typeof chatStreamConfig === 'string') {
          try {
            chatStreamConfig = JSON.parse(chatStreamConfig)
          } catch {
            chatStreamConfig = null
          }
        }
        const enabled = chatStreamConfig?.chat_stream_enabled
        return !(
          enabled === false ||
          enabled === 0 ||
          (typeof enabled === 'string' && ['false', '0'].includes(enabled.trim().toLowerCase()))
        )
      })
      .catch((error) => {
        // 失败时不能保留兜底值，否则网络恢复后仍会一直沿用流式输出。
        if (chatStreamEnabledCache?.request === request) {
          invalidateChatStreamEnabledCache()
        }
        console.warn('读取聊天流式配置失败，沿用流式输出:', error)
        return true
      })

    chatStreamEnabledCache = { key: cacheKey, request }
  }

  return chatStreamEnabledCache.request
}

// 创建用户or获取用户信息
export const getUserInfo = (params) => {
  return http.post('/v3/ai/userinfo', params)
}

// 创作者主页资料：userId 传来源角色 id，targetId 传创作者 user_id
// 返回 { user_id, name, avatar, subscribed, subscription_type, following, followers, is_official }
export const getCreatorProfile = (params) => {
  return http.get('/v3/ai/profile', {
    ...params
  })
}

// 创作者主页
export const getFollowingList = (params) => {
  return http.get('/v3/ai/following', {
    ...params
  })
}

// 粉丝列表
export const getFollowersList = (params) => {
  return http.get('/v3/ai/followers', {
    ...params
  })
}

// 用户钻石记录
export const getUserHistory = (params) => {
  return http.post('/v3/ai/userHistory', {
    ...params
  })
}

// 获取首页数据
export const getHomeData = (params) => {
  return http.get('/v3/ai/characters', {
    ...params
  })
}

// 获取category character首页数据
export const getCategoryCharacter = (params) => {
  return http.get('/v3/ai/category', {
    ...params
  })
}

// 获取explore character首页数据
export const getExploreCharacter = (params) => {
  return http.get('/v3/ai/explore', {
    ...params
  })
}

// 获取随机角色（故事页竖屏视频流）
// config 用于传 { silent: true } 关掉全局错误弹窗：故事页在黑屏上自己给内联重试，
// 全局弹窗没有重试入口，弹出来只会把用户卡住。
export const getRandomCharacters = (params, config = {}) => {
  return http.get('/v3/ai/randomCharacters', {
    ...params
  }, config)
}


// 查询角色数据
const characterQueryInflight = new Map()
export const queryCharacter = (params = {}) => {
  const characterIds = Array.isArray(params.characterId)
    ? params.characterId.map((id) => String(id || ''))
    : [String(params.characterId || '')]
  const key = JSON.stringify({
    ...params,
    userId: String(params.userId || ''),
    characterId: characterIds
  })
  if (characterQueryInflight.has(key)) return characterQueryInflight.get(key)

  const request = http.post('/v3/ai/characterGroups', {
    ...params,
    characterId: characterIds
  })
  characterQueryInflight.set(key, request)
  request.then(
    () => characterQueryInflight.delete(key),
    () => characterQueryInflight.delete(key)
  )
  return request
}

// 获取人设列表（type=3 为人设）
export const getCharacterCollection = (params) => {
  return http.get('/v3/ai/characterCollection', {
    ...params
  })
}

// 设置全局用户昵称（isGlobal: true）
export const setUserNickname = (params) => {
  return http.post('/v3/ai/characterInfo', {
    ...params
  })
}

// 切换会话使用的人设
export const switchChatProfile = (params) => {
  return http.post('/v3/ai/switchChatProfile', {
    ...params
  })
}

// 用户与角色对话
export const userChat = async(params, config = {}) => {
  const { onChunk, forceNonStream = false, ...requestOptions } = config
  const streamEnabled = !forceNonStream && await getChatStreamEnabled()
  // 聊天请求超时后立即终止，不进入全局自动重试，避免前端已经报错但上游仍在生成。
  const chatRequestOptions = {
    ...requestOptions,
    timeout: 100000,
    maxRetry: 0
  }
  let progressHandler
  let receivedStreamChunk = false
  const requestConfig = streamEnabled
    ? {
      ...chatRequestOptions,
      headers: {
        ...(requestOptions.headers || {}),
        'X-Response-Type': 'stream'
      },
      transformResponse: [parseChatStreamResponse]
    }
    : chatRequestOptions

  if (streamEnabled && typeof onChunk === 'function') {
    progressHandler = createChatStreamProgressHandler((chunk, payload) => {
      if (chunk) receivedStreamChunk = true
      onChunk(chunk, payload)
    })
    requestConfig.onDownloadProgress = progressHandler
  }

  try {
    const response = await http.post('/v3/ai/chat', { ...params }, requestConfig)
    progressHandler?.flush()
    if (typeof response === 'string') {
      return { message: { content: response } }
    }
    return response
  } catch (error) {
    const errorMessage = String(error?.message || '').trim().toLowerCase()
    const isUpstreamRequestError = errorMessage === 'upstream request failed'

    // 流式请求在没有收到任何正文时遇到上游失败，降级为同参数的非流式请求一次。
    // 已收到部分正文时不重试，避免把已经展示的内容重复生成一遍。
    if (streamEnabled && !forceNonStream && !receivedStreamChunk && isUpstreamRequestError) {
      const fallbackResponse = await http.post('/v3/ai/chat', { ...params }, chatRequestOptions)
      if (typeof fallbackResponse === 'string') {
        return { message: { content: fallbackResponse } }
      }
      return fallbackResponse
    }

    throw error
  }
}

// 消息评价/反馈
export const messageReview = (params) => {
  return http.post('/v3/ai/messageReview', {
    ...params
  })
}

// 举报反馈
export const submitReport = (params) => {
  return http.post('/v3/ai/feedback', {
    ...params
  })
}

// 删除消息（撤回）：删除指定用户消息及其之后的所有消息
export const deleteMessages = (params) => {
  return http.delete('/v3/ai/deleteMessages', {
    ...params
  })
}

//编辑聊天时发送的消息
export const editMessage = (params) => {
  return http.patch('/v3/ai/chat/message', {
    ...params
  })
}

// 更新聊天会话使用的模型和记忆上限
export const changeModels = (params, config = {}) => {
  return http.post('/v3/ai/changeModels', {
    ...params
  }, config)
}

// 获取当前会话的模型列表/记忆配置
export const getModel = (params = {}, config = {}) => {
  return http.get('/v3/ai/models', params, config)
}

// 获取sku列表
export const getSku = (params) => {
  return http.post('/v3/ai/getProductSkus', {
    ...params
  })
}

// 查询Sku值
export const quarySku = (params) => {
  return http.post('/v3/ai/product', {
    ...params
  })
}

// 获取任务中心列表
export const getTask = (params) => {
  return http.post('/v3/ai/taskList', {
    ...params
  })
}

// 领取奖励
export const getTaskReward = (params) => {
  return http.post('/v3/ai/reward', {
    ...params
  })
}

// 每日签到状态：GET 返回 { day, isReceive }；与 iOS dailySign 同端点。
export const getDailyReward = (params) => {
  return http.get('/v3/ai/dailyReward', {
    ...params
  })
}

// 每日签到领取：POST { userId, day }，响应含最新 gems；与 iOS receiveDailySign 同端点。
export const claimDailyReward = (params) => {
  return http.post('/v3/ai/dailyReward', {
    ...params
  })
}

// 获取购买项配置
export const getStoreSetting = (config = {}) => {
  return http.post('/v3/ai/remoteconfig', {}, config)
}

// 新用户商品购买资格（sum2 Gem Pass / sum3 Weekly Pro）：是否可购由后端 entitlement 收口。
export const getNewUserEntitlements = (params, config = {}) => {
  return http.get('/v3/ai/entitlements', {
    ...params
  }, config)
}

// 解锁图片或角色
export const unlock = (params) => {
  return http.post('/v3/ai/unlocked', {
    ...params
  })
}

// 解锁全部图片
export const unlockAllPhoto = (params) => {
  return http.post('/v3/ai/unlockedAllPhotos', {
    ...params
  })
}

// 获取图片信息
export const getImageInfo = (params) => {
  return http.post('/v3/ai/photos', {
    ...params
  })
}

// 修改角色信息
export const updateCharacter = (params) => {
  return http.post('/v3/ai/characterInfo', {
    ...params
  })
}

// 搜索页数据
export const getSearchData = (params) => {
  return http.get('/v3/ai/searchInfo', {
    ...params
  })
}

// 热门搜索标签
export const getHotSearchTags = (params) => {
  return http.get('/v3/ai/hotsearch', {
    ...params
  })
}

// 搜索建议
// config 用于透传 axios 原生配置（signal / maxRetry 等），不传时行为与之前一致
export const getSearchSuggest = (params, config = {}) => {
  return http.get('/v3/ai/suggestions', {
    ...params
  }, config)
}

// 搜索角色
export const searchCharacter = (params) => {
  return http.post('/v3/ai/searchCharacter', {
    ...params
  })
}

// 创建OC界面数据：role_templates 是角色模版，character_edit 是创建表单的标签分组
export const createOc = (params) => {
  return http.get('/v3/ai/created-image-templates', {
    ...params
  })
}

// 用户创建OC数据
export const userCreateOc = (params) => {
  return http.get('/v3/ai/created-user-character', {
    ...params
  })
}

// AI获取greeting、intro、description
export const getAiText = (params, config = {}) => {
  return http.post('/v3/ai/create-text', {
    ...params
  }, config)
}

// 上传avart cover
export const uploadImage = (params) => {
  return http.post('/v3/ai/create-upload-image', params)
}

// 上传图片并识别生成角色信息（图片生成文字）
// 传 image、userId、detect、generate_character_card 时返回角色字段
export const uploadImageGenerateText = (params) => {
  return http.post('/v3/ai/create-upload-image', params)
}

// 更新用户信息（头像、昵称），数据格式为 form-data
export const updateUserInfo = (params) => {
  return http.post('/v3/ai/updateUserinfo', params)
}

// 添加角色
export const addOcCharacter = (params) => {
  return http.post('/v3/ai/create-character', {
    ...params
  })
}

// 更新角色（创作中心「编辑此角色」保存）
export const updateOcCharacter = (params) => {
  return http.post('/v3/ai/update-character', {
    ...params
  })
}

// 删除角色
export const deleteOcCharacter = (params) => {
  return http.post('/v3/ai/delete-character', {
    ...params
  })
}

// 删除 AI 生成的图片/视频
export const deleteAIGenMedia = (params) => {
  return http.post('/v3/ai/deleteAIGenMedia', {
    ...params
  })
}

// 钻石兑换消息
export const getDiamondExchange = (params) => {
  return http.post('/v3/ai/exchangeMessage', {
    ...params
  })
}

// 生成AI的灵感自动回复
export const generateInspirationAutoReply = (params) => {
  return http.post('/v3/ai/generateReply', {
    ...params
  })
}

// 订阅或购买
export const subscribeOrBuy = (params) => {
  return http.post('/v3/ai/pay', {
    ...params
  })
}

// 第三方支付
export const onlypay = async(params, debug = true) => {
  const data = JSON.stringify(params)
  const url = debug ? 'https://test.storepay.cn/api/pay/create_order' : 'https://international.storepay.cn/api/pay/create_order'
  const config = {
    method: 'post',
    url,
    headers: {
      'Content-Type': 'application/json'
    },
    data: data
  }

  return axios(config)
}

// ai相关
// 快速生成图片模板
const quickImageTemplatesCache = new Map()
const quickImageTemplatesInflight = new Map()
const quickImageTemplatesVersions = new Map()

export const invalidateQuickGenerateImageTemplates = (userId = '') => {
  const cacheKey = String(userId || '').trim()
  if (!cacheKey) return
  quickImageTemplatesCache.delete(cacheKey)
  quickImageTemplatesVersions.set(
    cacheKey,
    (quickImageTemplatesVersions.get(cacheKey) || 0) + 1
  )
}

export const refreshQuickGenerateImageTemplates = (userId = '') => {
  const cacheKey = String(userId || '').trim()
  if (!cacheKey) return Promise.resolve([])
  return quickGenerateImageTemplates(cacheKey, { forceRefresh: true })
}

export const quickGenerateImageTemplates = (userId, { forceRefresh = false } = {}) => {
  const cacheKey = String(userId || '').trim()
  if (!cacheKey) return Promise.resolve([])

  if (forceRefresh) {
    invalidateQuickGenerateImageTemplates(cacheKey)
    // 不复用正在进行的旧请求；旧响应通过版本号校验，不会覆盖新缓存。
    quickImageTemplatesInflight.delete(cacheKey)
  }
  if (!forceRefresh && quickImageTemplatesCache.has(cacheKey)) {
    return Promise.resolve(quickImageTemplatesCache.get(cacheKey))
  }
  if (!forceRefresh && quickImageTemplatesInflight.has(cacheKey)) {
    return quickImageTemplatesInflight.get(cacheKey)
  }

  const requestVersion = quickImageTemplatesVersions.get(cacheKey) || 0
  const request = http.get('/v3/ai/quickGenerateImageTemplates', {
    userId: cacheKey
  }).then((templates) => {
    const normalizedTemplates = Array.isArray(templates) ? templates : []
    if ((quickImageTemplatesVersions.get(cacheKey) || 0) === requestVersion) {
      quickImageTemplatesCache.set(cacheKey, normalizedTemplates)
    }
    return normalizedTemplates
  })

  quickImageTemplatesInflight.set(cacheKey, request)
  request.then(
    () => {
      if (quickImageTemplatesInflight.get(cacheKey) === request) {
        quickImageTemplatesInflight.delete(cacheKey)
      }
    },
    () => {
      if (quickImageTemplatesInflight.get(cacheKey) === request) {
        quickImageTemplatesInflight.delete(cacheKey)
      }
    }
  )
  return request
}
// 快速生成视频模板
const createdVideoTemplatesCache = new Map()
const createdVideoTemplatesInflight = new Map()
const createdVideoTemplatesVersions = new Map()

const getVideoTemplatesCacheKey = (params = {}) => {
  const userId = String(params.userId || '').trim()
  const page = String(params.page || 1)
  const type = String(params.type || 'video')
  return userId ? `${userId}::${page}::${type}` : ''
}

export const invalidateQuickGenerateVideoTemplates = (userId = '') => {
  const cacheKey = String(userId || '').trim()
  if (!cacheKey) return
  Array.from(createdVideoTemplatesCache.keys())
    .filter(key => key.startsWith(`${cacheKey}::`))
    .forEach(key => createdVideoTemplatesCache.delete(key))
  Array.from(createdVideoTemplatesInflight.keys())
    .filter(key => key.startsWith(`${cacheKey}::`))
    .forEach(key => createdVideoTemplatesInflight.delete(key))
  createdVideoTemplatesVersions.set(
    cacheKey,
    (createdVideoTemplatesVersions.get(cacheKey) || 0) + 1
  )
}

export const quickGenerateVideoTemplates = (params = {}, { forceRefresh = false } = {}) => {
  const cacheKey = getVideoTemplatesCacheKey(params)
  if (!cacheKey) return http.get('/v3/ai/createdTemplates', { ...params })

  const userId = String(params.userId).trim()
  if (forceRefresh) invalidateQuickGenerateVideoTemplates(userId)
  if (!forceRefresh && createdVideoTemplatesCache.has(cacheKey)) {
    return Promise.resolve(createdVideoTemplatesCache.get(cacheKey))
  }
  if (!forceRefresh && createdVideoTemplatesInflight.has(cacheKey)) {
    return createdVideoTemplatesInflight.get(cacheKey)
  }

  const requestVersion = createdVideoTemplatesVersions.get(userId) || 0
  const request = http.get('/v3/ai/createdTemplates', {
    ...params
  }).then((response) => {
    if ((createdVideoTemplatesVersions.get(userId) || 0) === requestVersion) {
      createdVideoTemplatesCache.set(cacheKey, response)
    }
    return response
  })

  createdVideoTemplatesInflight.set(cacheKey, request)
  request.then(
    () => {
      if (createdVideoTemplatesInflight.get(cacheKey) === request) {
        createdVideoTemplatesInflight.delete(cacheKey)
      }
    },
    () => {
      if (createdVideoTemplatesInflight.get(cacheKey) === request) {
        createdVideoTemplatesInflight.delete(cacheKey)
      }
    }
  )
  return request
}

export const refreshQuickGenerateVideoTemplates = (userId = '') => {
  const cacheKey = String(userId || '').trim()
  if (!cacheKey) return Promise.resolve(null)
  return quickGenerateVideoTemplates({
    userId: cacheKey,
    page: 1,
    type: 'video'
  }, { forceRefresh: true })
}
// 创建生图任务
export const createRawImageTask = (params) => {
  return http.post('/v3/ai/createGenerateImageTask', {
    ...params
  })
}
// 获取任务状态（config 可传 { silent: true } 关闭全局错误弹窗，用于轮询）
export const getRawTaskStatus = (taskId, config = {}) => {
  return http.get('/v3/ai/getGenerateImageTaskStatus', {
    taskId
  }, config)
}

export const getAiImageCreationConfig = (params = {}) => {
  return http.post('/v3/ai/userGeneratedImages', { ...params })
}

export const getAiVideoCreationConfig = (params = {}) => {
  const userId = String(params.userId || '')
  return http.post('/v3/ai/userGenVideos', { ...params }, {
    headers: { 'x-user-id': userId }
  })
}

export const generateAiCreationText = ({
  description,
  gender,
  type = '',
  multiple = false
}) => {
  const params = { description, gender, type, multiple }
  if (gender === -1 || gender === undefined || gender === null || gender === '') {
    delete params.gender
  }
  return http.post('/v3/ai/aiGenerateText', params, { timeout: 30000, maxRetry: 0 })
}

export const createAiGenerationTask = params => createRawImageTask(params)

// 注意透传 config：否则通过别名调用时 { silent: true } 会丢失，
// 轮询失败又会弹出全局错误弹窗
export const getAiGenerationTaskStatus = (taskId, config) => getRawTaskStatus(taskId, config)

export const getAiCreationHistory = ({ userId, page = 1 }) => {
  return http.get('/v3/ai/userGeneratedImagesHistory', { userId, page })
}

// 获取角色礼物列表
export const getCharacterGiftsList = async(gender) => {
  return http.get(`/v3/ai/gifts`, {
    gender
  })

}

// 判断用户是否有足够的砖石送出礼物
export const hasEnoughGemsToSendGift = async(userId, giftId, count) => {
  return http.post('/v3/ai/sendGift', {
    userId,
    giftId,
    count
  })
}

// 获取角色语言信息
export const controlChatLanguage = async(action, userId, conversation, language, isGlobal) => {
  const baseUrl = "/v3/ai/chatLanguage"
  let res

  if (action == "set" && language && language.trim().length > 0) {
    res = http.post(baseUrl, {
      action,
      userId,
      conversation,
      language,
      isGlobal: isGlobal || false
    })
  } else {
    res = http.post(baseUrl, {
      action,
      userId,
      conversation
    })
  }

  return res
}

//加密货币付款
export const cryptoPay = async(userId, product) => {
  return http.post('/v3/ai/pay', {
    userId,
    product,
    web3: true
  })
}

export const trackEvents = async(events) => {
  const userAgent = typeof navigator === 'undefined' ? '' : navigator.userAgent
  const timezone = 'UTC' + new Date().getTimezoneOffset() / -60

  events.forEach((event) => {
    Object.keys(event).forEach((key) => {
      if (!event[key] || typeof event[key] !== 'object') {
        event[key] = {}
      }
      event[key].user_agent = userAgent
      event[key].timezone = timezone
    })
  })
  return http.post('/v3/ai/events', events)
}
export const trackEvent = async(event) => trackEvents([event])

//点赞
export const like = async(params) => {
  return http.post('/v3/ai/like', {
    ...params
  })
}

//收藏
export const favorite = async(params) => {
  return http.post('/v3/ai/favorite', {
    ...params
  })
}

//取消点赞
export const unlike = async(params) => {
  return http.post('/v3/ai/unlike', {
    ...params
  })
}

//取消收藏
export const unfavorite = async(params) => {
  return http.post('/v3/ai/unfavorite', {
    ...params
  })
}

//关注创作者（followerId 传来源角色 id，followeeId 传创作者 user_id）
export const follow = async(params) => {
  return http.post('/v3/ai/follow', {
    ...params
  })
}

//取消关注创作者
export const unfollow = async(params) => {
  return http.post('/v3/ai/unfollow', {
    ...params
  })
}

//获取角色主页图片
export const generateImage = async(params) => {
  return http.get('/v3/ai/quickGenerateimageTemplates', {
    ...params
  })
}

//获取角色主页视频
export const generateVideo = async(params) => {
  return http.get('/v3/ai/createdTemplates', {
    ...params
  })
}

//生成角色主页图片和视频
export const generateCharacterImage = async(params) => {
  return http.post('/v3/ai/createGenerateImageTask', {
    ...params
  })
}

//删除角色主页生成的图片或者视频
export const deleteGenerateMedia = async(params) => {
  return http.post('/v3/ai/deleteAIGenMedia', {
    ...params
  })
}

//聊天页面单条消息撤回
export const recallMessage = async(params) => {
  return http.delete('/v3/ai/deleteMessages', { data: { ...params } })
}

// feedback发送消息
export const sendFeedbackMessage = async(params) => {
  return http.post('/v2/api/create', {
    ...params
  })
}

//获取feedback消息列表
export const getFeedbackMessageList = async(params) => {
  return http.get('/v2/api/feedbackbyname', {
    ...params
  })
}

//单条消息的聊天激励
export const claimMessageReward = async(params) => {
  return http.post('/v3/ai/claimMessageReward', {
    ...params
  })
}

//获取聊天激励状态
export const getMessageReward = async(params) => {
  return http.get('/v3/ai/claimMessageReward', {
    ...params
  })
}

//邀请好友获取奖励
export const getInviteReward = async(params) => {
  return http.post('/v3/ai/referral/info', {
    ...params
  })
}

//输入邀请码获取奖励
export const claimInviteReward = async(params, config = {}) => {
  return http.post('/v3/ai/referral/redeem', {
    ...params
  }, config)
}

//获取社群的提交记录
export const getSocialSubmission = async(params) => {
  return http.get('/v3/ai/social-promotion/status', {
    ...params
  })
}

//提交社群的创作
export const submitSocialCreation = async(params) => {
  return http.post('/v3/ai/social-promotion/submissions', {
    ...params
  })
}



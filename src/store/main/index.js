import { defineStore } from 'pinia'
import pinia from '@/store'
import { getUserInfo, getUserHistory } from '@/utils/api'
import { applyPendingSubscription } from '@/utils/pendingSubscription'

// 请求去重用的运行时句柄。刻意放在 state 外面：
// main 这个 store 会被整体持久化（store/index.js 里 JSON.stringify(state) 写进 IndexedDB），
// 而 Promise 序列化后是 {} —— 刷新页面 hydrate 回来后它是个「真值」，
// 于是 requestUserInfo / queryUserHistory 永远命中「复用已有请求」分支直接返回，
// 再也不发请求，而且 finally 也永远轮不到执行，等于永久卡死。
// 表现就是：宝石详情的流水停在登录时那一次快照，之后新消费都不进来；
// 用户信息同样不再刷新，余额也跟着冻住。
let userRequestPromise = null
let userHistoryRequestPromise = null

// 余额来自后端，充值加赠/加成后偶尔会带浮点尾数（实测出现过 220.000000000000003）。
// gems 本身是整数单位，入 store 前统一取整：顶栏、商店读的都是这份 user，
// 这样不用在各处模板里各写一遍格式化；顺带也避免「0.0000001 颗宝石 > 0」这种边界判断。
const normalizeUserGems = (userData) => {
  if (!userData || typeof userData !== 'object') return userData
  const gems = Number(userData.gems)
  if (Number.isFinite(gems)) userData.gems = Math.round(gems)
  return userData
}

const userMainStoreHook = defineStore('main', {
  state: () => ({
    user: null, // 用户信息
    showClaimData: {
      show: false,
      time: null
    },
    subscription: [], // 订阅项
    purchase: [], // 购买项
    skuList: [], // 商品是否付费列表
    gemHistory: [], // 消费记录
    cachedViews: [], // 缓存的路由
    storySceneSessionStack: [],
    storySceneReturnTo: '',
    storyFeedReturnTo: '',
    storyReturnCharacter: null,
    storyReturnExcludedCharacterId: ''
  }),
  actions: {
    setStorySceneReturnTo(path) {
      this.storySceneReturnTo = String(path || '')
    },
    clearStorySceneReturnTo() {
      this.storySceneReturnTo = ''
    },
    setStoryFeedReturnTo(path) {
      this.storyFeedReturnTo = String(path || '')
    },
    consumeStoryFeedReturnTo() {
      const path = this.storyFeedReturnTo
      this.storyFeedReturnTo = ''
      return path
    },
    clearStoryFeedReturnTo() {
      this.storyFeedReturnTo = ''
    },
    setStoryReturnCharacter(character) {
      this.storyReturnCharacter = character ? { ...character } : null
    },
    consumeStoryReturnCharacter() {
      const character = this.storyReturnCharacter
      this.storyReturnCharacter = null
      return character
    },
    setStoryReturnExcludedCharacter(characterId) {
      this.storyReturnExcludedCharacterId = String(characterId || '')
    },
    consumeStoryReturnExcludedCharacter() {
      const characterId = this.storyReturnExcludedCharacterId
      this.storyReturnExcludedCharacterId = ''
      return characterId
    },
    // 进入界面 2 时记录最近 3 个故事，A → B → C → D 后为 B/C/D。
    touchStorySceneSession(sessionId) {
      if (!sessionId) return
      this.storySceneSessionStack = [
        ...this.storySceneSessionStack.filter(item => item !== sessionId),
        sessionId
      ].slice(-3)
    },
    // 当前故事返回时从链尾移除，并返回剩余链尾；没有剩余就回界面 1。
    popStorySceneSession(sessionId) {
      const stack = this.storySceneSessionStack.filter(item => item !== sessionId)
      this.storySceneSessionStack = stack
      return stack[stack.length - 1] || ''
    },
    resetStorySceneSessions() {
      this.storySceneSessionStack = []
      this.storySceneReturnTo = ''
      this.storyReturnCharacter = null
      this.storyReturnExcludedCharacterId = ''
    },
    // updateSubscription(data) {

    // },
    // updatePurchase(data) {

    // },
    // 初始游客id
    async initUser() {
      if (this.user) {
        return this.updateUser()
      }

      try {
        const userId = localStorage.getItem('currentUserId')
        console.log('initUser getUser userId:', userId)
        const data = userId ? { userId: userId } : {}
        const res = await this.requestUserInfo(data)
        console.log('initUser getUser res:', res)
      } catch (error) {
        console.error('initUser getUser error :', error)
      }
    },
    // 统一用户信息请求，避免同一时刻重复拉取
    async requestUserInfo(data = {}) {
      if (userRequestPromise) {
        return userRequestPromise
      }

      userRequestPromise = getUserInfo(data)
        .then((res) => {
          // 支付成功后 userinfo.product 可能还没落库：用本地待确认订阅先顶一会儿
          this.user = normalizeUserGems(applyPendingSubscription(res))
          return this.user
        })
        .finally(() => {
          userRequestPromise = null
        })

      return userRequestPromise
    },
    // 更新用户信息
    async updateUser() {
      try {
        if (!this.user) {
          return
        }
        const res = await this.requestUserInfo({
          userId: this.user.user_id
        })
        console.log('updateUser getUser res:', res)
      } catch (error) {
        console.error('updateUser getUser error :', error)
      }
    },
    // 查询钻石记录
    async queryUserHistory() {
      const userId = this.user?.user_id
      if (!userId) {
        return
      }

      if (userHistoryRequestPromise) {
        return userHistoryRequestPromise
      }

      try {
        userHistoryRequestPromise = getUserHistory({
          userId
        }).then((res) => {
          if (Array.isArray(res) && res.length > 0) {
            this.gemHistory = res
          }
          return res
        })

        return await userHistoryRequestPromise
      } catch (error) {
        console.error('UserHistory 请求失败:', error)
      } finally {
        userHistoryRequestPromise = null
      }
    },
    // 登录，这里的代码是登录后时才把 userId 存储到 localStorage 中，避免游客模式下的 userId 被覆盖
    async loginUser(userId) {
      try {
        const normalizedUserId = String(userId || '')
        if (!normalizedUserId) {
          return
        }
        this.resetStorySceneSessions()
        localStorage.setItem('currentUserId', normalizedUserId) // 登录回跳后立即落库 userId

        const res = await getUserInfo({
          userId: normalizedUserId
        })
        this.user = normalizeUserGems(res)
        console.log('loginUser getUser res:', res)
      } catch (error) {
        console.error('loginUser getUser error :', error)
      }
    },
    // 退出登录
    async logOutUser() {
      try {
        this.user = null
        localStorage.removeItem('currentUserId') // 移除存储的 userId
        this.gemHistory = []
        this.resetStorySceneSessions()

        // 退出后跳到站点根路径；在 history 模式下由前端路由再重定向到 /home。
        // 这样在本地静态服务器未配置 SPA fallback 时也不会直接命中 /home 404。
        const cleanRootUrl = `${window.location.origin}/`
        window.location.replace(cleanRootUrl)
      } catch (error) {
        console.error('getUser error :', error)
      }
    }
  },

  getters: {}
  // persist: true
})

export function useMainStore() {
  return userMainStoreHook(pinia)
}

import { defineStore } from 'pinia'
import pinia from '@/store'
import { getUserInfo, getUserHistory } from '@/utils/api'

// 请求去重用的运行时句柄。刻意放在 state 外面：
// main 这个 store 会被整体持久化（store/index.js 里 JSON.stringify(state) 写进 IndexedDB），
// 而 Promise 序列化后是 {} —— 刷新页面 hydrate 回来后它是个「真值」，
// 于是 requestUserInfo / queryUserHistory 永远命中「复用已有请求」分支直接返回，
// 再也不发请求，而且 finally 也永远轮不到执行，等于永久卡死。
// 表现就是：宝石详情的流水停在登录时那一次快照，之后新消费都不进来；
// 用户信息同样不再刷新，余额也跟着冻住。
let userRequestPromise = null
let userHistoryRequestPromise = null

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
    cachedViews: [] // 缓存的路由
  }),
  actions: {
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
          this.user = res
          return res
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
      // ⚠️ 临时排查日志：下面每个提前 return 的分支都打了日志，
      // 排查完连同这几条一起删掉。
      console.log('[宝石详情] ③ queryUserHistory 被调用，userId =', userId)
      if (!userId) {
        console.warn('[宝石详情] ③-失败 拿不到 userId，直接返回，不会发请求。user =', this.user)
        return
      }

      if (userHistoryRequestPromise) {
        console.log('[宝石详情] ③-复用 已有在途请求，不再发新请求')
        return userHistoryRequestPromise
      }

      try {
        console.log('[宝石详情] ④ 发起 POST /v3/ai/userHistory')
        userHistoryRequestPromise = getUserHistory({
          userId
        }).then((res) => {
          console.log('[宝石详情] ⑤ 响应回来了，条数 =', Array.isArray(res) ? res.length : res)
          if (Array.isArray(res) && res.length > 0) {
            this.gemHistory = res
          }
          return res
        })

        return await userHistoryRequestPromise
      } catch (error) {
        console.error('[宝石详情] ⑤-失败 UserHistory 请求失败:', error)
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
        localStorage.setItem('currentUserId', normalizedUserId) // 登录回跳后立即落库 userId

        const res = await getUserInfo({
          userId: normalizedUserId
        })
        this.user = res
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

        // 退出后跳到站点根路径；在 history 模式下由前端路由再重定向到 /home。
        // 这样在本地静态服务器未配置 SPA fallback 时也不会直接命中 /home 404。
        const cleanRootUrl = `${window.location.origin}/`
        window.location.replace(cleanRootUrl)
      } catch (error) {
        console.error('getUser error :', error)
      }
    }
  },

  getters: {},
  // persist: true
})

export function useMainStore() {
  return userMainStoreHook(pinia)
}

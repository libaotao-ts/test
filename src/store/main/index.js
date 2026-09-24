import { defineStore } from 'pinia'
import pinia from '@/store'
import { getUserInfo, getUserHistory } from '@/utils/api'

const userMainStoreHook = defineStore('main', {
  state: () => ({
    user: null, // 用户信息
    userRequestPromise: null, // 用户信息请求去重
    userHistoryRequestPromise: null, // 历史记录请求去重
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
      if (this.userRequestPromise) {
        return this.userRequestPromise
      }

      this.userRequestPromise = getUserInfo(data)
        .then((res) => {
          this.user = res
          return res
        })
        .finally(() => {
          this.userRequestPromise = null
        })

      return this.userRequestPromise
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

      if (this.userHistoryRequestPromise) {
        return this.userHistoryRequestPromise
      }

      try {
        this.userHistoryRequestPromise = getUserHistory({
          userId
        }).then((res) => {
          if (Array.isArray(res) && res.length > 0) {
            this.gemHistory = res
          }
          return res
        })

        return await this.userHistoryRequestPromise
      } catch (error) {
        console.error('UserHistory 请求失败:', error)
      } finally {
        this.userHistoryRequestPromise = null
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

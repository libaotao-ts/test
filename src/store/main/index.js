import { defineStore } from 'pinia';
import pinia from "@/store";
import { getUserInfo, getUserHistory } from '@/utils/api'

const userMainStoreHook = defineStore('main', {
    state: () => ({
        user: null, // 用户信息
        showClaimData: {
            show: false,
            time: null,
        },
        subscription: [], // 订阅项
        purchase: [], // 购买项
        skuList: [], // 商品是否付费列表
        gemHistory: [], // 消费记录
        cachedViews: [], // 缓存的路由
    }),
    actions: {
        updateSubscription(data) {

        },
        updatePurchase(data) {

        },
        // 初始游客id
        async initUser() {
            if (!this.user) {
                try {
                    const res = await getUserInfo({})
                    this.user = res;
                    console.log('getUser res:', res);
                } catch (error) {
                    console.error('getUser error :', error);
                }
            } else {
                this.updateUser()
            }
        },
        // 更新用户信息
        async updateUser() {
            try {
                const res = await getUserInfo({
                    userId: this.user.user_id
                })
                this.user = res;
                console.log('getUser res:', res);
            } catch (error) {
                console.error('getUser error :', error);
            }
        },
        // 查询钻石记录
        async queryUserHistory() {
            try {
                const res = await getUserHistory({
                    userId: this.user.user_id,
                })
                if (Array.isArray(res) && res.length > 0) {
                    this.gemHistory = res
                }
            } catch (error) {
                console.error('UserHistory 请求失败:', error);
            }
        },
        // 登录
        async loginUser(userId) {
            try {
                const res = await getUserInfo({
                    userId: userId
                })
                this.user = res;
                console.log('getUser res:', res);
            } catch (error) {
                console.error('getUser error :', error);
            }
        },
        // 退出登录
        async logOutUser() {
            try {
                this.user = null;
                await this.initUser();
                this.gemHistory = [];
                window.location.hash = '';  // 清空当前 Hash
                window.location.href = window.location.origin + '/';
                window.location.reload(true);
            } catch (error) {
                console.error('getUser error :', error);
            }
        },
        // 添加缓存路由
        addView(name) {
            if (!this.cachedViews.includes(name)) this.cachedViews.push(name);
        }
    },

    getters: {},
    persist: true,
})

export function useMainStore() {
    return userMainStoreHook(pinia);
}

import { defineStore } from 'pinia';
import pinia from "@/store";

// 非持久化
const settingStoreHook = defineStore('not-persist', {
    state: () => ({
        hasError: false,
        showBenefits: false,
        showChatGroup: true,
        showLogin: false,
        showGemsMessage: false,
        showGemsDialog: false,
        showGetGems: false,
        gemsCount: 0,
        cachedViews: [], // 缓存的路由
    }),

    actions: {
        // 添加缓存路由
        addView(name) {
            if (!this.cachedViews.includes(name)) this.cachedViews.push(name);
        }
    },

    getters: {},
})

export function settingStore() {
    return settingStoreHook(pinia);
}

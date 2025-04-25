import { defineStore } from 'pinia';
import pinia from "@/store";

// 非持久化
const settingStoreHook = defineStore('not-persist', {
    state: () => ({
        hasError: false,
        showBenefits: false,
        showChatGroup: true,
        showChatRight: true,
        showLogin: false,
        showGemsMessage: false,
        showGemsDialog: false,
        showGetGems: false,
        gemsCount: 0,
    }),

    actions: {
        
    },

    getters: {},
})

export function settingStore() {
    return settingStoreHook(pinia);
}

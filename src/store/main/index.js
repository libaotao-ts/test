import { defineStore } from 'pinia';
import pinia from "@/store";
import { update } from 'lodash-es';

const userMainStoreHook = defineStore('main', {
    state: () => ({
        coins: 6,
        showClaimData: {
            show: false,
            time: null,
        },
        subscription: [], // 订阅项
        purchase: [], // 购买项
    }),

    actions: {
        addCoins() {
            this.coins++;
        },
        updateSubscription(data) {

        },
        updatePurchase(data) {

        },
    },

    getters: {},
    persist: true,
})

export function useMainStore() {
    return userMainStoreHook(pinia);
}

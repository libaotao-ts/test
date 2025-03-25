import { defineStore } from 'pinia';
import pinia from "@/store";

const userMainStoreHook = defineStore('main', {
    state: () => ({
        coins: 6,
        showClaimData: {
            show: false,
            time: null,
        },
    }),

    actions: {
        addCoins() {
            this.coins++;
        },
    },

    getters: {},
    persist: true,
})

export function useMainStore() {
    return userMainStoreHook(pinia);
}

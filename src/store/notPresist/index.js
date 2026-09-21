import { defineStore } from 'pinia'
import pinia from '@/store'

// 非持久化
const settingStoreHook = defineStore('not-persist', {
  state: () => ({
    hasError: false,
    showBenefits: false,
    showCheckIn: false,
    showChatGroup: true,
    // 手机端会话列表以浮层形式打开的状态（桌面端不使用）
    mobileChatGroupOpen: false,
    showChatRight: true,
    showLogin: false,
    showGemsDialog: false,
    showGetGems: false,
    rewardGemsCount: 0,
    appDev: '', // app1: PC  app2: 手机, app3: 平板，
    unlockPhotoDialogModel: {
      unlockTargetType: '', // character: 角色, photo: 照片
      coverImg: '',
      targetSku: '',
      allSku: [],
      needPayGems: 0,
      showFlag: false
    }
  }),

  actions: {},

  getters: {}
})

export function settingStore() {
  return settingStoreHook(pinia)
}

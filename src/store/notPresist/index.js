import { defineStore } from 'pinia'
import pinia from '@/store'

// 非持久化
const settingStoreHook = defineStore('not-persist', {
  state: () => ({
    hasError: false,
    showBenefits: false,
    showAgeGate: false,
    showCheckIn: false,
    showChatGroup: true,
    // 手机端会话列表以浮层形式打开的状态（桌面端不使用）
    mobileChatGroupOpen: false,
    showChatRight: false,
    showLogin: false,
    showGemsDialog: false,
    showGetGems: false,
    showPersonaCreate: false,
    personaDialogMode: 'persona', // 'choice' | 'persona' | 'nickname' | 'profile'
    personaDialogSource: 'first-open', // 'first-open' | 'chat' | 'chat-profile'
    personaDialogName: '',
    pendingChatCharacterId: '',
    // 剧场入口前置校验：没昵称时记下要进入的角色，设置完昵称后自动续跳
    pendingStoryCharacter: null,
    pendingStoryCharacterId: '',
    pendingStoryEntryOwner: '', // 'feed' | 'setup'
    personaNicknameSavedAt: 0, // 昵称提交成功的时间戳，剧场入口监听它续跳
    // 从剧场设置页去创建人设：记住会话 id，返回时重新打开设置页（停在 Settings）
    storySettingsResumeSessionId: '',
    sidebarDialogOpen: false, // 侧边栏内弹出的确认框是否打开（打开时不自动收起侧边栏）
    rewardGemsCount: 0,
    appDev: '', // app1: PC  app2: 手机, app3: 平板，
    unlockPhotoDialogModel: {
      unlockTargetType: '', // character: 角色, photo: 照片
      coverImg: '',
      targetSku: '',
      allSku: [],
      needPayGems: 0,
      showFlag: false
    },
    // 故事模式：设定弹窗拿到会话后，把渲染场景页要用的东西一次性带过去。
    // 刻意不进 chatArr（现有聊天页没有拉历史消息的接口，storymode 会话能否
    // 在聊天页里继续发消息也没验证过），所以代价是刷新页面会丢，见 StoryScene.vue 的兜底。
    storyScene: {
      character: null, // 角色对象（randomCharacters 返回的那一份）
      conversation: '', // 后端返回的会话 id
      topic: [], // 灵感回复，本轮不渲染，先存着
      opening: null // 开场白 message 对象 { id, content, ts }
    },
    // 从「其他故事」切换时先把目标完整记录交给新的剧场实例，
    // 避免路由切换后再等待 IndexedDB 读取，期间出现旧画面/空白闪烁。
    storyScenePendingRecord: null
  }),

  actions: {},

  getters: {}
})

export function settingStore() {
  return settingStoreHook(pinia)
}

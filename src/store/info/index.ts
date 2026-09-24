import pinia from '@/store'
import { defineStore } from 'pinia'
// import { unlockAllPhoto } from '@/utils/api'
import type { Chat, MessageType1, MessageType2 } from '@/definition/chat'
import { cloneDeep } from 'lodash-es'

// @ts-expect-error pinia persist参数typescript不识别，之后加
const characterInfoHook = defineStore('info', {
  state: () => ({
    chatArr: [], // 所有聊天会话历史数组
    pinnedConversationIds: [] as string[], // 置顶对话ID数组
    curConversationId: '' as string, // 当前正在看那个对话ID
    inspirationAutoReply: {
      data: []
    }, // 灵感回复
    model: '',
    searchHistory: [], // 搜索历史
    cloneData: {}, // 创建oc数据
    curClone: null as any, // create-clone页面当前展示的角色数据
    ocArr: [] as any[], // create-clone页面可克隆的角色列表
    pendingCharacterForRole: null as any // 角色详情页待展示的临时角色信息（已预请求）
  }),

  getters: {
    character: (state: any) => {
      return (
        state.chatArr.find((item) => item.init.conversation === state.curConversationId)?.info ?? {}
      )
    },
    chat: (state: any) => {
      return state.chatArr.find((item) => item.init.conversation === state.curConversationId) ?? {}
    }
  },

  actions: {
    setCurConversation(conversationId: string) {
      const exists = this.chatArr.find((item) => item.init.conversation === conversationId)
      if (!exists) {
        console.warn('conversation not found:', conversationId)
        return
      }
      this.curConversationId = conversationId
    },
    addChat(newChat: Chat) {
      this.chatArr.unshift(newChat)
      this.curConversationId = newChat.init.conversation
      this.inspirationAutoReply.data = newChat.init.topic
    },
    updateChat(newChat: Chat, conversationId: string) {
      const target = this.chatArr.find((item) => item.init.conversation === conversationId)
      if (target) {
        target.init.messageNew = newChat
      }
    },
    changeChat(conversationId: string, refreshInspirationAutoReply = true) {
      this.setCurConversation(conversationId)
      if (refreshInspirationAutoReply) {
        this.inspirationAutoReply.data = []
      }
    },
    searchChangeChat(conversationId: string) {
      const exists = this.chatArr.find((item) => item.init.conversation === conversationId)
      if (exists) {
        this.changeChat(conversationId)
      }
    },
    moveConversationToFirst(conversationId: string) {
      const index = this.chatArr.findIndex((item) => item.init.conversation === conversationId)
      if (index !== -1) {
        const [item] = this.chatArr.splice(index, 1)
        this.chatArr.unshift(item)
        this.curConversationId = item.init.conversation
      }
    },
    removeChat(conversationId: string) {
      const index = this.chatArr.findIndex((item) => item.init.conversation === conversationId)
      if (index !== -1) {
        this.chatArr.splice(index, 1)
        this.unpinChat(conversationId)
        if (conversationId === this.curConversationId) {
          this.curConversationId = this.chatArr[0]?.init.conversation ?? ''
        }
      }
    },
    // 置顶对话
    pinChat(conversationId: string) {
      if (!conversationId || this.pinnedConversationIds.includes(conversationId)) return
      this.pinnedConversationIds.unshift(conversationId)
    },
    // 取消置顶对话
    unpinChat(conversationId: string) {
      const index = this.pinnedConversationIds.indexOf(conversationId)
      if (index !== -1) {
        this.pinnedConversationIds.splice(index, 1)
      }
    },
    // 切换置顶状态
    togglePinChat(conversationId: string) {
      if (this.pinnedConversationIds.includes(conversationId)) {
        this.unpinChat(conversationId)
      } else {
        this.pinChat(conversationId)
      }
    },
    clearChat() {
      this.chatArr = []
      this.pinnedConversationIds = []
      this.curConversationId = ''
      this.inspirationAutoReply.data = []
    },
    addMessage(message: MessageType1 | MessageType2, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.messages.push(message)
      }
    },
    // 根据索引删除message的某一项
    removeMessageByIndex(index: number, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.messages.splice(index, 1)
      }
    },
    // 更改最后一条消息的属性
    updateLastMessage(data: any, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        const index = target.messages.length - 1
        if (index !== -1) {
          target.messages[index] = {
           ...target.messages[index],
           ...data
          }
        }
      }
    },
    // 根据conversationId修改当前对话某些字段信息
    updateCharacterMessage(data: any, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.messages = data
      }
    },
    removeMessage(conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.messages.pop()
      }
    },
    // 清空对话历史, 重新开始对话 (每个角色仅有一个对话实例)
    restartMessage(conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.messages = []
        target.ts = Date.now()
      }
    },
    unlockOnePhoto(data: any, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        const i = target.info.photos.findIndex((item) => item.sku === data.sku)
        if (i !== -1) {
          // 创建新对象确保响应式更新
          target.info.photos[i] = {
            ...target.info.photos[i],
            large: data.large,
            small: data.small
          }
        }
      }
    },
    // 聊天图片解锁
    unlockChatPhoto(data: any) {
      // 从this.chatArr中找到sku对应的图片，解锁
      const target = this.chatArr.find((item) => item.init.conversation === this.curConversationId)
      // console.log('unlockChatPhoto', data, target)
      if (target) {
        const index = target.messages.findIndex((t: any) => t?.sku == data?.sku)
        if (index != -1) {
          // 创建新对象确保响应式更新
          target.messages[index] = {
            ...target.messages[index],
            image: data.large,
            paid: true
          }
        }
      }
    },
    unlockAllPhoto(data: any, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.info.photos = data
      }
    },
    // 从角色相簿删除一张照片（按 sku 匹配，用户生成照片无 sku 时按 large 匹配）
    removePhoto(photo: any, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target && Array.isArray(target.info?.photos)) {
        target.info.photos = target.info.photos.filter((p: any) => {
          if (photo?.sku !== null && photo?.sku !== undefined) {
            return p.sku !== photo.sku
          }
          return p.large !== photo.large
        })
      }
    },
    updateCharacterInfo(data: any, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.info.user_role.name = data.name
        target.info.user_role.gender = data.gender
        target.info.user_role.persona = data.persona
      }
    },
    // 更新角色头像/封面等图片 URL（用于 URL 过期后刷新）
    // conversationId 可以是 conversation ID 或 character UUID，两者都会匹配
    updateCharacterImages(data: { avatar?: string; cover?: string; photos?: any[] }, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) =>
        item.init.conversation === id || item.info?.uuid === id
      )
      if (target) {
        if (data.avatar) target.info.avatar = data.avatar
        if (data.cover) target.info.cover = data.cover
        if (data.photos) target.info.photos = data.photos
      }
    },
    // 用最新的角色数据覆盖本地会话里的角色信息（编辑角色后同步聊天页展示）
    // characterUuid 为该角色的 uuid
    updateChatCharacterInfo(info: any, characterUuid = '') {
      if (!characterUuid || !info) return
      const target = this.chatArr.find((item) => item.info?.uuid === characterUuid)
      if (target) {
        // 用新对象合并，避免外部仍持有旧的引用导致不更新
        target.info = { ...target.info, ...info }
      }
    },
    // 新增搜索历史
    addSearchHistory(data: any) {
      const index = this.searchHistory.findIndex((item) => item === data)
      if (index === -1) {
        this.searchHistory.unshift(data)
      } else {
        this.searchHistory.splice(index, 1)
        this.searchHistory.unshift(data)
      }
    },
    // 删除搜索历史
    removeSearchHistory(data: any) {
      const index = this.searchHistory.findIndex((item) => item === data)
      if (index !== -1) {
        this.searchHistory.splice(index, 1)
      }
    },
    // 清除搜索历史
    clearSearchHistory() {
      this.searchHistory = []
    },
    // 创建oc数据缓存
    setCloneData(data: any) {
      const copied = cloneDeep(data)
      this.cloneData = copied
    },
    //清除数据
    async clearData(){
      try{
        this.chatArr = [];
        this.pinnedConversationIds = [];
        this.curConversationId = '';
        this.inspirationAutoReply = { data: [] };
        this.model = '';
        this.searchHistory = [];
        this.cloneData = {};
      }catch(err){
        console.log('clearData error',err);
      }
    }
  },
  // persist: true
})

// 导出 store 类型
export type CharacterInfoStore = ReturnType<typeof characterInfoHook>

export function useCharacterInfo(): CharacterInfoStore {
  return characterInfoHook(pinia)
}

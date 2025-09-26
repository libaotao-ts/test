import pinia from '@/store'
import { defineStore } from 'pinia'
// import { unlockAllPhoto } from '@/utils/api'
import { cloneDeep } from 'lodash-es'
import type { Chat, MessageType1, MessageType2 } from '@/definition/chat'

// @ts-expect-error pinia persist参数typescript不识别，之后加
const characterInfoHook = defineStore('info', {
  state: () => ({
    chatArr: [],  // 聊天对话历史数组
    curConversationIx: 0,  // 当前对话数据索引
    inspirationAutoReply: {
      data: []
    }, // 灵感回复
    model: '',
    searchHistory: [], // 搜索历史
    cloneData: {} // 创建oc数据
  }),

  getters: {
    character: (state: any) => state.chatArr[state.curConversationIx]?.info ?? {},
    chat: (state: any) => state.chatArr[state.curConversationIx] ?? {}
  },

  actions: {
    setCurConversationIx(index: number) {
      if (index < 0 || index >= this.chatArr.length) {
        console.warn('curConversationIx out of range')
        return
      }
      this.curConversationIx = index
    },
    addChat(newChat: Chat) {
      this.chatArr.unshift(newChat)
      this.curConversationIx++
      this.inspirationAutoReply.data = newChat.init.topic
    },
    updataChat(newChat: Chat, index: number) {
      const targetChat = this.chatArr[index];
      if (targetChat) {
        targetChat.init.message = newChat;
      }
    },
    changeChat(index: number = -1, refreshInspirationAutoReply: boolean = true) {
      this.setCurConversationIx(index)
      if (refreshInspirationAutoReply) {
        this.inspirationAutoReply.data = []
      }
    },
    searchChangeChat(conversation: string) {
      const index = this.chatArr.findIndex(item => item.init.conversation == conversation)
      if (index !== -1) {
        this.changeChat(index)
      }
    },
    moveConversationToFirst(targetConversation) {
      // 找到目标项的索引
      const index = this.chatArr.findIndex(item => item.init.conversation == targetConversation)

      if (index !== -1) {
        // 将找到的项移到数组第一项
        const [item] = this.chatArr.splice(index, 1)
        this.chatArr.unshift(item)
        this.curConversationIx = 0
      }
    },
    removeChat(index: number) {
      if (index < 0 || index >= this.chatArr.length) {
        console.warn('curConversationIx out of range')
        return
      }
      this.chatArr.splice(index, 1)
      // 如果删除的聊天在当前聊天之前，则当前聊天索引减一
      if (0 < this.curConversationIx && index <= this.curConversationIx) {
        this.changeChat(this.curConversationIx - 1)
      }
      if (this.curConversationIx === 0) {
        this.inspirationAutoReply.data = []
      }
    },
    clearChat() {
      this.chatArr = []
      this.curConversationIx = -1
      this.inspirationAutoReply.data = []
    },
    addMessage(message: MessageType1 | MessageType2, index = -1) {
      const toIndex = index !== -1 ? index : this.curConversationIx
      if (toIndex !== -1) {
        this.chatArr[toIndex].messages.push(message)
      }
    },
    removeMessage(index = -1) {
      const toIndex = index !== -1 ? index : this.curConversationIx
      if (toIndex !== -1) {
        this.chatArr[toIndex].messages.pop()
      }
    },
    // 清空对话历史, 重新开始对话 (每个角色仅有一个对话实例)
    restartMessage(index = -1) {
      const toIndex = index !== -1 ? index : this.curConversationIx
      if (toIndex !== -1) {
        this.chatArr[toIndex].messages = []
        this.chatArr[toIndex].ts = Date.now()
      }
    },
    unlockOnePhoto(data: any, index = -1) {
      const toIndex = index !== -1 ? index : this.curConversationIx
      if (toIndex !== -1) {
        const i = this.chatArr[toIndex].info.photos.findIndex(item => item.sku === data.sku)
        if (i !== -1) {
          this.chatArr[toIndex].info.photos[i].large = data.large
          this.chatArr[toIndex].info.photos[i].small = data.small
        }
      }
    },
    // 聊天图片解锁
    unlockChatPhoto(data: any) {
      // 从this.chatArr中找到sku对应的图片，解锁
      const currentChat = this.chatArr[this.curConversationIx]
      const index = currentChat.messages.findIndex((t: any) => t?.sku == data?.sku)
      if (index != -1) {
        currentChat.messages[index].image = data.large
        currentChat.messages[index].paid = true
      }
    },
    unlockAllPhoto(data: any, index = -1) {
      const toIndex = index !== -1 ? index : this.curConversationIx
      if (toIndex !== -1) {
        this.chatArr[toIndex].info.photos = data
      }
    },
    updateCharacterInfo(data: any, index = -1) {
      const toIndex = index !== -1 ? index : this.curConversationIx
      if (toIndex !== -1) {
        this.chatArr[toIndex].info.user_role.name = data.name
        this.chatArr[toIndex].info.user_role.gender = data.gender
        this.chatArr[toIndex].info.user_role.persona = data.persona
      }
    },
    // 新增搜索历史
    addSearchHistory(data: any) {
      const index = this.searchHistory.findIndex(item => item === data)
      if (index === -1) {
        this.searchHistory.unshift(data)
      } else {
        this.searchHistory.splice(index, 1)
        this.searchHistory.unshift(data)
      }
    },
    // 删除搜索历史
    removeSearchHistory(data: any) {
      const index = this.searchHistory.findIndex(item => item === data)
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
    }
  },
  persist: true
})

// 导出 store 类型
export type CharacterInfoStore = ReturnType<typeof characterInfoHook>

export function useCharacterInfo(): CharacterInfoStore {
  return characterInfoHook(pinia)
}

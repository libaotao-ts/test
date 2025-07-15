import pinia from '@/store'
import { defineStore } from 'pinia'
// import { unlockAllPhoto } from '@/utils/api'
import { cloneDeep } from 'lodash-es'

const characterInfoHook = defineStore('info', {
  state: () => ({
    inspirationAutoReply: {
      data: []
    }, // 灵感回复
    character: {},  // 对话角色数据
    curConversationIx: 0,  // 当前对话数据索引
    chat: {},  // 当前聊天的对话数据
    chatArr: [],  // 聊天对话历史数组
    model: '',
    searchHistory: [], // 搜索历史
    cloneData: {} // 创建oc数据
  }),

  actions: {
    setCharacter(character) {
      this.character = character
    },
    addChat(data) {
      this.chatArr.unshift(data)
      this.curConversationIx++
    },
    changeChat(chat, index = -1) {
      this.chat = chat
      if (index > -1
        && index < this.chatArr.length
        && this.chatArr[index].info.uuid === chat.info.uuid
      ) {
        this.curConversationIx = index
      }
    },
    removeChat(index) {
      this.chatArr.splice(index, 1)
      this.chat = {}
      // 如果删除的聊天在当前聊天之前，则当前聊天索引减一
      if (index < this.curConversationIx) {
        this.curConversationIx--
      }
    },
    clearChat() {
      this.chatArr = []
      this.chat = {}
      this.character = {}
      this.inspirationAutoReply.data = []
      this.curConversationIx = 0
    },
    addMessage(data, index = -1) {
      const toIndex = index !== -1 ? index : this.curConversationIx
      if (toIndex !== -1) {
        this.chatArr[toIndex].messages.push(data)
        this.chat = this.chatArr[toIndex]
      }
    },
    removeMessage(index = -1) {
      const toIndex = index !== -1 ? index : this.curConversationIx
      if (toIndex !== -1) {
        this.chatArr[toIndex].messages.pop()
        this.chat = this.chatArr[toIndex]
      }
    },
    // 清空对话历史, 重新开始对话 (每个角色仅有一个对话实例)
    restartMessage(index = -1) {
      const toIndex = index !== -1 ? index : this.curConversationIx
      if (toIndex !== -1) {
        this.chatArr[toIndex].messages = []
        this.chatArr[toIndex].ts = Date.now()
        this.chat = this.chatArr[toIndex]
      }
    },
    unlockOnePhoto(data, index = -1) {
      const toIndex = index !== -1 ? index : this.curConversationIx
      if (toIndex !== -1) {
        const i = this.chatArr[toIndex].info.photos.findIndex(item => item.sku === data.sku)
        if (i !== -1) {
          this.chatArr[toIndex].info.photos[i].large = data.large
          this.chatArr[toIndex].info.photos[i].small = data.small
        }
      }
      this.chat = this.chatArr[toIndex]
      this.character = this.chatArr[toIndex].info
    },
    unlockAllPhoto(data, index = -1) {
      const toIndex = index !== -1 ? index : this.curConversationIx
      if (toIndex !== -1) {
        this.chatArr[toIndex].info.photos = data
      }
      this.chat = this.chatArr[toIndex]
      this.character = this.chatArr[toIndex].info
    },
    updateCharacterInfo(data, index = -1) {
      const toIndex = index !== -1 ? index : this.curConversationIx
      if (toIndex !== -1) {
        this.chatArr[toIndex].info.user_role.name = data.name
        this.chatArr[toIndex].info.user_role.gender = data.gender
        this.chatArr[toIndex].info.user_role.persona = data.persona
      }
      this.chat = this.chatArr[toIndex]
      this.character = this.chatArr[toIndex].info
    },
    // 新增搜索历史
    addSearchHistory(data) {
      const index = this.searchHistory.findIndex(item => item === data)
      if (index === -1) {
        this.searchHistory.unshift(data)
      } else {
        this.searchHistory.splice(index, 1)
        this.searchHistory.unshift(data)
      }
    },
    // 删除搜索历史
    removeSearchHistory(data) {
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
    setCloneData(data) {
      const copied = cloneDeep(data)
      this.cloneData = copied
    }
  },
  persist: true
})

export function useCharacterInfo() {
  return characterInfoHook(pinia)
}

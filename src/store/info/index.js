import { defineStore } from 'pinia'
import pinia from '@/store'
import { unlockAllPhoto } from '@/utils/api'
import { cloneDeep } from 'lodash-es'

const characterInfoHook = defineStore('info', {
  state: () => ({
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
    changeChat(data, index = -1) {
      console.log('changeChat', data, index)
      this.chat = data
      if (index > -1
        && index < this.chatArr.length
        && this.chatArr[index].info.uuid === data.info.uuid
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
    },
    addMessage(data) {
      const index = this.chatArr.findIndex(item => item.info.uuid === this.character.uuid)
      if (index !== -1) {
        this.chatArr[index].messages.push(data)
        this.chat = this.chatArr[index]
      }
    },
    reMessage() {
      const index = this.chatArr.findIndex(item => item.info.uuid === this.character.uuid)
      if (index !== -1) {
        this.chatArr[index].messages.pop()
        this.chat = this.chatArr[index]
      }
    },
    // 清空对话历史, 重新开始对话 (每个角色仅有一个对话实例)
    reStartMessage() {
      const index = this.chatArr.findIndex(item => item.info.uuid === this.character.uuid)
      if (index !== -1) {
        this.chatArr[index].messages = []
        this.chatArr[index].ts = Date.now()
        this.chat = this.chatArr[index]
      }
    },
    unlockOnePhoto(data) {
      const index = this.chatArr.findIndex(item => item.info.uuid === this.character.uuid)
      if (index !== -1) {
        const i = this.chatArr[index].info.photos.findIndex(item => item.sku === data.sku)
        if (i !== -1) {
          this.chatArr[index].info.photos[i].large = data.large
          this.chatArr[index].info.photos[i].small = data.small
        }
      }
      this.chat = this.chatArr[index]
      this.character = this.chatArr[index].info
    },
    unlockAllPhoto(data) {
      const index = this.chatArr.findIndex(item => item.info.uuid === this.character.uuid)
      if (index !== -1) {
        this.chatArr[index].info.photos = data
      }
      this.chat = this.chatArr[index]
      this.character = this.chatArr[index].info
    },
    updateCharacterInfo(data) {
      const index = this.chatArr.findIndex(item => item.info.uuid === this.character.uuid)
      if (index !== -1) {
        this.chatArr[index].info.user_role.name = data.name
        this.chatArr[index].info.user_role.gender = data.gender
        this.chatArr[index].info.user_role.persona = data.persona
      }
      this.chat = this.chatArr[index]
      this.character = this.chatArr[index].info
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

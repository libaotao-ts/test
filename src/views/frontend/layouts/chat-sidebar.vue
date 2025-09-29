<template>
    <div class="chat-group-container" :class="[isMobel ? 'chat-group-mobile' : '']">
        <div class="chat-group-title">
            <span>Chats</span>
            <div class="chat-clear pointer" @click="clickClear"><img src="@/assets/pic/chat-clear.png" alt=""></div>
        </div>
        <div class="chat-search-box">
            <div class="chat-group-input">
                <img src="@/assets/pic/search.png" alt="">
                <input type="text" class="form-control" placeholder="Search" v-model="keyword">
            </div>
        </div>
        <div class="chat-gruop-box">
            <div class="chat-group-item pointer" :class="isActiveChat(item.init?.conversation) ? 'active' : ''"
                v-for="(item, ix) in chatGroupArr" :key="item.init?.conversation + ix" @click="clickChat(item)">
                <div class="item-avatar">
                    <el-image  :src="item.info.avatar || item.info.cover" >
                        <template #placeholder>
                            <img src="../../../assets/pic/img_default.png" alt="img_default">
                        </template>
                        <template #error>
                            <img src="../../../assets/pic/img_error.png" alt="img_error">
                            </template>
                    </el-image>
                </div>
                <div class="item-right">
                    <div class="item-right-box">
                        <div class="item-name">{{ item.info.name || item.info.theme }}</div>
                        <div class="item-date">{{ dateFormate(item.init.messageNew?item.init.messageNew.ts:item.init.message.ts) }}</div>
                    </div>
                    <div class="item-right-box">
                        <div class="item-message">{{ item.init.messageNew?item.init.messageNew.content:item.init.message.content }}</div>
                        <div class="item-delete-btn" @click.stop="clickDelete(ix)"><img
                                src="@/assets/pic/delete-o.png" alt=""></div>
                    </div>
                </div>
            </div>
            <div class="group-default" v-if="!chatGroupArr.length">
                <div class="default-img"><img src="@/assets/pic/groupdefault.png" alt=""></div>
                <div class="default-text">No chat yet, try talking to the character!</div>
            </div>
        </div>
        <div class="left-btn pointer" @click="setStore.showChatGroup = false">
            <img src="@/assets/pic/left_hide.png" alt="">
        </div>
    </div>
</template>

<script setup>
import { useCharacterInfo } from '@/store/info/index.ts'
import { storeToRefs } from 'pinia'
import { computed, inject, ref } from 'vue'
import { settingStore } from '@/store/notPresist'
import { useMediaQuery } from '@vueuse/core'
const isMobel = useMediaQuery('(max-width: 767px)')
const setStore = settingStore()
const characterStore = useCharacterInfo()
const { chatArr } = storeToRefs(characterStore)
const keyword = ref('')  // 搜索关键词
const action = inject('actionDialog')

const chatGroupArr = computed(() => {
  if (!keyword.value.trim()) {
    // 如果搜索关键词为空, 则返回所有聊天对话历史
    return chatArr.value
  } else {    
    return chatArr.value.filter(role => {
      if (role.info.name) {
        return role.info.name.toLowerCase().includes(keyword.value.toLowerCase())
      } else {
        return role.info.theme.toLowerCase().includes(keyword.value.toLowerCase())
      }
    })
  }
})

const isActiveChat = (id) => {
  return id === characterStore.curConversationId
}

const dateFormate = (date) => {
  const d = new Date(date);
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const hours = d.getHours();
  const minutes = d.getMinutes();
  
  return `${m < 10 ? '0' + m : m}/${day < 10 ? '0' + day : day} ${hours < 10 ? '0' + hours : hours}:${minutes < 10 ? '0' + minutes : minutes}`;
}


const clickChat = (item) => {
  if (isActiveChat(item.init.conversation)) return
  characterStore.searchChangeChat(item.init.conversation)
  if (isMobel.value) {
    setStore.showChatGroup = false
  }
}

const confirmDelete = (ix) => {
  // 获取要删除的聊天记录
  const chatToDelete = chatGroupArr.value[ix]
  if (!chatToDelete) return

  // 在原始数组中找到正确的索引
  const realIndex = chatArr.value.findIndex(chat => 
    chat.init?.conversation === chatToDelete.init?.conversation
  )

  if (realIndex !== -1) {
    characterStore.removeChat(chatToDelete.init.conversation)
    if (isMobel.value) {
      setStore.showChatGroup = false
    }
  }
}

const clickDelete = async (ix) => {
  const confirmed = await action({
    title: 'Warning',
    message: 'Are you sure you want to delete this chat?',
    type: 'warn',
    visible: true,
    confirmText: 'Delete'
  })

  if (confirmed) {
    confirmDelete(ix)
  }
}

const clickClear = async () => {
  const confirm = await action({
    title: 'Delete',
    message: 'Are you sure you want to delete all conversations?',
    type: 'confuse'
  })
  if (confirm) {
    characterStore.clearChat()
  }
}
</script>

<style lang="scss" scoped>
.chat-group-container {
    width: 350px;
    height: 100%;
    background: linear-gradient(to bottom, #332940, #0E031D);
    position: relative;
    z-index: 10;

    .chat-group-title {
        color: #fff;
        font-size: 22px;
        font-weight: 500;
        padding: 14px 20px;
        display: flex;
        align-items: center;

        .chat-clear {
            width: 20px;
            height: 20px;
            margin-left: 25px;

            img {
                max-width: 100%;
                max-height: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
            }
        }
    }

    .chat-search-box {
        padding: 0 20px;
        width: 100%;
        margin-top: 8%;

        .chat-group-input {
            width: 100%;
            height: 46px;
            background-color: #3B3148;
            display: flex;
            align-items: center;
            padding: 5px 10px;
            border-radius: 8px;

            img {
                width: 24px;
                height: 24px;
            }

            input {
                flex: 1;
                height: 100%;
                border: none;
                background: transparent;
                color: #fff;
            }
        }
    }

    ::-webkit-scrollbar:horizontal {
        width: 0;
        height: 0;
        display: none;
    }

    ::-webkit-scrollbar {
        width: 0;
        height: 0;
        display: none;
    }

    .chat-gruop-box {
        width: 100%;
        height: 82%;
        margin-top: 20px;
        overflow-y: auto;
        padding: 0 20px 40px 20px;
        overflow-x: hidden;
        margin-bottom: 5%;

        .chat-group-item {
            width: 100%;
            height: 76px;
            background-color: #3B3148;
            border-radius: 8px;
            padding: 10px;
            display: flex;
            align-items: center;
            // justify-content: space-between;
            margin-bottom: 10px;

            .item-avatar {
                width: 56px;
                height: 56px;
                border-radius: 50%;
                overflow: hidden;
                margin-right: 10px;

                img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }
            }

            .item-right {
                flex: 1;
                height: 56px;
                display: flex;
                flex-direction: column;
                justify-content: space-between;

                .item-right-box {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    width: 100%;

                    .item-name {
                        font-weight: 500;
                        color: #fff;
                        font-size: 18px;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        max-width: 120px;
                    }

                    .item-date {
                        color: #B3A6BF;
                        font-size: 14px;
                        margin-left: 15px;
                    }

                    .item-message {
                        width: 200px;
                        color: #B3A6BF;
                        font-size: 14px;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                    }

                    .item-delete-btn {
                        width: 16px;
                        height: 16px;

                        img {
                            max-width: 100%;
                            max-height: 100%;
                        }
                    }
                }
            }
        }

        .active {
            background-color: #5F576B;
        }

        .chat-group-item:hover {
            background-color: #5F576B;
        }

        .group-default {
            width: 350px;
            height: 150px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            margin-top: 50%;
            margin-left: -20px;

            .default-img {
                width: 120px;
                height: 120px;
                display: flex;
                align-items: center;
                justify-content: center;

                img {
                    max-width: 100%;
                    max-height: 100%;
                }
            }

            .default-text {
                color: #9E9E9E;
                font-size: 13px;
            }
        }
    }

    .left-btn {
        width: 32px;
        height: 32px;
        top: 5px;
        right: 0;
        position: absolute;
        z-index: 11;

        img {
            max-width: 100%;
            max-height: 100%;
        }
    }
}

.chat-group-mobile{
    position: absolute;
    width: 90vw;
    z-index: 10;
}
</style>

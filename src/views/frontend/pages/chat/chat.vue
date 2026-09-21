<template>
  <div class="main-wrapper">
    <div class="content">
      <side-menu class="sidebar-menu"></side-menu>

      <chat-sidebar class="chat-sidebar" v-if="showChatSidebar"></chat-sidebar>

      <chat-content class="chat-content"></chat-content>
    </div>
  </div>
</template>

<script setup>
import { computed, onDeactivated } from 'vue'
import { settingStore } from '@/store/notPresist'
import { useMediaQuery } from '@vueuse/core'

const setStore = settingStore()
const isMobel = useMediaQuery('(max-width: 767px)')

// 手机端会话列表以浮层形式展示在聊天页内，桌面端仍是常驻侧栏
const showChatSidebar = computed(() =>
  isMobel.value ? setStore.mobileChatGroupOpen : setStore.showChatGroup
)

// 离开聊天页时收起手机端浮层，避免下次进入时列表还盖在聊天上
onDeactivated(() => {
  setStore.mobileChatGroupOpen = false
})

// 全局注册的组件直接使用，无需导入
</script>

<style lang="scss" scoped>
  .main-wrapper {
    height: 100dvh;
    .content {
      display: flex;
    }
  }

  // @media (min-width: 768px) {
  //   .chat-sidebar {
  //     margin-left: 200px;
  //   }
  // }

  @media (min-width:768px) {
    .main-wrapper{
      padding-left: 210px;
      &:dir(rtl) {
        padding-left: 0;
        padding-right: 210px;
      }
    }
  }
</style>

<template>
  <div class="main-wrapper">
    <div class="content">
      <side-menu class="sidebar-menu"></side-menu>

      <chat-sidebar class="chat-sidebar" v-if="!isMobel && setStore.showChatGroup"></chat-sidebar>

      <chat-content class="chat-content"></chat-content>
    </div>
  </div>
</template>

<script setup>
import { settingStore } from '@/store/notPresist'
import { useMediaQuery } from '@vueuse/core'

const setStore = settingStore()
const isMobel = useMediaQuery('(max-width: 767px)')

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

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
</script>

<style lang="scss" scoped>
  .main-wrapper {
    .content {
      display: flex;
    }
  }

  @media (min-width: 768px) {
    .sidebar-menu {
      left: 0 !important;
    }
  }

  @media (max-width: 767px) {
    .sidebar-menu {
      position: fixed;
      top: 0;
      left: -200px;
    }
  }
</style>

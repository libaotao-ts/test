<template>
  <div class="main-wrapper">
    <div class="content">
      <side-menu class="sidebar-menu"></side-menu>

      <chat-sidebar v-if="setStore.showChatGroup" class="chat-sidebar"></chat-sidebar>

      <chat-content></chat-content>
    </div>
  </div>
</template>

<script setup>
  import { settingStore } from '@/store/notPresist'

  const setStore = settingStore()
</script>

<style lang="scss" scoped>
  .main-wrapper {
    height: 100vh;
    display: flex;
    overflow: hidden;

    .content {
      display: flex;
    }
  }

  @media (max-width: 767px) {
    .sidebar-menu {
      position: fixed;
      top: 0;
      left: -200px;
    }
  }

  @media (max-width: 767px) {
    .chat-sidebar {
      width: 100%;
    }
  }
</style>

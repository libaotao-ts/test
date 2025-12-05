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
  import { useMediaQuery } from '@vueuse/core'
  import { watch } from 'vue'
  import { useRoute } from 'vue-router'

  const setStore = settingStore()
  const route = useRoute()
  const isMobel = useMediaQuery('(max-width: 767px)')
  console.log(route)

  watch(
    () => route.fullPath,
    () => {
      const form = route.query.from

      if (isMobel.value) setStore.showChatGroup = true
      if (form !== 'sidebar') setStore.showChatGroup = false
    },
    { immediate: true }
  )
</script>

<style lang="scss" scoped>
  .main-wrapper {
    height: 100vh;
    display: flex;
    overflow: hidden;

    .content {
      display: flex;

      .chat-sidebar {
        min-height: 100vh;
      }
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

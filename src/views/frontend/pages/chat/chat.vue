<template>
  <div class="main-wrapper">
    <div class="content main_content">
      <side-menu></side-menu>

      <transition name="drawer">
        <chat-sidebar v-if="setStore.showChatGroup"></chat-sidebar>
      </transition>

      <chat-content></chat-content>
    </div>

    <chat-modal></chat-modal>
  </div>
</template>

<script setup>
import { settingStore } from "@/store/notPresist";
import { useMediaQuery } from '@vueuse/core';
import { watch } from 'vue';

const isBelow = useMediaQuery('(max-width: 1250px)');
const setStore = settingStore()

const handleWidthChange = () => {
    if (isBelow.value) {
      setStore.showChatGroup = false
    } else {
      setStore.showChatGroup = true
    }
};

handleWidthChange();
watch(isBelow, handleWidthChange);
</script>

<style lang="scss" scoped>
@media (max-width: 768px) {
    .main-wrapper {
        padding-left: 0;
    }
}

@media (min-width: 768px) and (max-width: 991px) {
    .main-wrapper {
        padding-left: 0;
    }
}

@media (min-width: 992px) {
    .main-wrapper {
        padding-left: 242px;
    }
}

.main_content{
  display: flex;
  width: 100%;
}

.drawer-enter-active,
.drawer-leave-active {
    transition: transform 0.3s ease;
}

.drawer-enter-from {
    transform: translateX(-100%);
}

.drawer-leave-to {
    transform: translateX(-100%);
}
</style>

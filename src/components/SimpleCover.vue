<template>
  <div class="simple-cover" :style="{ pointerEvents: isShow ? 'auto' : 'none', visibility: isShow ? 'visible' : 'hidden' }"
    @click="handleCoverClick">
    <slot></slot>  
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits(['coverClick'])

const props = defineProps<{
  isShow: boolean
}>()

const handleCoverClick = () => {
  emit('coverClick')
}
</script>

<style lang="scss" scoped>
.simple-cover {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 99;
}
</style>

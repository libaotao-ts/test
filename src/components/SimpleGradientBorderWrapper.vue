<template>
  <div class="simple-gradient-border-wrapper" :style="{ background: computedBorderColor }">
    <div class="content-inner">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  borderColor: string;
  activeBorderColor: string;
  isActive: boolean;
}>()

const computedBorderColor = computed(() => {
  return props.isActive ? props.activeBorderColor : props.borderColor
})
</script>

<style lang="scss" scoped>
.simple-gradient-border-wrapper {
  position: relative;
  border-radius: var(--simple-gradient-border-wrapper-border-radius, 12px);
  padding: var(--simple-gradient-border-wrapper-padding, 1.8px);
  /* 这是边框的宽度 */
  margin: 0;
  box-sizing: border-box;

  .content-inner {
    border-radius: calc(var(--simple-gradient-border-wrapper-border-radius, 12px) - 2px);
    /* 略小于外层，确保边框可见 */
    width: 100%;
    height: 100%;
    box-sizing: border-box;
  }
}
</style>

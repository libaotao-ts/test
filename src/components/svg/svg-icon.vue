<template>
  <div class="svg-icon" :style="{ width: size, height: size }">
    <img v-if="isExternal" :src="icon" alt="" />
    <svg v-else class="svg-icon-svg" aria-hidden="true">
      <use :href="iconName" />
    </svg>
  </div>
</template>

<script setup>
import { computed, defineProps } from "vue";

//外部传入的 svg名称
const props = defineProps({
  icon: {
    type: String,
    required: true,
  },
  size: {
    type: String,
    default: '24px'
  }
});

//匹配是否为外链
const isExternal = computed(() =>
  /^(https?:\/\/[^\s/$.?#].[^\s]*)$/i.test(props.icon)
);

//拼接名称
const iconName = computed(() => `#icon-${props.icon}`);
</script>

<style scoped>
.svg-icon {
  display: inline-block;
  vertical-align: -0.15em;
  fill: currentColor;
  overflow: hidden;
}

.svg-icon-svg {
  width: 100%;
  height: 100%;
}
</style>

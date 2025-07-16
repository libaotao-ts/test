<template>
  <span class="gradient-color-text" :style="{ '--gradient-color-text-bg': bgColor }">
    {{ text }}
  </span>
</template>

<script setup>
const props = defineProps({
  text: {
    type: String,
    required: true
  },
  bgColor: {
    type: String,
  }
});
</script>

<style lang="scss" scoped>
.gradient-color-text {
  background: var(--gradient-color-text-bg, linear-gradient(97.23deg, #7F85FF -10.3%, #DEDBFF 53.03%, #8C2FFF 125.59%));
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
</style>
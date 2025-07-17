<template>
  <div class="simple-gradient-stroke-text">
    {{ text }}
  </div>
</template>

<script setup>
const props = defineProps({
  text: {
    type: String,
    required: true
  }
})
</script>

<style lang="scss" scoped>
.simple-gradient-stroke-text {
  color: var(--simple-gradient-stroke-text-color, #000);
  -webkit-text-stroke: var(--simple-gradient-stroke-width, 3px) transparent;
  background: var(--simple-gradient-stroke-text-background, linear-gradient(90deg, #FFFAF1 0%, #858DFB 100%));
  background-clip: text;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
</style>

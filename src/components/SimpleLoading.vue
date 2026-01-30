<template>
  <div class="anim-container" ref="animContainer"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { inlineLottieAnimData } from '@/assets/anims/InlineLoadingData.ts';
import lottie from 'lottie-web';

const animContainer = ref<HTMLDivElement | null>(null);

onMounted(() => {
  if (animContainer.value) {
    lottie.loadAnimation({
      container: animContainer.value,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData: JSON.parse(inlineLottieAnimData),
    });
  }
});

onUnmounted(() => {
  if (animContainer.value) {
    lottie.destroy();
  }
});
</script>

<style lang="scss" scoped>
.anim-container {
  width: 50px;
  height: 50px;

  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}
</style>
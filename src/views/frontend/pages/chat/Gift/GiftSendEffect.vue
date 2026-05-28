<template>
  <div class="gift-send-effect-container">
    <!-- 飞溅特效 -->
    <div
      class="gift-bloom-anim"
      ref="animContainer"
    ></div>
    <!-- 波纹(涟漪) -->
    <div class="ripple-effect">
      <div class="circle circle1"></div>
      <div class="circle circle2"></div>
    </div>
    <!-- 背景圆形霓虹光 -->
    <div class="neon-circle-bg"></div>
    <!-- 礼物，从小到大，抖动 -->
    <img
      class="send-img animate__animated animate__bounceIn"
      :src="giftImg"
      :alt="t('chat.imageAlt')"
    />
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from "vue"
import { inlineLottieAnimData } from "@/assets/images/Gift/InlineGiftBloomData.ts"
import lottie from "lottie-web"
import { useI18n } from 'vue-i18n'

defineProps<{
  giftImg: string;
}>()

const { t } = useI18n()

const animContainer = ref<HTMLDivElement | null>(null)
let lottieAnimTimeout: ReturnType<typeof setTimeout> | null = null

onMounted(() => {
  if (lottieAnimTimeout) {
    clearTimeout(lottieAnimTimeout)
  }

  lottieAnimTimeout = setTimeout(() => {
    if (!animContainer.value) return

    lottie.loadAnimation({
      container: animContainer.value,
      renderer: "svg",
      loop: false,
      autoplay: true,
      animationData: JSON.parse(inlineLottieAnimData)
    })
  }, 200)
})

onUnmounted(() => {
  if (animContainer.value) {
    lottie.destroy()
  }
  if (lottieAnimTimeout) {
    clearTimeout(lottieAnimTimeout)
    lottieAnimTimeout = null
  }
})
</script>

<style lang="scss" scoped>
.gift-send-effect-container {
  width: 50%;
  aspect-ratio: 1 / 1;

  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);

  display: flex;
  justify-content: center;
  align-items: center;

  overflow: visible;

  .gift-bloom-anim {
    position: absolute;
    left: -10%;
    top: -10%;
    z-index: 10;

    width: 120%;
    height: 120%;
  }

  .bloom-anim {
    position: absolute;
    left: 10%;
    top: 10%;
    width: 80%;
    height: 80%;
  }

  .ripple-effect {
    position: absolute;
    left: 0;
    top: 0;

    width: 100%;
    height: 100%;

    .circle {
      position: absolute;

      width: 100%;
      height: 100%;

      border-radius: 50%;
      background-color: #c3e4ff;
      opacity: 0;
      filter: blur(3px);
      mask: radial-gradient(
        circle,
        rgba(255, 255, 255, 0) 0%,
        rgba(255, 255, 255, 0) 64%,
        rgba(255, 255, 255, 1) 67%,
        rgba(255, 255, 255, 1) 100%
      );

      animation: ripple 0.8s linear;
      animation-fill-mode: forwards;
      will-change: opacity, width, height, top, left;
    }

    .circle1 {
      animation-delay: 0.4s;
    }

    .circle2 {
      animation-delay: 1s;
    }
  }

  .neon-circle-bg {
    position: absolute;
    left: 50%;
    top: 50%;

    width: 0;
    height: 0;
    border-radius: 50%;

    animation: bg-neon-light-bloom 1.5s ease-in-out 1;
    animation-fill-mode: forwards;
    will-change: box-shadow;
  }

  .send-img {
    width: 50%;
    z-index: 1;
    // opacity: 0;
    // animation: gift-bloom-anim 0.6s ease-in-out 0.3s 1 forwards;
    // will-change: transform, opacity;
  }
}

@keyframes gift-bloom-anim {
  0% {
    width: 50%;
    opacity: 1;
    scale: 0;
  }
  100% {
    width: 50%;
    opacity: 1;
    scale: 1;
  }
}

@keyframes ripple {
  0% {
    opacity: 0.4;
    width: 60%;
    height: 60%;
    top: 20%;
    left: 20%;
  }

  100% {
    opacity: 0;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
  }
}

@keyframes bg-neon-light-bloom {
  0% {
    opacity: 1;
    box-shadow:
      0 0 40px 10px #e694ff,
      0 0 60px 15px #ea61f6,
      0 0 80px 20px #ff61e1;
  }
  100% {
    opacity: 1;
    box-shadow:
      0 0 40px 20px #e694ff,
      0 0 60px 30px #ea61f6,
      0 0 80px 40px #ff61e1;
  }
}
</style>

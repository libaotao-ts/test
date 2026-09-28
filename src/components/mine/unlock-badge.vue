<template>
  <!--
    「Unlock」角标：原图 unlockimg.png 整张保留（紫色底 + 锁 + 原来的造型都没动），
    只在英文单词那一条横带上盖一块同色渐变（颜色按原图采样，横向渐变、纵向无变化，
    所以和原底色完全融在一起），再在上面画当前语言的词。
    尺寸跟着父级 font-size 走（宽度 = 6.9em），不同位置只要设置 font-size 即可。
  -->
  <span
    class="unlock-badge"
    role="img"
    :aria-label="t('unlock.badgeLabel')"
  >
    <!-- 盖住原图英文单词的同色补丁（形状贴着原图实体，颜色用同一条横向渐变） -->
    <span class="unlock-badge-patch" aria-hidden="true"></span>
    <span class="unlock-badge-text">{{ t('unlock.badgeLabel') }}</span>
  </span>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<style lang="scss" scoped>
  .unlock-badge {
    position: relative;
    display: inline-flex;
    width: 6.9em;
    height: 4.15em;
    // 原图：紫色底 + 白色锁 + 原来的 "Unlock"
    background: url('@/assets/pic/unlockimg.png') no-repeat center;
    background-size: 100% 100%;
    // 点击仍由外层容器处理（相册格子 / 弹窗里的可点区域）
    pointer-events: none;
  }

  // 文字区：原图英文单词所在的横带（含外发光），x 12%~80%、y 50%~83%
  .unlock-badge-text {
    position: absolute;
    left: 12%;
    top: 50%;
    width: 68%;
    height: 33%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 1.2em;
    font-weight: 800;
    line-height: 1;
    letter-spacing: 0.01em;
    white-space: nowrap;
    // 贴近原图白字的柔和描边/投影
    text-shadow: 0 1px 2px rgba(70, 40, 150, 0.45), 0 0 6px rgba(255, 255, 255, 0.28);
  }

  .unlock-badge-patch {
    position: absolute;
    inset: 0;
    // 原底色只有横向渐变（实测 y 方向无变化），按整条宽度取样，和底下原图完全同色
    background: linear-gradient(90deg, #9b6ffe 0%, #8757fe 100%);
    // 只保留那条横带，并把左上角削掉一块，避免补丁伸到原图实体（圆角/凸起）外面
    clip-path: polygon(18% 50%, 80% 50%, 80% 83%, 12% 83%, 12% 76%);
  }
</style>

<template>
  <div class="retain-grid-wrapper">
    <img class="grid-img" :src="require('@/assets/images/subscribePopup/grid.webp')" alt="">
    <div class="left-purple-gem">
      <img :src="require('@/assets/images/subscribePopup/purple_gem.webp')" alt="">
    </div>
    <div class="right-purple-gem">
      <img :src="require('@/assets/images/subscribePopup/purple_gem.webp')" alt="">
    </div>
    <div class="retain-msg-img">
      <img :src="require('@/assets/images/subscribePopup/retain_msg.png')" alt="">
      <div class="retain-msg-text">"{{ t('gems.lowMessagesTitle') }}"</div>
    </div>
    <div class="flash-star-decorate-img">
      <img :src="require('@/assets/images/subscribePopup/flash_star.webp')" alt="">
    </div>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<style lang="scss" scoped>
.retain-grid-wrapper {
  // width: 100%;
  width: 130px;
  height: 70px;
  position: relative;

  .grid-img {
    position: absolute;
    top: -110%;
    left: -10%;
    width: 156px;
    height: 277px;
  }

  // 左边宝石
  .left-purple-gem {
    width: 34px;
    height: 34px;
    position: absolute;
    top: 0%;
    left: -20%;
    transform: rotateZ(-26.75deg);

    img {
      width: 100%;
      height: 100%;
    }
  }

  // 右边宝石
  .right-purple-gem {
    width: 28px;
    height: 28px;
    position: absolute;
    bottom: -38%;
    right: 10%;
    transform: rotateZ(17.83deg) translateY(-50%);
    filter: blur(0.5px);
    z-index: 1;

    img {
      position: absolute;
      width: 100%;
      height: 100%;
    }
  }

  // 保留消息
  .retain-msg-img {
    width: 223px;
    height: 90px;
    position: absolute;
    top: -50%;
    right: -20%;
    transform: translate(85%, -65%);

    img {
      width: 100%;
      height: 100%;
    }

    // 气泡文案改为多语言渲染，覆盖在气泡背景图上
    .retain-msg-text {
      position: absolute;
      left: 5%;
      right: 5%;
      top: 20%;
      bottom: 22%;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      color: #FFFFFF;
      font-family: Futura, 'Trebuchet MS', 'PingFang HK', Arial, sans-serif;
      font-weight: 500;
      font-size: 15px;
      line-height: 1.2;
      text-wrap: balance;
      pointer-events: none;
    }
  }

  // 闪烁星星装饰
  .flash-star-decorate-img {
    width: 69px;
    height: 58px;
    position: absolute;
    top: -68%;
    right: 0%;
    z-index: -1;

    img {
      width: 100%;
      height: 100%;
    }
  }
}
</style>

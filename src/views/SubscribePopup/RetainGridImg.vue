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
      <img :src="require('@/assets/images/subscribePopup/retain_msg.webp')" alt="">
    </div>
    <div class="flash-star-decorate-img">
      <img :src="require('@/assets/images/subscribePopup/flash_star.webp')" alt="">
    </div>
  </div>
</template>

<script setup>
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
    top: -90%;
    right: -20%;
    transform: translate(85%, -55%);

    img {
      width: 100%;
      height: 100%;
    }
  }

  // 闪烁星星装饰
  .flash-star-decorate-img {
    width: 69px;
    height: 58px;
    position: absolute;
    top: -58%;
    right: 0%;
    z-index: -1;

    img {
      width: 100%;
      height: 100%;
    }
  }
}
</style>

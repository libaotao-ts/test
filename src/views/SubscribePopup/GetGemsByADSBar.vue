<template>
  <div class="get-gems-by-ads-bar">
    <img class="icon" src="/src/assets/images/subscribePopup/ads.webp" alt="">
    <span class="msg">{{ t('subscribe.watchAdsToGetGems') }}</span>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<style lang="scss" scoped>
.get-gems-by-ads-bar {
  width: 100%;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(103.72deg, #333573 8.79%, #111424 54.44%, #193259 106.73%);
  border: 1px solid #AEA3FF;
  border-radius: 10px;

  .icon {
    width: 30px;
    height: 26px;
  }

  .msg {
    padding-left: 10px;
    font-family: PingFang HK;
    font-weight: 500;
    font-size: 14px;
    line-height: 100%;
    letter-spacing: 0%;
    color: #fff;
  }
}
</style>

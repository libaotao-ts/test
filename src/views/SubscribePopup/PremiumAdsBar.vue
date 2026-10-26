<template>
  <div class="premium-ads-bar" @click="handleClick">
    <div class="premium-ads-bar-inner">
      <img class="crown-img" :src="require('@/assets/images/subscribePopup/crown.webp')" alt="" />
      <SimpleGradientText :text="t('subscribe.goPro')" class="title" />
      <span class="msg">{{ t('subscribe.unlimitedUltraSpeedMessages') }}</span>
    </div>
  </div>
</template>

<script setup>
import { settingStore } from '@/store/notPresist'
import { getStorePath } from '@/utils/storeEntry'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import SimpleGradientText from '../../components/SimpleGradientText.vue'
const setStore = settingStore()
const { t } = useI18n()

const router = useRouter()
const route = useRoute()

function gotoSubscribe() {
  // 带上来源页：商店页返回按钮优先回这里，不依赖浏览器历史 / sessionStorage 兜底
  router.push({ path: getStorePath(), query: { returnTo: route.fullPath } })
  setStore.showGemsDialog = false
}

function handleClick() {
  gotoSubscribe()
}
</script>

<style lang="scss" scoped>
  .premium-ads-bar {
    width: 100%;
    height: 43px;
    background: linear-gradient(
      177.37deg,
      rgba(150, 116, 255, 0.44) 1.91%,
      rgba(87, 36, 63, 0.44) 97.54%
    );
    box-shadow: 0px 0px 16.8px 0px #bc21ff14;
    box-shadow: 0px 0px 4px 0px #ffd0d040 inset;
    border-radius: 21.5px;
    padding: 0 6px;
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;

    .premium-ads-bar-inner {
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: center;
      gap: 2px;

      .crown-img {
        width: 40px;
        height: 40px;
        // 这里的translate可能不准确
        transform: translateY(-6%);
      }

      .title {
        flex-shrink: 0;
        font-family: Futura;
        font-weight: 500;
        font-style: Italic;
        font-size: 18.48px;
        line-height: 100%;
        letter-spacing: 6%;
      }

      .msg {
        border-left: 2px solid #ffffff1c;
        padding-left: 6px;

        position: relative;
        font-family: Futura;
        font-weight: 500;
        font-style: Medium;
        font-size: 20px;
        line-height: 100%;
        letter-spacing: 3%;
        color: #cccccc;
        white-space: normal;
        word-break: normal;
        text-wrap: balance;
        text-align: center;
      }
    }
  }
</style>

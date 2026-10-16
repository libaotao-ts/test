<template>
  <div class="subscribe-popup-wrapper">
    <div class="subscribe-popup">
      <GemCountHeader class="header" />
      <div class="content">
        <PremiumAdsBar />
        <div class="gem-trade-rule">
          <p>{{ t('subscribe.gemToMessageRule') }}</p>
          <p>{{ t('subscribe.imagePriceRule') }}</p>
        </div>
        <GemSetmealGrid :gemSetmealList="gemSetmealList" />
      </div>
      <svg-icon class="close-btn" icon="fork" size="20px" @click="handlePopupToggle" />
    </div>
  </div>
  <!-- 遮罩要和弹窗一起抬到「生成图片 / 视频」弹框（z-index 2100）之上：
       订阅用户宝石不足时，宝石弹窗如果压在生成弹框下面会被生成弹框盖住。
       SimpleCover 自身是 z-index 99，这里用内联样式覆盖（内联样式优先于类里的值）。 -->
  <SimpleCover
    :isShow="settingStore.showGemsDialog"
    style="z-index: 2190"
    @coverClick="handleCoverClick"
  />
</template>

<script setup lang="ts">
import { GEM_SETMEAL } from '@/config/data.ts'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import GemSetmealGrid from '../Subscribe/GemSetmealGrid.vue'
import GemCountHeader from './GemCountHeader.vue'
import PremiumAdsBar from './PremiumAdsBar.vue'
// import LeanHot from '@/component/svg/LeanHot.vue';
import SimpleCover from '@/components/SimpleCover.vue'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { settingStore as useSettingStore } from '@/store/notPresist'

useSetFontSize()
const { t } = useI18n()

const gemSetmealList = computed(() => {
  return GEM_SETMEAL.list
})

// 向GemSetmealGrid提供右上角icon的组件
// provide('HotIcon', LeanHot);

const settingStore = useSettingStore()

const handlePopupToggle = () => {
  // 关闭遮罩层
  settingStore.showGemsDialog = false
  // 关闭弹窗
}

const handleCoverClick = () => {
  // 关闭遮罩层
  settingStore.showGemsDialog = false
  // 关闭弹窗
}
</script>

<style lang="scss" scoped>
  .subscribe-popup-wrapper {
    --subscribe-popup-height: 625px;
    --gradient-color-text-bg: linear-gradient(90deg, #ffed95 0%, #c58009 100%);

    width: 550px;
    position: fixed;
    bottom: 50%;
    left: 50%;
    transform: translate(-50%, 50%);
    // 必须高于角色主页的生成图片 / 视频弹框（.generate-media-mask 的 2100），
    // 否则订阅用户宝石不足时，这个弹窗会被生成弹框盖住。
    z-index: 2200;
    border-radius: 25px;

    .subscribe-popup {
      width: 100%;
      height: 100%;
      padding: 20px 0;
      border-radius: 25px;
      background: linear-gradient(135deg, #63215a 0%, #211343 30%);
      backdrop-filter: blur(3px);
      -webkit-backdrop-filter: blur(3px);

      --header-height: 90px;
      .header {
        height: var(--header-height);
        background: transparent;
      }

      .content {
        width: 100%;
        // height: calc(var(--subscribe-popup-height) - var(--header-height));
        margin-top: 24px;
        padding: 0 44px 20px 44px;
        border-bottom-left-radius: 25px;
        border-bottom-right-radius: 25px;
        background: rgba(0, 0, 0, 0.1);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        overflow: visible;
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: center;
        gap: 10px;

        .gem-trade-rule {
          p {
            font-family: PingFang HK;
            font-weight: 500;
            font-style: Medium;
            font-size: 19.8px;
            line-height: 100%;
            letter-spacing: 3%;
            color: #ffffff;
          }

          p:last-child {
            padding-bottom: 0;
          }
        }
      }

      .close-btn {
        transform: translate(-200%, 80%);
        cursor: pointer;
        position: absolute;
        right: 0px;
        top: 0;
      }
    }
  }
</style>

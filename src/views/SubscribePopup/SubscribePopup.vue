<template>
  <div class="subscribe-popup-wrapper">
    <div class="subscribe-popup">
      <GemCountHeader class="header" />
      <div class="content">
        <PremiumAdsBar />
        <div class="gem-trade-rule">
          <p>1 gem = 1 message</p>
          <p>50 gems for one character image</p>
        </div>
        <GemSetmealGrid :gemSetmealList="gemSetmealList" />
      </div>
      <svg-icon class="close-btn" icon="fork" size="20px" @click="handlePopupToggle" />
    </div>
  </div>
  <SimpleCover :isShow="settingStore.showGemsMessage" @coverClick="handleCoverClick" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { GEM_SETMEAL } from '@/config/data.ts'
import PremiumAdsBar from './PremiumAdsBar.vue'
import GemCountHeader from './GemCountHeader.vue'
import GemSetmealGrid from '../Subscribe/GemSetmealGrid.vue'
// import LeanHot from '@/component/svg/LeanHot.vue';
import SimpleCover from '@/components/SimpleCover.vue'
import { settingStore as useSettingStore } from '@/store/notPresist'

const gemSetmealList = computed(() => {
  return GEM_SETMEAL.list
})

// 向GemSetmealGrid提供右上角icon的组件
// provide('HotIcon', LeanHot);

const settingStore = useSettingStore()

const handlePopupToggle = () => {
  // 关闭遮罩层
  settingStore.showGemsMessage = false
  // 关闭弹窗
}

const handleCoverClick = () => {
  // 关闭遮罩层
  settingStore.showGemsMessage = false
  // 关闭弹窗
}
</script>

<style lang="scss" scoped>
.subscribe-popup-wrapper {
  width: 538px;
  height: 625px;
  position: fixed;
  bottom: 50%;
  left: 50%;
  transform: translate(-50%, 50%);
  z-index: 1000;

  .subscribe-popup {
    width: 100%;
    height: 100%;
    padding: 20px 0;
    border-radius: 25px;
    background: linear-gradient(135deg, #63215A 0%, #211343 30%);
    backdrop-filter: blur(3px);
    -webkit-backdrop-filter: blur(3px);

    .header {
      height: 70px;
      background: transparent;
    }

    .content {
      width: 100%;
      padding: 20px 44px;
      background: rgba(16, 14, 27, 0.24);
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
          color: #FFFFFF;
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

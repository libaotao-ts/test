<template>
  <div class="header">
    <div class="gem-count-wrapper">
      <RetainGridImg class="retain-grid-img" />
      <div class="title">
        <p>{{ t('gems.gemsUnit') }}</p>
        <p>{{ t('subscribe.balanceLabel') }}</p>
      </div>
      <span id="gem-count" class="gem-count">{{ gemCountAcronym }}</span>
      <img class="gem-icon" :src="require('@/assets/images/subscribe/gem.webp')" alt="">
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import RetainGridImg from './RetainGridImg.vue'
import { Radix } from '@/utils/radix.ts'
import { useMainStore } from '@/store/main'
import { useI18n } from 'vue-i18n'

const mainStore = useMainStore()
const { t } = useI18n()
const {
  user
} = storeToRefs(mainStore)

// 使用 computed 直接计算，避免手动维护 ref
const gemCountAcronym = computed(() => {
  const gems = user.value?.gems || 0
  return Radix.nearestAcronym(gems.toString())
})
</script>

<style lang="scss" scoped>
.header {
  display: flex;
  align-items: center;
  flex-direction: row;
  justify-content: center;

  .gem-count-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: flex-start;

    // 女孩头像
    .retain-grid-img {
      flex-shrink: 0;
      position: absolute;
      left: -130px;
      top: 5px;
    }

    .title {
      width: fit-content;
      padding-right: 6px;
      font-family: Arial;
      font-weight: 400;
      font-style: Regular;
      font-size: 18.48px;
      line-height: 100%;
      letter-spacing: 3%;
      color: #FFFFFF;

      p {
        margin-bottom: 0;
      }
    }

    .gem-count {
      font-family: Futura;
      font-weight: 500;
      font-size: 30px;
      line-height: 100%;
      letter-spacing: 0%;
      color: #FFFFFF;
    }

    .gem-icon {
      width: 62px;
      height: 62px;
    }
  }

  .header-item-placeholder {
    width: 130px;
  }
}
</style>

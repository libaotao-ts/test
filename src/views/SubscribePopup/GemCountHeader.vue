<template>
  <div class="header">
    <RetainGridImg class="retain-grid-img" />
    <div class="gem-count-wrapper">
      <div class="title">
        <p>Gems</p>
        <p>Balance:</p>
      </div>
      <span id="gem-count" class="gem-count">{{ gemCountAcronym }}</span>
      <img class="gem-icon" :src="require('@/assets/images/subscribe/gem.webp')" alt="">
    </div>
    <div class="header-item-placeholder"></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import RetainGridImg from './RetainGridImg.vue'
import { Radix } from '@/utils/radix.ts'
import { useMainStore } from '@/store/main'

const mainStore = useMainStore()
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

  // 女孩头像
  .retain-grid-img {
    flex-shrink: 0;
  }

  .gem-count-wrapper {
    display: flex;
    align-items: center;
    justify-content: flex-start;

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

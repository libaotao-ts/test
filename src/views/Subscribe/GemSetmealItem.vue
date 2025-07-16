<template>
  <SimpleGradientBorderWrapper :borderColor="borderColor" :activeBorderColor="activeBorderColor" :isActive=false
    @click="handleWantBuyClick(interactData)">
    <div class="item-wrapper">
      <div class="item">
        <div class="content">
          <img class="gem_icon" :src="require(`@/assets/images/${gemImgSrc}`)" alt="">
          <span class="gem_count">{{ gemCount }} Gems</span>
        </div>
      </div>
      <!-- 绝对定位的元素, 需要放在最外层 -->
      <div class="price">{{ price }}</div>
      <component :is="HotIcon" v-if="isHot" />
      <div v-if="showBonus" class="gem_gif">{{ bonus }}Bonus</div>
    </div>
  </SimpleGradientBorderWrapper>
</template>

<script setup lang="ts">
import { inject, PropType } from 'vue'
import SimpleGradientBorderWrapper from '@/components/SimpleGradientBorderWrapper.vue'
import Hot from '@/components/Hot.vue'

const props = defineProps({
  price: {
    type: String,
    default: '$4.99'
  },
  gemCount: {
    type: String,
    default: '1000'
  },
  gemImgSrc: {
    type: String,
    required: true
  },
  isHot: {
    type: Boolean,
    default: false
  },
  showBonus: {
    type: Boolean,
    default: false
  },
  bonus: {
    type: String,
    default: '+900'
  },
  borderColor: {
    type: String,
    default: 'linear-gradient(180deg, #ACC9FF 0%, #AE79FF 100%)'
  },
  activeBorderColor: {
    type: String,
    default: 'linear-gradient(180deg, #ACC9FF 0%, #AE79FF 100%)'
  },
  interactData: {
    type: Object as PropType<{
      setmealId: string
    }>,
    default: () => ({})
  }
})

// 获取右上角icon的组件
const HotIcon = inject('HotIcon', Hot)

function handleWantBuyClick(interactData: { setmealId: string }) {
}
</script>

<style lang="scss" scoped>
.item-wrapper {
  // width: 107px; 废弃的
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #110E1D 0%, #2F1F60 99.44%);
  border-radius: 10px;

  --subscribe-gem-setmeal-item-height: 141px;
  --subscribe-gem-setmeal-item-price-bar-height: 33px;

  .item {
    height: var(--subscribe-gem-setmeal-item-height);

    // 使用padding-bottom: 100%来实现等比例正方形 (废弃的)
    // height: 0;
    // padding-bottom: 100%;

    .content {
      height: calc(var(--subscribe-gem-setmeal-item-height) - var(--subscribe-gem-setmeal-item-price-bar-height));
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 1.5px;

      .gem_icon {
        width: 50px;
        height: 41px;
        user-select: none;
        transform: scale(1.2) translateY(-10%);
      }

      .gem_count {
        font-family: PingFang HK;
        font-weight: 500;
        font-style: Medium;
        font-size: 18.48px;
        line-height: 100%;
        letter-spacing: 0%;
        text-align: center;
        color: #FFFFFF !important;
        text-rendering: optimizeLegibility;
      }
    }
  }

  .price {
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: var(--subscribe-gem-setmeal-item-price-bar-height);
    border-radius: 5px;
    background: linear-gradient(90deg, #FFFBF2 2.88%, #FEF5E0 51.44%, #F5BCF1 100%);

    font-family: Radio Canada Big;
    font-weight: 600;
    font-style: SemiBold;
    font-size: 21.12px;
    line-height: 100%;
    letter-spacing: 0%;
    color: #000 !important;
    text-rendering: optimizeLegibility;
  }

  .gem_gif {
    position: absolute;
    top: 0;
    left: 0;
    transform: translate(-5%, -30%);
    padding-right: 1.5px;
    color: #000 !important;
    -webkit-text-stroke: 3px transparent;
    background: linear-gradient(90deg, #FFFAF1 0%, #858DFB 100%);
    background-clip: text;
    font-family: Arial, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-family: Arial;
    font-weight: 700;
    font-style: Italic;
    font-size: 18.48px;
    line-height: 100%;
    letter-spacing: 2%;
    display: -webkit-flex;
    display: flex;
    align-items: center;
    justify-content: center;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }
}
</style>

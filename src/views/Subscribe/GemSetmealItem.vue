<template>
  <SimpleGradientBorderWrapper class="pointer" :borderColor="borderColor" :activeBorderColor="activeBorderColor"
    :isActive=false @click="handleWantBuyClick(interactData)">
    <div class="item-wrapper">
      <div class="item">
        <div class="content">
          <img class="gem_icon" :src="require(`@/assets/images/${gemImgSrc}`)" alt="">
          <span class="gem_count">{{ gemCount }} {{ t('gems.gemsUnit') }}</span>
        </div>
      </div>
      <!-- 绝对定位的元素, 需要放在最外层 -->
      <div class="price">{{ price }}</div>
      <component :is="HotIcon" v-if="isHot" />
      <SimpleGradientStrokeText class="gem_gif" v-if="showBonus" :text="computedBonus" />
    </div>
  </SimpleGradientBorderWrapper>
</template>

<script setup lang="ts">
import { computed, PropType, inject } from 'vue'
import { storeToRefs } from 'pinia'
import { createPayUrl, getCurrentPaymentMethod, navigateToPayment, openPendingPaymentWindow } from '@/utils/paymentRouter.ts'
import { ga4BeginCheckout } from '@/utils/ga4.ts'
import { useMainStore } from '@/store/main'
import { logEvent } from '@/utils/logger'
import SimpleGradientBorderWrapper from '@/components/SimpleGradientBorderWrapper.vue'
import Hot from '@/components/Hot.vue'
import SimpleGradientStrokeText from '@/components/SimpleGradientStrokeText.vue'
import { ElLoading } from 'element-plus'
import { useI18n } from 'vue-i18n'

const mainStore = useMainStore()
const { t } = useI18n()
const { user } = storeToRefs(mainStore)
const action = inject('actionDialog') as (options: any) => void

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

const computedBonus = computed(() => {
  return `${props.bonus}${t('gems.bonus')}`
})

// 购买钻石new
async function handleWantBuyClick(interactData: { setmealId: string }) {
  //参数校验
  if (!interactData?.setmealId) return
  if (!user?.value) {
    action({
      title: t('common.error'),
      message: t('store.userNotLoggedIn'),
      type: 'error'
    })
    return
  }
  //开启加载
  const Loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  //调用购买接口
  const pendingPaymentWindow = openPendingPaymentWindow()
  try {
    const paymentMethod = getCurrentPaymentMethod()
    logEvent('click_buy_gems', {
      product: interactData.setmealId,
      payment_method: paymentMethod
    })
    ga4BeginCheckout({
      itemId: interactData.setmealId,
      itemName: `${props.gemCount} Gems`,
      category: 'gems',
      priceStr: props.price ?? '',
      paymentMethod
    })

    const payUrl = await createPayUrl({
      user: user.value,
      productId: interactData.setmealId,
      scene: 'gems'
    })

    logEvent('create_payment_success', {
      scene: 'gems',
      product: interactData.setmealId,
      payment_method: paymentMethod
    })

    navigateToPayment(payUrl, pendingPaymentWindow)
  } catch (err: any) {
    if (pendingPaymentWindow && !pendingPaymentWindow.closed) {
      pendingPaymentWindow.close()
    }
    console.error('failed to purchase', err)
    logEvent('gems_purchase_error', {
      product: interactData.setmealId,
      payment_method: getCurrentPaymentMethod(),
      error_message: err?.message || 'unknown_error'
    })
    action({
      title: t('common.error'),
      message: err?.message || t('store.failedPurchase'),
      type: 'error'
    })
  } finally {
    Loading.close()
  }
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

  --default-gem-setmeal-item-height: 141px;
  --default-gem-setmeal-item-price-bar-height: 33px;

  .item {
    height: var(--gem-setmeal-item-height, var(--default-gem-setmeal-item-height));

    // 使用padding-bottom: 100%来实现等比例正方形 (废弃的)
    // height: 0;
    // padding-bottom: 100%;

    .content {
      height: calc(var(--gem-setmeal-item-height, var(--default-gem-setmeal-item-height)) - var(--gem-setmeal-item-price-bar-height, var(--default-gem-setmeal-item-price-bar-height)));
      display: flex;
      align-items: center;
      justify-content: flex-end;
      flex-direction: column;
      gap: 0px;

      .gem_icon {
        width: 50px;
        height: 41px;
        user-select: none;
        display: block;
        object-fit: contain;
        object-position: center;
        transform: scale(1.2);
      }

      .gem_count {
        padding: 10px 0;
        font-family: PingFang HK;
        font-weight: 500;
        font-style: Medium;
        font-size: 18.48px;
        line-height: 100%;
        letter-spacing: 0%;
        text-align: center;
        color: #FFFFFF !important;
        text-rendering: optimizeLegibility;
        @media (max-width: 767px) {
          font-size: 16px !important;
        }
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
    height: var(--gem-setmeal-item-price-bar-height, var(--default-gem-setmeal-item-price-bar-height));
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
    @media (max-width: 767px) {
      font-size: 16px !important;
    }
  }

  .gem_gif {
    position: absolute;
    top: 0;
    left: 0;
    transform: translate(-5%, -30%);
    padding-right: 1.5px;
    font-family: Arial, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-weight: 700;
    font-style: Italic;
    font-size: 18.48px;
    line-height: 100%;
    letter-spacing: 2%;
    display: flex;
    align-items: center;
    justify-content: center;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
    @media (max-width: 767px) {
      font-size: 15px !important;
    }
  }
}
</style>

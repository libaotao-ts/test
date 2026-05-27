<template>
  <SimpleGradientBorderWrapper class="pointer" :borderColor="borderColor" :activeBorderColor="activeBorderColor"
    :isActive=false @click="handleWantBuyClick(interactData)">
    <div class="item-wrapper">
      <div class="item">
        <div class="content">
          <img class="gem_icon" :src="require(`@/assets/images/${gemImgSrc}`)" alt="">
          <span class="gem_count">{{ gemCount }} {{ $t('gems.gemsUnit') }}</span>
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
import { buyGemsSetmeal } from '@/utils/interact_custom/buy'
import { useMainStore } from '@/store/main'
import SimpleGradientBorderWrapper from '@/components/SimpleGradientBorderWrapper.vue'
import Hot from '@/components/Hot.vue'
import SimpleGradientStrokeText from '@/components/SimpleGradientStrokeText.vue'
import { ElLoading } from 'element-plus'
import { openUrl } from '@/utils/common.ts'
import { onlypay, cryptoPay } from '@/utils/api'
import { fa } from 'element-plus/es/locale'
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
  return props.bonus + 'Bonus'
})


//购买钻石old
// async function handleWantBuyClick(interactData: { setmealId: string }) {
//   ElLoading.service({
//     lock: true,
//     text: 'Loading',
//     background: 'rgba(0, 0, 0, 0.7)',
//     customClass: 'el-custom-loading'
//   })
//   await buyGemsSetmeal(user.value, interactData.setmealId).then(res => {
//     if (res) {
//       onlypay(res, process.env.NODE_ENV !== 'production').then((res2: any) => {
//         const data = res2.data
//         console.log('sign onlypay params: ', data)
//         if (data.payParams && data.payParams.payUrl) {
//           // openUrl(data.payParams.payUrl)
//           //当前页面直接打开
//           window.location.href = data.payParams.payUrl;
//           //新标签页打开
//           // const newWindow = window.open('about:blank', '_blank');
//           // newWindow.location.href = data.payParams.payUrl;
//         }
//         else {
//           console.error('购买失败', res)
//           action({
//             title: 'Error',
//             message: 'Failed to purchase',
//             type: 'error'
//           })
//         }
//       })
//     } else {
//       console.error('购买失败', res)
//       action({
//         title: 'Error',
//         message: 'Failed to purchase',
//         type: 'error'
//       })
//     }
//   }).catch(err => {
//     console.error('购买失败', err)
//     action({
//       title: 'Error',
//       message: 'Failed to purchase',
//       type: 'error'
//     })
//   }).finally(() => {
//     ElLoading.service().close()
//   })
// }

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
  try {
    // const res=await buyGemsSetmeal(user.value,interactData.setmealId);
    // if(!res) throw new Error('Order failed');

    // const PayRes=await onlypay(res,process.env.NODE_ENV !== 'production');
    // const data=PayRes.data;
    // if(data?.payParams?.payUrl){
    //   //当前页面直接打开
    //   window.location.href = data.payParams.payUrl;
    //   //新标签页打开
    //   // const newWindow = window.open('about:blank', '_blank');
    //   // newWindow.location.href = data.payParams.payUrl;
    // }else{
    //   throw new Error('URL error');
    // }

    const payRes = await cryptoPay(
      user.value.user_id,
      interactData.setmealId
    )
    const payUrl = payRes?.invoice_url
    if (payUrl) {
      //当前页面直接打开
      window.location.href = payUrl
      //新标签页打开
      // const newWindow = window.open('about:blank', '_blank');
      // newWindow.location.href = payUrl;
    } else {
      throw new Error('URL error')
    }

  } catch (err) {
    console.error('failed to purchase', err)
    action({
      title: t('common.error'),
      message: t('store.failedPurchase'),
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
        transform: scale(1.2) translateY(-10%);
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

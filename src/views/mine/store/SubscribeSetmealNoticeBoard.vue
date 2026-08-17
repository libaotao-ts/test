<template>
  <!--  @click="dialogVisible=true" -->
  <div
    class="setmeal-item"
    v-for="(setmeal, index) in props.setmealList"
    :key="index"
    @mouseenter="handleMouseEnter(index)"
    :class="{ selected: isSelectedIx === index }"
  >
    <div class="setmeal-time-text">{{ translateSetmealTitle(setmeal.data.title) }}</div>
    <div class="setmeal-price">{{ setmeal.data.price }}</div>
    <div class="setmeal-day-price">{{ translatePriceDetail(setmeal.data.priceDetail) }}</div>
    <div class="line"></div>
    <div class="setmeal-power" v-for="(powerItem, index) in setmeal.data.powerList" :key="index">
      <!-- v-if="!isBelow" -->
      <div class="setmeal-power-icon" >
        <el-icon color="#fff">
          <Check />
        </el-icon>
      </div>
      <div class="setmeal-power-text">
        <span>
          {{ filterKeyword(spearateWord(translatePowerContent(powerItem.data.content))).keywordArray.join(' ') }}
        </span>
        {{ filterKeyword(spearateWord(translatePowerContent(powerItem.data.content))).otherArray.join(' ') }}
      </div>
    </div>
    <div class="setmeal-bottom-btn-placeholder"></div>
    <div class="setmeal-bottom-btn pointer" :class="{ 'setmeal-bottom-btn--small-text': isLongTextLocale, 'setmeal-bottom-btn--fr-text': isFrLocale }" @click="handleSubscriptionClick(setmeal)">{{ t('subscribe.buyNow') }}</div>
  </div>
</template>

<script setup lang="ts">
import { useMainStore } from '@/store/main'
import { createPayUrl, getCurrentPaymentMethod, navigateToPayment, openPendingPaymentWindow } from '@/utils/paymentRouter.ts'
import { ga4BeginCheckout } from '@/utils/ga4.ts'
import { Check } from '@element-plus/icons-vue'
import { useMediaQuery } from '@vueuse/core'
import { ElLoading, ElMessage } from 'element-plus'
import { computed, inject, ref } from 'vue'
import { logEvent } from '@/utils/logger'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
    setmealList: any[]
  }>()

const isSelectedIx = ref(Math.floor(props.setmealList.length / 2))

const action = inject('actionDialog') as (power: any) => void

const mainStore = useMainStore()
const user = mainStore.user
const { t, locale } = useI18n()

/** Normalize spacing in content strings for reliable i18n key lookup.
 *  Collapses whitespace and normalizes spacing around hyphens, slashes,
 *  parentheses, and plus signs so that API-returned strings with different
 *  formatting still resolve to the correct translation key. */
const normalizeContent = (str: string): string => {
  return str
    .replace(/\s+/g, ' ')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s*\/\s*/g, '/')
    .replace(/\s*\(\s*/g, '(')
    .replace(/\s*\)/g, ')')
    .replace(/\s*\+\s*/g, '+')
    .trim()
}

// Normalized English content → i18n key mapping
const POWER_CONTENT_I18N_MAP: Record<string, string> = {
  'Unlimited Ultra-Speed Messages': 'store.power.unlimitedMessages',
  'Unlimited UItra-Speed Messages': 'store.power.unlimitedMessages',
  '10 Gems/Day': 'store.power.gems10PerDay',
  '20 Gems/Day': 'store.power.gems20PerDay',
  'Ad-Free': 'store.power.adFree',
  'Pro Model with 16k Memory': 'store.power.proModel16k',
  'Unlimited Use of Inspiration Replies': 'store.power.unlimitedInspiration',
  'Long-Term Memory': 'store.power.longTermMemory',
  '5 Character Images': 'store.power.characterImages5',
  'Unlimited Character Images(100,000+)': 'store.power.unlimitedCharImages',
  '100000+Gems(300)': 'store.power.gemsBonus300',
  'Unlock Advanced Characters': 'store.power.unlockAdvancedChars',
  'More Models': 'store.power.moreModels'
}

// Fallback: keyword-based partial matching for API-returned variants
// that don't exactly match any known format. Ordered most-specific first.
const POWER_CONTENT_PARTIAL_MAP: [string, string][] = [
  ['Unlimited Character Images', 'store.power.unlimitedCharImages'],
  ['100000', 'store.power.gemsBonus300'],
]

/** Translate power content string using i18n, with fallback to original string */
const translatePowerContent = (content: string): string => {
  const normalized = normalizeContent(content)
  // Try exact match first
  const key = POWER_CONTENT_I18N_MAP[normalized]
  if (key) return t(key)
  // Fallback: keyword-based partial match for unexpected API formats
  for (const [pattern, i18nKey] of POWER_CONTENT_PARTIAL_MAP) {
    if (normalized.includes(pattern)) return t(i18nKey)
  }
  return content
}

// Normalized English title → i18n key mapping
const SETMEAL_TITLE_I18N_MAP: Record<string, string> = {
  'Monthly': 'store.setmeal.monthly',
  'Semiannually': 'store.setmeal.semiannually',
  'Yearly': 'store.setmeal.yearly'
}

/** Translate setmeal title using i18n, with fallback to original string */
const translateSetmealTitle = (title: string): string => {
  const key = SETMEAL_TITLE_I18N_MAP[normalizeContent(title)]
  return key ? t(key) : title
}

/** Translate price detail string using parameterized i18n.
 *  Extracts the price portion from "{price}/Week" format and
 *  re-renders it via the localised "store.pricePerWeek" key. */
const translatePriceDetail = (priceDetail: string): string => {
  const match = priceDetail.match(/^(.+)\/(Week)$/i)
  if (match) {
    return t('store.pricePerWeek', { price: match[1] })
  }
  return priceDetail
}

// es/pt-BR/ru/fr have longer "buy now" text that can overflow
const isLongTextLocale = computed(() => ['es', 'pt-BR', 'ru', 'fr'].includes(locale.value))
const isFrLocale = computed(() => locale.value === 'fr')

const isBelow = useMediaQuery('(max-width: 767px)')

// const dialogVisible = ref(false)

// 分离单词
const spearateWord = (str: string) => {
  return str.split(/\s+/) || []
}

// 数字和个别单词是关键字
const isKeyword = (word: string) => {
  if (Number.isInteger(Number(word))) {
    return true
  } else if (word === 'Unlimited') {
    return true
  }
  return false
}

// 筛选关键词
const filterKeyword = (wordArray: string[]) => {
  const keywordArray = []
  const otherArray = []
  wordArray.forEach((word) => {
    if (isKeyword(word)) {
      keywordArray.push(word)
    } else {
      otherArray.push(word)
    }
  })
  return {
    keywordArray,
    otherArray
  }
}

// 订阅套餐失败
const handleSubscriptionFailed = (
  message = t('subscribe.failedPurchaseSubscription'),
  confirmText = t('common.ok')
) => {
  action({
    title: t('common.error'),
    message,
    type: 'fail',
    visible: true,
    confirmText
  })
}

//老订阅
// const handleSubscriptionClick = (item: any) => {
//   if (!item || !item.interact_data || !item.interact_data.setmealId) {
//     return
//   }

//   if (user?.user_id) {
//     ElLoading.service({
//       lock: true,
//       text: 'Loading',
//       background: 'rgba(0, 0, 0, 0.7)',
//       customClass: 'el-custom-loading'
//     })
//     buySubscription(user, item.interact_data.setmealId)
//       .then((res) => {
//         if (res) {
//           console.log('subscribe res: ', res)
//           onlypay(res, process.env.NODE_ENV !== 'production').then((res2: any) => {
//             const data = res2.data
//             console.log('sign onlypay params: ', data)
//             if (data.payParams && data.payParams.payUrl) {
//               openUrl(data.payParams.payUrl)
//             } else {
//               handleSubscriptionFailed('Happend an unexpected error, please try again later')
//             }
//           })
//         } else {
//           handleSubscriptionFailed('Happend an unexpected error, please try again later')
//         }
//       })
//       .catch((err) => {
//         console.log('err', err)
//         handleSubscriptionFailed('Happend an unexpected error, please try again later')
//       })
//       .finally(() => {
//         ElLoading.service().close()
//       })
//   } else {
//     handleSubscriptionFailed('Please login first')
//   }
// }

//重写订阅
const handleSubscriptionClick = async(item:any) => {
  //校验套餐ID和用户登录状态
  if (!item?.interact_data?.setmealId) return
  if (!user?.user_id) {
    handleSubscriptionFailed(t('subscribe.pleaseLoginFirst'))
    return
  }
  // 不允许降级购买
  const userpro = user.product?.split('.').pop()
  const productPro = item.interact_data.setmealId.split('.').pop()

  // 定义优先级
  const priority = {
    yearly: 3, // 年度套餐，优先级最高
    semiannually: 2, // 半年套餐
    monthly: 1 // 月度套餐
  }
  if (priority[userpro] > priority[productPro]) {
    ElMessage({
      showClose: true,
      message: t('subscribe.downgradeNotAllowed'),
      type: 'warning'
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
  //请求套餐
  const pendingPaymentWindow = openPendingPaymentWindow()
  try {
    const paymentMethod = getCurrentPaymentMethod()
    logEvent('click_buy_subscription', {
      product: item.interact_data.setmealId,
      payment_method: paymentMethod
    })
    ga4BeginCheckout({
      itemId: item.interact_data.setmealId,
      itemName: item.data.title ?? item.interact_data.setmealId,
      category: 'subscription',
      priceStr: item.data.price ?? '',
      paymentMethod
    })

    const payUrl = await createPayUrl({
      user,
      productId: item.interact_data.setmealId,
      scene: 'subscription'
    })

    logEvent('create_payment_success', {
      scene: 'subscription',
      product: item.interact_data.setmealId,
      payment_method: paymentMethod
    })

    navigateToPayment(payUrl, pendingPaymentWindow)
  } catch (err: any) {
    if (pendingPaymentWindow && !pendingPaymentWindow.closed) {
      pendingPaymentWindow.close()
    }
    console.error('Subscription error:', err)
    handleSubscriptionFailed(err?.message || t('common.unexpectedErrorTryLater'))
    logEvent('subscription_error', {
      product: item.interact_data.setmealId,
      payment_method: getCurrentPaymentMethod(),
      error_message: err?.message || 'unknown_error'
    })
  } finally {
    Loading.close()
  }
}
const handleMouseEnter = (index: number) => {
  isSelectedIx.value = index
}
</script>

<style lang="scss" scoped>
  .setmeal-item {
    width: calc(100% - 2px);
    max-width: 385px;
    height: 100%;
    background: var(--subscribe-setmeal-notice-board-bg, #281a3f);
    border-radius: 40px;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;

    .setmeal-time-text {
      padding: 0 26px;
      height: 40px;
      border: 1px solid #c2ccff;
      margin-top: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 20px;
      font-weight: 500;
    }

    .setmeal-price {
      font-size: calc(16px + 1vw);
      margin-top: 15px;
      color: #fff;
      font-weight: 600;
    }

    .setmeal-day-price {
      width: 100%;
      height: 30px;
      text-align: center;
      color: #fff;

      span {
        color: #9f92c1;
      }
    }

    .line {
      width: 60%;
      height: 1px;
      background-color: rgba(204, 174, 243, 0.5);
      margin-bottom: 10px;
    }

    .setmeal-power {
      display: flex;
      align-items: center;
      width: 90%;
      margin-bottom: 10px;
      gap: 12px;

      .setmeal-power-icon {
        width: 24px;
        height: 24px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        background-color: #665096;
      }

      .setmeal-power-text {
        font-size: calc(12px + 0.4vw);
        color: #9f92c1;
      }

      span {
        color: #fff;
        font-size: calc(14px + 0.4vw);
      }
    }

    .setmeal-bottom-btn-placeholder {
      width: 100%;
      height: 100px;
    }

    .setmeal-bottom-btn {
      width: 60%;
      height: 40px;
      padding: 25px 0px;
      background-color: #5f576b;
      color: #fff;
      font-weight: 500;
      font-size: calc(12px + 0.8vw);
      border-radius: 10px;
      box-sizing: border-box;
      border: 1px solid transparent;
      display: flex;
      align-items: center;
      justify-content: center;
      position: absolute;
      bottom: 4%;
    }

    .setmeal-bottom-btn:hover {
      border: 1px solid transparent;
    }

    .setmeal-bottom-btn--small-text {
      font-size: calc(10px + 0.6vw) !important;
      white-space: nowrap;
    }

    .setmeal-bottom-btn--fr-text {
      font-size: calc(9px + 0.5vw) !important;
      white-space: nowrap;
    }
  }

  .setmeal-item.selected {
    background: linear-gradient(180deg, #752aef 0%, #281a3f 100%);

    .setmeal-time-text {
      border: 1px solid #f83f45;
      color: #ff9d73;
      margin-top: 20px;
    }

    .setmeal-price {
      color: #f83f45;
    }

    .setmeal-day-price {
      color: #f83f45;
    }

    .setmeal-power {
      .setmeal-power-icon {
        background-color: #9d74fe;
      }
    }

    .setmeal-bottom-btn {
      background: linear-gradient(90deg, #fffbf2 2.88%, #fef5e0 51.44%, #f5bcf1 100%);
      color: #000;
    }
  }

  @media (max-width:767px) {
    .setmeal-item{
      display: flex;
      flex-direction: column;
      justify-content: start;
      align-items: center;

      border-radius: 25px 25px 15px 25px;
      &::before{
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        // border-left: 1px solid white;
        // border-top: 1px solid white;

        border:1px solid white;
        border-radius: 25px 25px 15px 25px;
      }

      .setmeal-time-text{
        width: 50%;
        height: 40px;
        margin-top: 0;

        background:linear-gradient(to top,
        rgba(99, 96, 106, 1),
        rgba(32, 21, 50, 1)
        );
        border: 1px solid rgba(124, 123, 124, 1);
        border-radius: 0 0 30px 30px;

        font-size: 22px;
        font-weight: 400;
        color: white;
      }
      .setmeal-price{
        font-family: 'SF Pro Rounded', sans-serif;
        font-size: 46px;
        font-weight: 600;
        margin-top: 10px;
        margin-left: -50%;
      }
      .setmeal-day-price{
        font-family: 'SF Pro Rounded', sans-serif;
        font-size: 20px;
        font-weight: 400;
        margin-top: -5px;
        margin-left: -50%;
        margin-bottom: 15px;
      }
      .line{
        display: none;
      }
      .setmeal-power{
        .setmeal-power-text{
          font-family: 'SF Pro Rounded', sans-serif;
          font-size: 18px;
          font-weight: 500;
          span{
            font-family: Arial, Helvetica, sans-serif;
            font-size: 20px;
            font-weight: 550;
          }
        }
      }
      .setmeal-bottom-btn-placeholder{
        height: 40px;
      }
      .setmeal-bottom-btn{
        width: 45%;
        padding: 25px 0;
        border-radius: 20px;

        font-family: 'SF Pro Rounded', sans-serif;
        font-size: 25px;
        font-weight:600;

        top:75px;
        right: 5%;
      }
      .setmeal-bottom-btn--small-text {
        font-size: 17px !important;
        white-space: nowrap;
      }
      .setmeal-bottom-btn--fr-text {
        font-size: 14px !important;
        white-space: nowrap;
      }
    }
    .setmeal-item.selected{
      background: linear-gradient(to right,
      rgb(81, 22, 174) 0%,
      rgba(40, 26, 63, 1) 100%);
      .setmeal-time-text{
        width: 50%;
        height: 40px;
        margin-top: 0;

        background:linear-gradient(to right,
        rgba(157, 116, 254, 1),
        rgba(129, 79, 255, 1)
        );
        border: 1px solid rgba(124, 123, 124, 1);
        border-radius: 0 0 30px 30px;

        font-size: 22px;
        font-weight: 400;
        color: white;
      }
      .setmeal-price{
        background: linear-gradient(to right,
        rgba(255, 157, 115, 1),
        rgba(248, 63, 69, 1)
        );
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        color: transparent;
      }
      .setmeal-day-price{
        color: rgba(251, 101, 88, 1);
      }
    }
  }
</style>

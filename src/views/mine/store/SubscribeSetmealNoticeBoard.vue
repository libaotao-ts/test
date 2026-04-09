<template>
  <!--  @click="dialogVisible=true" -->
  <div
    class="setmeal-item"
    v-for="(setmeal, index) in props.setmealList"
    :key="index"
    @mouseenter="handleMouseEnter(index)"
    :class="{ selected: isSelectedIx === index }"
  >
    <div class="setmeal-time-text">{{ setmeal.data.title }}</div>
    <div class="setmeal-price">{{ setmeal.data.price }}</div>
    <div class="setmeal-day-price">{{ setmeal.data.priceDetail }}</div>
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
          {{ filterKeyword(spearateWord(powerItem.data.content)).keywordArray.join(' ') }}
        </span>
        {{ filterKeyword(spearateWord(powerItem.data.content)).otherArray.join(' ') }}
      </div>
    </div>
    <div class="setmeal-bottom-btn-placeholder"></div>
    <div class="setmeal-bottom-btn pointer" @click="handleSubscriptionClick(setmeal)">Buy Now</div>
  </div>
</template>

<script setup lang="ts">
  import { useMainStore } from '@/store/main'
  import { onlypay,cryptoPay } from '@/utils/api'
  import { openUrl } from '@/utils/common.ts'
  import { buySubscription } from '@/utils/interact_custom/buy'
  import { Check } from '@element-plus/icons-vue'
  import { useMediaQuery } from '@vueuse/core'
  import { ElLoading, ElMessage } from 'element-plus'
  import { inject, ref } from 'vue'
  import { trackEvent } from '@/utils/api'

  const props = defineProps<{
    setmealList: any[]
  }>()

  const isSelectedIx = ref(Math.floor(props.setmealList.length / 2))

  const action = inject('actionDialog') as (power: any) => void

  const mainStore = useMainStore()
  const user = mainStore.user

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
    message = 'Failed to purchase subscription',
    confirmText = 'OK'
  ) => {
    action({
      title: 'Failed',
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
  const handleSubscriptionClick=async (item:any)=>{
    //校验套餐ID和用户登录状态
    if(!item?.interact_data?.setmealId) return;
    if(!user?.user_id){
      handleSubscriptionFailed('Please login first');
      return;
    }
    // 不允许降级购买
    const userpro = user.product?.split('.').pop();
    const productPro = item.interact_data.setmealId.split('.').pop();

    // 定义优先级
    const priority = {
        yearly: 3, // 年度套餐，优先级最高
        semiannually: 2, // 半年套餐
        monthly: 1 // 月度套餐
    };
    if(priority[userpro]>priority[productPro]){
      ElMessage({
        showClose: true,
        message: 'Subscription downgrades are not allowed.',
        type: 'warning',
      })
      return;
    }
    //开启加载
    const Loading=ElLoading.service({
      lock: true,
      text: 'Loading',
      background: 'rgba(0, 0, 0, 0.7)',
      customClass: 'el-custom-loading'
    });
    //请求套餐
    try{
      //创建订单并获取参数
      // const orderRes=await buySubscription(
      //     user,
      //     item.interact_data.setmealId
      // );

      //const orderRes2=await cryptoPay
      // if(!orderRes) throw new Error('Order creation failed');

      // const payRes=await onlypay(orderRes,process.env.NODE_ENV !== 'production');
      const payRes=await cryptoPay(
        user.user_id,
        item.interact_data.setmealId
      );

      // const payUrl=payRes?.data?.payParams?.payUrl;
      const payUrl=payRes?.invoice_url;
      //跳转支付页面（应对Safari跳转拦截，两种方式根据需求修改）
      if(payUrl){
        //当前页面直接打开
        window.location.href = payUrl;
        //新标签页打开
        // const newWindow = window.open('about:blank', '_blank');
        // newWindow.location.href = payUrl;
      }
      else{
        throw new Error('URL error');
      }

      trackEvent({
        click_buy_subscription: {
          product: item.interact_data.setmealId
        }
      })
    }
    catch(err){
      console.error('Subscription error:',err);
      handleSubscriptionFailed(err.message);
      trackEvent({
        subscription_error: {
          product: item.interact_data.setmealId,
          error_message: err.message
        }
      })
    }
    finally{
     Loading.close();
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

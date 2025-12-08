<template>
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
      <div class="setmeal-power-icon" v-if="!isBelow">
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
  import { onlypay } from '@/utils/api'
  import { openUrl } from '@/utils/common.ts'
  import { buySubscription } from '@/utils/interact_custom/buy'
  import { Check } from '@element-plus/icons-vue'
  import { useMediaQuery } from '@vueuse/core'
  import { ElLoading } from 'element-plus'
  import { inject, ref } from 'vue'

  const props = defineProps<{
    setmealList: any[]
  }>()

  const isSelectedIx = ref(Math.floor(props.setmealList.length / 2))

  const action = inject('actionDialog') as (power: any) => void

  const mainStore = useMainStore()
  const user = mainStore.user

  const isBelow = useMediaQuery('(max-width: 767px)')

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

  // 订阅套餐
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

  // 正式订阅
  const handleSubscriptionClick = (item: any) => {
    if (!item || !item.interact_data || !item.interact_data.setmealId) {
      return
    }

    if (user?.user_id) {
      ElLoading.service({
        lock: true,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
        customClass: 'el-custom-loading'
      })
      buySubscription(user, item.interact_data.setmealId)
        .then((res) => {
          if (res) {
            console.log('subscribe res: ', res)
            onlypay(res, process.env.NODE_ENV !== 'production').then((res2: any) => {
              const data = res2.data
              console.log('sign onlypay params: ', data)
              if (data.payParams && data.payParams.payUrl) {
                openUrl(data.payParams.payUrl)
              } else {
                handleSubscriptionFailed('Happend an unexpected error, please try again later')
              }
            })
          } else {
            handleSubscriptionFailed('Happend an unexpected error, please try again later')
          }
        })
        .catch((err) => {
          console.log('err', err)
          handleSubscriptionFailed('Happend an unexpected error, please try again later')
        })
        .catch((err) => {
          console.log('err', err)
          handleSubscriptionFailed('Happend an unexpected error, please try again later')
        })
        .finally(() => {
          ElLoading.service().close()
        })
    } else {
      handleSubscriptionFailed('Please login first')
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
</style>

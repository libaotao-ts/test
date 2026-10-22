<template>
  <div class="benefits">
    <div class="benefits-box">
      <!-- 关闭按钮 -->
      <div class="benefits-close-btn pointer" @click="setStore.showBenefits = false">
        <img src="@/assets/pic/close.png" alt="" />
      </div>
      <!-- header -->
      <div class="benefits-header">
        <div class="benefits-gift-img"><img src="@/assets/pic/gift.png" alt="" /></div>
        <div class="benefits-title">{{ t('menu.giftCenter') }}</div>
        <div class="benefits-star"><img src="@/assets/pic/star.png" alt="" /></div>
        <div class="benefits-coins-box pointer" @click="clickCoins">
          <img class="benefit-gem" src="@/assets/pic/coins.png" alt="" />
          <div class="benefits-coins-count">{{ gems }}</div>
        </div>
      </div>
      <!-- 每日签到卡片：对齐 iOS Benefits Center 置顶位置，未登录不显示 -->
      <CheckInCard
        v-if="user"
        v-bind="checkInCardProps"
        class="benefits-checkin-card"
        @claim="handleCheckInClaim"
        @get-more="handleCheckInGetMore"
      />
      <!-- 每日任务 -->
      <div class="benefits-item" v-for="item in dialyTask" :key="item.task_id">
        <div class="benefits-item-icon"><img src="../../assets/pic/sublogo.png" alt="" /></div>
        <div class="benefits-item-text-box">
          <div class="benefits-item-title">{{ item.title }}</div>
          <div class="benefits-item-span">{{ item.subtitle }}</div>
        </div>
        <div class="benefits-item-coins">
          <img src="@/assets/pic/coins2.png" alt="" />
          <div class="benefits-item-coins-count">{{ item.reward }}</div>
        </div>
        <div
          class="benefits-item-btn"
          :class="item.state ? (item.state === 1 ? 'item-btn1' : 'item-btn2') : ''"
          @click="claimTask(item)"
        >
          {{ item.state ? t('claim.claim') : t('common.go') }}
        </div>
      </div>
      <!-- 任务标题 -->
      <div class="benefit-center">
        <div class="benefit-center-left">
          <div class="benefit-center-left-title">{{ t('benefits.dailyTasks') }}</div>
          <div class="benefit-center-left-span">{{ t('benefits.completeTasksToGetGems') }}</div>
        </div>
        <div class="benefit-center-right"><img src="@/assets/pic/coinsIcn.png" alt="" /></div>
      </div>
      <!-- 任务栏 -->
      <div class="benefits-item" v-for="item in taskArr" :key="item.task_id">
        <div class="benefits-item-icon">
          <img :src="resolveTaskIcon(item.icon)" alt="" />
        </div>
        <div class="benefits-item-text-box">
          <div class="benefits-item-title">{{ item.title }}</div>
          <div class="benefits-item-span">{{ item.subtitle }}</div>
        </div>
        <div class="benefits-item-coins">
          <img src="@/assets/pic/coins2.png" alt="" />
          <div class="benefits-item-coins-count">{{ item.reward }}</div>
        </div>
        <div
          class="benefits-item-btn"
          :class="item.state ? (item.state === 1 ? 'item-btn1' : 'item-btn2') : ''"
          @click="claimTask(item)"
        >
          {{ item.state ? t('claim.claim') : t('common.go') }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import defaultTaskIcon from '@/assets/pic/sublogo.png'
import CheckInCard from '@/views/CheckIn/CheckInCard.vue'
import { useCheckIn } from '@/views/CheckIn/useCheckIn.ts'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { router } from '@/router'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { getTask, getTaskReward } from '@/utils/api'
import { parseActionParams } from '@/utils/global'
import { getStorePath, isStoreRoute } from '@/utils/storeEntry'
import { ElLoading } from 'element-plus'
import { storeToRefs } from 'pinia'
import { inject, onMounted, onUnmounted, computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

useSetFontSize()

const action = inject('actionDialog') // action弹窗

const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)
const route = useRoute()
const setStore = settingStore()
const { t } = useI18n()
const gems = ref(0)
const dialyTask = ref([
  {
    task_id: 'a0537a2e-0c5d-4f9d-9a46-c086fc1cb234',
    icon: 'sublogo',
    title: t('benefits.getFreeDailyGems'),
    subtitle: t('benefits.subscribeGet10GemsInstantly'),
    reward: 10,
    action: 'aichat://store',
    state: 0
  }
])
const taskArr = ref()

const resolveTaskIcon = (icon) => {
  try {
    return require(`@/assets/pic/${icon}.png`)
  } catch (error) {
    return defaultTaskIcon
  }
}

const clickCoins = () => {
  setStore.showBenefits = false
  router.push(getStorePath())
}

// === 每日签到卡片：与签到弹窗共用 useCheckIn 控制器，状态经当天缓存天然同步 ===
const checkIn = useCheckIn({ trackPlace: 'gift_center' })

const checkInCardProps = computed(() => ({
  rewards: checkIn.rewards.value,
  day: checkIn.checkinState.value.day,
  isReceive: checkIn.checkinState.value.isReceive,
  subscriptionReward: checkIn.subscriptionReward.value,
  habitCardReward: checkIn.habitCardReward.value,
  hasFullBenefits: checkIn.hasFullBenefits.value,
  claiming: checkIn.claiming.value
}))

const handleCheckInClaim = async() => {
  await checkIn.claimCheckIn()
  // 领取成功后同步任务列表与头部余额显示（用户刷新由控制器统一负责）。
  if (checkIn.checkinState.value.isReceive) await fetchTaskData()
}

const handleCheckInGetMore = () => {
  setStore.showBenefits = false
  if (!isStoreRoute(route)) {
    router.push({ path: getStorePath() })
  }
}

onMounted(async() => {
  document.body.style.overflow = 'hidden'

  const loading = ElLoading.service({
    lock: false,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  await mainStore.$hydrate()
  if (user.value) {
    await fetchTaskData()
  } else {
    watch(user, async(newValue) => {
      if (newValue) {
        await fetchTaskData()
      }
    })
  }

  loading.close()
})

onUnmounted(() => {
  document.body.style.overflow = 'auto'
})

// 获取任务数据
const fetchTaskData = async() => {
  try {
    const res = await getTask({
      userId: user.value.user_id
    })

    // console.log('task data', res)

    gems.value = res.gems
    if (Array.isArray(res.task) && res.task.length > 0) {
      if (res.task.length > 1) {
        dialyTask.value = res.task[0].tasks
        taskArr.value = res.task[1].tasks.filter((item) => item.icon !== 'ads')
      } else {
        dialyTask.value = {}
        taskArr.value = res.task[0].tasks.filter((item) => item.icon !== 'ads')
      }
      // console.log('taskArr', taskArr.value)
    }
  } catch (error) {
    // console.error('task 请求失败:', error)
  }
}

const claimTask = async(data) => {
  const obj = parseActionParams(data.action)

  if (obj.action === 'store') {
    setStore.showBenefits = false
    if (!isStoreRoute(route)) {
      router.push({ path: getStorePath() })
    }
    // router.push({
    //   path: '/store',
    //   query: {
    //     isTask: 'true'
    //   }
    // })
  }

  if (obj.action === 'chat') {
    setStore.showBenefits = false
    router.push('/home')
  }

  if (obj.action == 'action') {
    action({
      title: obj?.title || t('create.tips'),
      message: obj?.message || t('benefits.notMeetingConditionsForReceiving'),
      type: 'warn',
      confirmText: obj?.confirmTitle || t('common.ok')
    })
    return
  }

  // state 1 未领取 2 已领取
  if (obj.action === 'reward') {
    const loading = ElLoading.service({
      lock: false,
      text: t('common.loading'),
      background: 'rgba(0, 0, 0, 0.7)',
      customClass: 'el-custom-loading'
    })

    try {
      const res = await getTaskReward({
        userId: user.value?.user_id,
        taskId: data.task_id
      })
      console.log('getTaskReward 响应:', res)
      mainStore.updateUser()
      mainStore.queryUserHistory()
      await fetchTaskData()

      setStore.showGetGems = true
      setStore.rewardGemsCount = res.task && res.task.reward ? res.task.reward : '+'
    } catch (error) {
      console.error('getTaskReward 请求失败:', error)
    } finally {
      loading.close()
    }
  }

  if (obj.action === 'login') {
    // setStore.showBenefits = false
    setStore.showLogin = true
  }
}
</script>

<style lang="scss" scoped>
  .benefits {
    width: 100dvw;
    height: 100dvh;
    min-width: 0;
    box-sizing: border-box;
    overflow: hidden;
    display: flex;
    justify-content: center;
    align-items: center;
    background: #0f0617e0;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 999;
    padding: 10px 0;

    ::-webkit-scrollbar:horizontal {
      width: 0;
      height: 0;
      display: none;
    }

    ::-webkit-scrollbar {
      width: 0;
      height: 0;
      display: none;
    }

    .benefits-box {
      scrollbar-width: none;
      width: calc(100% - 40px);
      // 桌面/全屏下限制内容宽度：签到卡片是 7 列等分，铺满 1920 宽时每格被拉得
      // 很扁、任务行也空得发虚。移动端仍按屏幕宽度自适应。
      max-width: 560px;
      min-width: 0;
      box-sizing: border-box;
      margin: 20px;
      border: 2px solid #9483ff;
      // height: 700px;
      max-height: 90vh;
      border-radius: 46px;
      background: linear-gradient(to bottom, #332940, #0e031d);
      padding: 30px;
      padding-top: 10px;
      overflow-y: auto;
      overflow-x: hidden;
      padding-bottom: 50px;

      .benefits-checkin-card {
        margin-bottom: 12px;
      }

      .benefits-close-btn {
        position: sticky;
        top: 0;
        z-index: 10;
        width: 26px;
        height: 26px;
        margin-left: auto;

        &::before {
          content: '';
          position: absolute;
          top: -10px;
          right: 0;
          left: -2000px;
          height: 36px;
          background: #332940;
          z-index: -1;
          pointer-events: none;
        }

        img {
          width: 100%;
          height: 100%;
          position: relative;
          z-index: 1;
        }
      }

      .benefits-header {
        width: calc(100% - 20px);
        display: flex;
        align-items: center;
        position: relative;
        margin-left: 10px;
        margin-bottom: 20px;
        margin-top: 10px;

        .benefits-gift-img {
          width: 70px;
          height: 70px;
          display: flex;
          align-items: center;
          justify-content: center;

          img {
            max-width: 100%;
            max-height: 100%;
          }
        }

        .benefits-title {
          color: #fff;
          font-size: 20px;
          margin-left: 10px;
          font-weight: 500;
        }

        .benefits-star {
          width: 14px;
          height: 14px;
          position: absolute;
          left: 200px;
          top: 10px;

          img {
            max-width: 14px;
            max-height: 14px;
          }
        }

        .benefits-coins-box {
          display: flex;
          align-items: center;
          justify-content: center;
          margin-left: auto;
          border: 1px solid #fff;
          padding: 3px 10px;
          border-radius: 8px;

          .benefit-gem{
            width: 18px;
            height: 18px;
          }

          .benefits-coins-count {
            font-size: 14px;
          }
        }
      }

      .benefits-item {
        width: calc(100% - 20px);
        max-width: 100%;
        min-width: 0;
        box-sizing: border-box;
        height: 90px;
        // 方向跟随 <html dir>：阿拉伯语 rtl 下自动镜像，其他语言保持从左到右
        margin-inline-start: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 5px 10px;
        border: 1px solid #826efe;
        border-radius: 12px;
        margin-top: 20px;

        .benefits-item-icon {
          margin-inline-end: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 60px;
          height: 100%;

          img {
            width: 48px;
            height: 48px;
            max-width: 100%;
            max-height: 100%;
            object-fit: cover;
          }
        }

        .benefits-item-text-box {
          flex: 1;
          min-width: 0;
          overflow: hidden;
          text-align: start;
          .benefits-item-title {
            font-size: 15px;
            color: #fff;
          }

          .benefits-item-span {
            color: #a28fad;
            font-size: 15px;
          }
        }

        .benefits-item-coins {
          flex: 0 0 48px;
          width: 48px;
          height: 48px;
          margin: 0 12px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;

          img {
            width: 48px;
            height: 48px;
            object-fit: contain;
          }

          .benefits-item-coins-count {
            margin-top:10px;
            position: absolute;
            inset: 50% auto auto 50%;
            transform: translate(-50%, -50%);
            color: #fff;
            font-size: 12px;
            font-weight: 600;
            line-height: 1;
            white-space: nowrap;
          }
        }

        .benefits-item-btn {
          flex-shrink: 0;
          font-size: 14px;
          min-width: 74px;
          width: fit-content;
          height: 46px;
          background-color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e34edb;
          border-radius: 8px;
          color: #e34edb;
          cursor: pointer;
          line-height: 1;
          white-space: nowrap;
          word-break: keep-all;
          padding: 0 12px;
        }

        .item-btn1 {
          color: #fff;
          background: linear-gradient(to right, #9d74fe, #814fff);
          border: none;
        }

        .item-btn2 {
          color: #fff;
          background-color: gray;
          border: none;
          cursor: default;
        }
      }

      .benefit-center {
        width: calc(100% - 20px);
        display: flex;
        align-items: center;
        justify-content: space-between;
        position: relative;
        margin-left: 10px;
        margin-bottom: 20px;
        margin-top: 30px;

        .benefit-center-left {
          color: #fff;

          .benefit-center-left-span {
            color: #a28fad;
            font-size: 14px;
            margin-top: 5px;
          }
        }

        .benefit-center-right {
          width: 50px;
          height: 50px;

          img {
            max-width: 100%;
            max-height: 100%;
          }
        }
      }
    }
  }
</style>

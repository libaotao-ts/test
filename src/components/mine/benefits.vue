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
      <div
        class="share-creation-card"
        role="button"
        tabindex="0"
        @click="showShareCreationDialog = true"
      >
        <div class="share-creation-icon" aria-hidden="true">✦</div>
        <div class="share-creation-copy">
          <div class="share-creation-title">{{ t('benefits.shareCreation.title') }}</div>
          <div class="share-creation-description">{{ t('benefits.shareCreation.description') }}</div>
        </div>
        <div class="share-creation-action-group">
          <div class="share-creation-reward">
            <img class="day-icon" :src="dayIcon" alt="" aria-hidden="true" />
            <span>+50</span>
          </div>
          <div class="share-creation-action">{{ t('benefits.taskCenter.earnGems') }} →</div>
        </div>
      </div>
      <button class="invite-friends-card" type="button" @click="openInviteDialog">
        <div class="invite-friends-icon">♧</div>
        <div class="invite-friends-copy">
          <div class="invite-friends-title">{{ t('benefits.invite.title') }}</div>
          <div class="invite-friends-description">{{ t('benefits.invite.description') }}</div>
        </div>
        <div class="invite-friends-action-group">
          <div class="invite-friends-reward">
            <img class="day-icon" :src="dayIcon" alt="" aria-hidden="true" />
            <span>+100</span>
          </div>
          <div class="invite-friends-action">{{ t('benefits.invite.inviteFriend') }} →</div>
        </div>
      </button>
      <!-- 社群任务：本地 mock 数据，沿用每日任务的展示样式 -->
      <div class="benefit-center">
        <div class="benefit-center-left">
          <div class="benefit-center-left-title">{{ t('benefits.taskCenter.socialTasks') }}</div>
          <div class="benefit-center-left-span">{{ t('benefits.taskCenter.followToEarnGems') }}</div>
        </div>
        <div class="benefit-center-right"><img src="@/assets/pic/coinsIcn.png" alt="" /></div>
      </div>
      <div class="benefits-item" v-for="item in socialTaskGroup.tasks" :key="item.task_id">
        <div class="benefits-item-icon">
          <img :src="resolveSocialTaskIcon(item.icon)" alt="" />
        </div>
        <div class="benefits-item-text-box">
          <div class="benefits-item-title">{{ item.title }}</div>
          <div class="benefits-item-span">
            {{ t('benefits.taskCenter.followOnPlatform', { platform: item.title }) }}
          </div>
        </div>
        <div class="benefits-item-coins">
          <img src="@/assets/pic/coins2.png" alt="" />
          <div class="benefits-item-coins-count">{{ item.reward }}</div>
        </div>
        <div
          class="benefits-item-btn"
          :class="item.state === 2 ? 'item-btn2' : item.state ? 'item-btn1' : ''"
          @click="claimTask(item)"
        >
          {{ item.state === 2 ? t('claim.claimed') : item.state ? t('claim.claim') : t('common.go') }}
        </div>
      </div>
      <!-- 每日任务 -->
      <div class="benefits-item" v-for="item in dialyTask" :key="item.task_id">
        <div class="benefits-item-icon"><img :src="resolveDailyTaskIcon(item)" alt="" /></div>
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
          :class="item.state === 2 ? 'item-btn2' : item.state ? 'item-btn1' : ''"
          @click="claimTask(item)"
        >
          {{ item.state === 2 ? t('claim.claimed') : item.state ? t('claim.claim') : t('common.go') }}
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
        <div class="benefits-item-icon"><img :src="resolveTaskIcon(item.icon)" alt="" /></div>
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
          :class="item.state === 2 ? 'item-btn2' : item.state ? 'item-btn1' : ''"
          @click="claimTask(item)"
        >
          {{ item.state === 2 ? t('claim.claimed') : item.state ? t('claim.claim') : t('common.go') }}
        </div>
      </div>

    </div>
    <ShareCreationDialog v-model="showShareCreationDialog" :gems="gems" />
    <InviteDialog v-model="showInviteDialog" :user-id="user?.user_id" />
  </div>
</template>

<script setup>
import socialXIcon from '@/assets/pic/social_x.png'
import socialTiktokIcon from '@/assets/pic/social_tiktok.png'
import socialInstagramIcon from '@/assets/pic/social_instagram.png'
import socialYoutubeIcon from '@/assets/pic/social_youtube.png'
import socialDiscordIcon from '@/assets/pic/social_discord.png'
import defaultTaskIcon from '@/assets/pic/sublogo.png'
import dailyPeopleIcon from '@/assets/pic/people-icon.png'
import dailyTimeIcon from '@/assets/pic/time.png'
import dailyMessageIcon from '@/assets/pic/message.png'
import dayIcon from '@/assets/images/subscribe/multi_gems7.png'
import CheckInCard from '@/views/CheckIn/CheckInCard.vue'
import { useCheckIn } from '@/views/CheckIn/useCheckIn.ts'
import ShareCreationDialog from './share-creation-dialog.vue'
import InviteDialog from './invite-dialog.vue'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { router } from '@/router'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { getTaskReward } from '@/utils/api'
import { getCachedTaskList, getSocialTasks, getTaskGroupTasks, isSocialTask as isSocialPlatformTask, preloadTaskList } from '@/utils/taskListCache'
import { parseActionParams } from '@/utils/global'
import { getStorePath, isStoreRoute } from '@/utils/storeEntry'
import { ElLoading, ElMessage } from 'element-plus'
import { storeToRefs } from 'pinia'
import { inject, onMounted, onUnmounted, computed, reactive, ref, watch } from 'vue'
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
const showShareCreationDialog = ref(false)
const showInviteDialog = ref(false)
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
const socialTaskGroup = reactive({
  key: 'social',
  tasks: []
})

const applySocialTasks = (payload) => {
  const tasks = getSocialTasks(payload, user.value?.user_id).map((task) => ({ ...task, state: Number(task.state) || 0 }))
  socialTaskGroup.tasks = tasks
  restoreSocialTaskStates()
}

const fetchSocialTasks = async() => {
  const userId = user.value?.user_id
  const cached = getCachedTaskList(userId)
  if (cached) applySocialTasks(cached)
  try {
    applySocialTasks(await preloadTaskList(userId))
  } catch (error) {
    console.warn('加载社群任务失败:', error)
  }
}

const socialTaskStorageKey = (userId) => `benefits_completed_social_tasks_${userId}`
const socialTaskStateStorageKey = (userId) => `benefits_social_task_states_${userId}`
// localStorage 写入失败（隐私模式/配额满）时的会话内兜底：
// 服务端已经发奖，本次会话里仍要保证任务不会因为存储失败重新出现。
const completedSocialTasksInMemory = new Set()
const socialTaskMemoryKey = (userId, taskId) => `${userId}:${taskId}`

const getCompletedSocialTaskIds = () => {
  if (!user.value?.user_id) return new Set()

  let storedTaskIds = []
  try {
    const taskIds = JSON.parse(localStorage.getItem(socialTaskStorageKey(user.value.user_id)) || '[]')
    storedTaskIds = Array.isArray(taskIds) ? taskIds : []
  } catch {
    storedTaskIds = []
  }

  const result = new Set(storedTaskIds)
  const prefix = `${user.value.user_id}:`
  completedSocialTasksInMemory.forEach((key) => {
    if (key.startsWith(prefix)) result.add(key.slice(prefix.length))
  })
  return result
}

const getSocialTaskStates = () => {
  if (!user.value?.user_id) return {}

  try {
    const states = JSON.parse(localStorage.getItem(socialTaskStateStorageKey(user.value.user_id)) || '{}')
    return states && typeof states === 'object' ? states : {}
  } catch (error) {
    return {}
  }
}

const restoreSocialTaskStates = () => {
  const states = getSocialTaskStates()
  socialTaskGroup.tasks.forEach((item) => {
    if (states[item.task_id] === 1) item.state = 1
  })
}

const removeCompletedSocialTasks = () => {
  // 社群任务已领取后仍保留在列表中，显示「已领取」。
}

const saveCompletedSocialTask = (taskId) => {
  const userId = user.value?.user_id
  if (userId) completedSocialTasksInMemory.add(socialTaskMemoryKey(userId, taskId))
  try {
    const completedTaskIds = getCompletedSocialTaskIds()
    completedTaskIds.add(taskId)
    localStorage.setItem(
      socialTaskStorageKey(userId),
      JSON.stringify([...completedTaskIds])
    )
    return true
  } catch (error) {
    console.error('保存已完成社群任务失败:', error)
    return false
  }
}

const saveSocialTaskState = (taskId, state) => {
  try {
    const states = getSocialTaskStates()
    states[taskId] = state
    localStorage.setItem(
      socialTaskStateStorageKey(user.value.user_id),
      JSON.stringify(states)
    )
  } catch (error) {
    console.error('保存社群任务状态失败:', error)
    return false
  }
}

const SOCIAL_TASK_ICONS = {
  social_x: socialXIcon,
  social_tiktok: socialTiktokIcon,
  social_instagram: socialInstagramIcon,
  social_youtube: socialYoutubeIcon,
  social_discord: socialDiscordIcon
}

const resolveSocialTaskIcon = (icon) => SOCIAL_TASK_ICONS[String(icon || '').toLowerCase()] || defaultTaskIcon

const resolveTaskIcon = (icon) => {
  const key = String(icon || '').trim().toLowerCase()
  if (key === 'message' || key === 'daily_message' || key === 'chat_message') return dailyMessageIcon
  if (key === 'time' || key === 'daily_time' || key === 'clock') return dailyTimeIcon
  if (key === 'people' || key === 'daily_chat' || key === 'chat') return dailyPeopleIcon
  return defaultTaskIcon
}

const clickCoins = () => {
  setStore.showBenefits = false
  router.push(getStorePath())
}

const openInviteDialog = () => {
  showInviteDialog.value = true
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
    await fetchSocialTasks()
    restoreSocialTaskStates()
    await fetchTaskData()
  } else {
    watch(user, async(newValue) => {
      if (newValue) {
        await fetchSocialTasks()
        restoreSocialTaskStates()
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
    const res = await preloadTaskList(user.value?.user_id, { forceRefresh: true })

    // console.log('task data', res)

    gems.value = res.gems
    const dailyTasks = getTaskGroupTasks(res, 'daily')
    const otherTasks = getTaskGroupTasks(res, 'task')
    // 「每日任務」區塊在模板後面，daily 分組要放進 taskArr；
    // 其它一般任務保留在上方的 dialyTask 區塊。
    dialyTask.value = otherTasks.filter((item) => item.icon !== 'ads')
    taskArr.value = dailyTasks.filter((item) => item.icon !== 'ads')
  } catch (error) {
    // console.error('task 请求失败:', error)
  }
}

const claimingTaskIds = new Set()

const rewardTask = async(data) => {
  const loading = ElLoading.service({
    lock: false,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  let res
  try {
    res = await getTaskReward({
      userId: user.value?.user_id,
      taskId: data.task_id
    })
  } catch (error) {
    console.error('getTaskReward 请求失败:', error)
    ElMessage.error(t('common.unexpectedErrorTryLater'))
    loading.close()
    return
  }

  if (!res || typeof res !== 'object' || !res.task || typeof res.task !== 'object') {
    ElMessage.error(t('common.unexpectedErrorTryLater'))
    loading.close()
    return
  }

  // 服务端已确认发奖：先展示奖励，再处理本地状态和列表刷新。
  // 后续刷新失败不能回滚这次成功，也不能让用户以为没领到。
  setStore.showGetGems = true
  setStore.rewardGemsCount = res?.task && res.task.reward ? res.task.reward : '+'

  try {
    // 存储失败时保留会话内兜底并提示用户：本次任务仍会从列表移除，
    // 但下次启动可能重新出现，需要让用户知道而不是静默失败。
    if (!saveCompletedSocialTask(data.task_id)) {
      ElMessage.warning(t('common.unexpectedErrorTryLater'))
    }
    socialTaskGroup.tasks = socialTaskGroup.tasks.filter(item => item.task_id !== data.task_id)
    mainStore.updateUser()
    mainStore.queryUserHistory()
    await fetchTaskData()
    await fetchSocialTasks()
  } catch (error) {
    console.error('领奖后刷新任务失败:', error)
    ElMessage.warning(t('common.unexpectedErrorTryLater'))
  } finally {
    loading.close()
  }
}

const claimTask = async(data) => {
  const taskId = data?.task_id
  if (!taskId || claimingTaskIds.has(taskId)) return
  claimingTaskIds.add(taskId)

  try {
    const obj = parseActionParams(data.action)
    const isSocialTask = isSocialPlatformTask(data)
    const isDiscordTask = data?.icon === 'social_discord'

    // 社群任务需要两步：第一次点击打开平台，第二次点击领取奖励。
    // state: 0 待前往，1 待领取，2 已领取。
    if (isSocialTask && data.state === 2) return
    if (isSocialTask && data.state === 1) {
      await rewardTask(data)
      return
    }

    // Discord 直接使用 url 跳转，不依赖 action 参数。
    if (isDiscordTask && data.state === 0) {
      window.open(data.url, '_blank', 'noopener,noreferrer')
      data.state = 1
      saveSocialTaskState(data.task_id, 1)
      return
    }

    // 社群任务统一使用后端返回的 url 跳转；action 仅作为没有 url 时的兼容兜底。
    if (isSocialTask && data.state === 0) {
      const url = data.url || obj.link
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer')
        data.state = 1
        saveSocialTaskState(data.task_id, 1)
      }
      return
    }

    if (obj.action === 'action' && obj.type === 'elink') {
      const url = obj.link || data.url
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer')
        if (isSocialTask && data.state === 0) {
          data.state = 1
          saveSocialTaskState(data.task_id, 1)
        }
      }
      return
    }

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
      await rewardTask(data)
    }

    if (obj.action === 'login') {
      // setStore.showBenefits = false
      setStore.showLogin = true
    }
  } finally {
    claimingTaskIds.delete(taskId)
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

      .share-creation-card {
        width: calc(100% - 20px);
        min-height: 96px;
        margin: 18px 0 12px 10px;
        padding: 14px 16px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 12px;
        border: 1px solid rgba(130, 110, 254, 0.72);
        border-radius: 18px;
        background: linear-gradient(110deg, rgba(91, 69, 161, 0.34) 0%, rgba(25, 18, 45, 0.94) 100%);
        cursor: pointer;

        &:focus-visible {
          outline: 2px solid #9483ff;
          outline-offset: 2px;
        }

        .share-creation-icon {
          flex: 0 0 56px;
          width: 56px;
          height: 56px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 16px;
          background: linear-gradient(135deg, #9d74fe, #6651db);
          color: #fff;
          font-size: 30px;
          line-height: 1;
        }

        .share-creation-copy {
          min-width: 0;
          flex: 1;

          .share-creation-title {
            color: #fff;
            font-size: 16px;
            font-weight: 600;
            line-height: 1.4;
          }

          .share-creation-description {
            margin-top: 3px;
            color: #a28fad;
            font-size: 13px;
            line-height: 1.5;
          }
        }

        .share-creation-action-group {
          flex: 0 0 auto;
          min-width: 94px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
        }

        .share-creation-reward {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          color: #fff;
          font-size: 14px;
          font-weight: 700;
          line-height: 1;
          white-space: nowrap;

          .day-icon {
            width: 30px;
            height: 24px;
            object-fit: contain;
          }
        }

        .share-creation-action {
          max-width: 120px;
          padding: 6px 10px;
          border-radius: 8px;
          background: linear-gradient(to right, #9d74fe, #814fff);
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          line-height: 1.25;
          text-align: center;
          overflow-wrap: anywhere;
        }
      }

      .invite-friends-card {
        width: calc(100% - 20px);
        min-height: 96px;
        margin: 18px 0 26px 10px;
        padding: 14px 16px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 12px;
        border: 1px solid rgba(130, 110, 254, 0.72);
        border-radius: 18px;
        background: linear-gradient(110deg, rgba(91, 69, 161, 0.34) 0%, rgba(25, 18, 45, 0.94) 100%);
        cursor: pointer;
        color: inherit;
        font: inherit;
        text-align: left;

        &:focus-visible {
          outline: 2px solid #9483ff;
          outline-offset: 2px;
        }

        .invite-friends-icon {
          flex: 0 0 56px;
          width: 56px;
          height: 56px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 16px;
          background: linear-gradient(135deg, #9d74fe, #6651db);
          color: #fff;
          font-size: 38px;
          line-height: 1;
        }

        .invite-friends-copy {
          min-width: 0;
          flex: 1;

          .invite-friends-title {
            color: #fff;
            font-size: 16px;
            font-weight: 600;
            line-height: 1.4;
          }

          .invite-friends-description {
            margin-top: 3px;
            color: #a28fad;
            font-size: 13px;
            line-height: 1.5;
          }
        }

        .invite-friends-action-group {
          flex: 0 0 auto;
          min-width: 94px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
        }

        .invite-friends-reward {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          color: #fff;
          font-size: 14px;
          font-weight: 700;
          line-height: 1;
          white-space: nowrap;

          .day-icon {
            width: 30px;
            height: 24px;
            object-fit: contain;
          }
        }

        .invite-friends-action {
          max-width: 120px;
          padding: 6px 10px;
          border-radius: 8px;
          background: linear-gradient(to right, #9d74fe, #814fff);
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          line-height: 1.25;
          text-align: center;
          overflow-wrap: anywhere;
        }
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
        // 俄语等长文案会让标题和说明超过两行。使用最小高度让卡片随内容增高，
        // 避免固定高度下文字溢出边框并压到下一条任务上。
        height: auto;
        min-height: 90px;
        // 方向跟随 <html dir>：阿拉伯语 rtl 下自动镜像，其他语言保持从左到右
        margin-inline-start: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 10px;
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
            border-radius: 8px;
          }
        }

        .benefits-item-text-box {
          flex: 1;
          min-width: 0;
          overflow: hidden;
          text-align: start;
          overflow-wrap: anywhere;

          .benefits-item-title {
            font-size: 15px;
            color: #fff;
            line-height: 1.35;
          }

          .benefits-item-span {
            color: #a28fad;
            font-size: 15px;
            line-height: 1.4;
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

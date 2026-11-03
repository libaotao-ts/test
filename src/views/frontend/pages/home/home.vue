<template>
  <div class="home" :style="loginBox ? 'height: 100vh; overflow: hidden;' : ''">
    <!-- 侧边栏 -->
    <side-menu class="sidebar-menu" v-model="isShowSide"></side-menu>

    <!-- 主体 -->
    <div class="content">
      <!--顶部消息栏 -->
      <TopMessage
        class="top-message"
        @callParentLogin="changeLoginFn"
        @showSideMenu="isShowSide = true"
      ></TopMessage>
      <!-- 内容区域 -->
      <div class="banxin">
        <!-- <HomeBanner></HomeBanner> -->
        <HomeCate></HomeCate>
        <div class="back-top-btn pointer" v-if="backTopBtn" @click="scrollToTop">
          <el-icon size="24">
            <Top />
          </el-icon>
        </div>
      </div>
    </div>

    <!-- 年龄确认弹窗 -->
    <AgeGate v-model="showAgeGate" @confirm="onAgeConfirm" @close="onAgeClose"></AgeGate>
  </div>
</template>

<script setup>
import TopMessage from '@/components/mine/top-message.vue'
import { useMediaQuery } from '@vueuse/core'
import { onActivated, onMounted, onUnmounted, ref } from 'vue'
// import HomeBanner from './HomeBanner.vue'
import HomeCate from './home-cate.vue'
import AgeGate from './AgeGate.vue'
// import { useRoute } from 'vue-router'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { useMainStore } from '@/store/main'
import { getMessageReward } from '@/utils/api'

useSetFontSize()

const loginBox = ref(false)
const backTopBtn = ref(false)
const isShowSide = ref(false)
const showAgeGate = ref(false)
const MESSAGE_REWARD_IS_RECEIVE_KEY = 'chat_first_message_reward_is_receive'
const MESSAGE_REWARD_NEXT_TASK_ID_KEY = 'chat_first_message_reward_next_task_id'
const MESSAGE_REWARD_REQUESTED_KEY = 'chat_first_message_reward_requested'
const MESSAGE_REWARD_CLAIMED_KEY = 'chat_first_message_reward_claimed'
const MESSAGE_REWARD_STATE_UPDATED_EVENT = 'chat-message-reward-state-updated'

const isBelow = useMediaQuery('(max-width: 767px)')
const mainStore = useMainStore()
mainStore.updateUser()

const getMessageRewardStorageKey = (key, userId) => `${key}_${String(userId || '').trim()}`

const fetchMessageRewardState = async() => {
  const userId = String(
    mainStore.user?.user_id || localStorage.getItem('currentUserId') || ''
  ).trim()
  if (!userId) return

  try {
    const { isReceive, next_task_id } = await getMessageReward({ userId })
    const isReceived = isReceive === true
    localStorage.setItem(
      getMessageRewardStorageKey(MESSAGE_REWARD_IS_RECEIVE_KEY, userId),
      String(isReceived)
    )
    localStorage.setItem(
      getMessageRewardStorageKey(MESSAGE_REWARD_NEXT_TASK_ID_KEY, userId),
      String(next_task_id ?? '')
    )
    if (!isReceived) {
      localStorage.removeItem(getMessageRewardStorageKey(MESSAGE_REWARD_REQUESTED_KEY, userId))
      localStorage.removeItem(getMessageRewardStorageKey(MESSAGE_REWARD_CLAIMED_KEY, userId))
    }
    window.dispatchEvent(new Event(MESSAGE_REWARD_STATE_UPDATED_EVENT))
  } catch (error) {
    console.error('获取聊天激励状态失败:', error)
  }
}

function changeLoginFn(flag) {
  loginBox.value = flag
}

function onAgeConfirm() {
  localStorage.setItem('ageConfirmed', 'true')
  showAgeGate.value = false
}

function onAgeClose() {
  localStorage.setItem('ageConfirmed', 'true')
  showAgeGate.value = false
}

const handleScroll = () => {
  const { scrollTop } = document.documentElement
  backTopBtn.value = scrollTop > 800
}

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'auto'
  })
}

// 探索页的滚动容器是 document：内容变长出现的滚动条会占掉宽度，
// 导致卡片的自适应列数在 3/4 列之间跳、内容上下窜动。
// 这里给根节点加 class 隐藏页面滚动条，让可用宽度恒等于完整宽度（规则见 global.css）
const STABLE_SCROLLBAR_CLASS = 'stable-scrollbar'

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  // 首次进入显示年龄确认弹窗
  const hasConfirmedAge = localStorage.getItem('ageConfirmed')
  if (!hasConfirmedAge) {
    showAgeGate.value = true
  }
  document.documentElement.classList.add(STABLE_SCROLLBAR_CLASS)
})

onActivated(() => {
  void fetchMessageRewardState()
  // 首页被 keep-alive 缓存，setup 里的 updateUser 只在首次进入时执行；
  // 从故事/聊天返回时余额可能已经被后端扣过，这里补一次，避免顶栏显示旧钻石数。
  void mainStore.updateUser()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  document.documentElement.classList.remove(STABLE_SCROLLBAR_CLASS)
})
</script>

<style lang="scss" scoped>
  .home {
    .content {
      margin-left: 200px;
      &:dir(rtl) {
        margin-left: unset;
        margin-right: 200px;
      }
      padding: 0 15px;
      background-color: #20182e;

      .top-message {
        left: 200px;
        &:dir(rtl) {
          left: auto;
          right: 200px;
        }
      }

      .banxin {
        padding-top: calc(70 / 16 * 1rem);

        .back-top-btn {
          position: fixed;
          width: 46px;
          height: 46px;
          border-radius: 50%;
          background: rgba(52, 52, 52, 1);
          bottom: 180px;
          right: 2%;
          z-index: 99;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      }

      .home-cate {
        width: 100%;
        height: calc(100% - 384px - 24px);
        margin: 20px 0 0;
      }
    }
  }

  @media (max-width: 767px) {
    .home {
      .content {
        margin-left: 0;
        &:dir(rtl) {
          margin-right: 0;
        }

        .top-message {
          left: 0;
          &:dir(rtl) {
            right: 0;
          }
        }

        .banxin{
          padding-top: calc(100 / 16 * 1rem);
        }
      }
    }
  }
</style>

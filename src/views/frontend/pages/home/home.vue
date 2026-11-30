<template>
  <div class="home">
    <!-- 侧边栏 -->
    <side-menu class="sidebar-menu" v-model="isShowSide"></side-menu>

    <!-- 主体 -->
    <div class="content">
      <!--顶部消息栏 -->
      <TopMessage
        class="top-message"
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
    <AgeGate v-model="setStore.showAgeGate" @confirm="onAgeConfirm" @close="onAgeClose"></AgeGate>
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
import { settingStore } from '@/store/notPresist'
import { refreshGemsIfDirty } from '@/utils/gemsBalance'

useSetFontSize()

const backTopBtn = ref(false)
const isShowSide = ref(false)
const setStore = settingStore()

const isBelow = useMediaQuery('(max-width: 767px)')

const mainStore = useMainStore()
// 首次进入必须无条件刷新一次：路由守卫只在 `!mainStore.user` 时才 initUser，
// 而 main store 会从 IndexedDB 水合 —— 水合先完成时守卫会直接跳过，
// 顶栏就会显示上次持久化的旧余额。这里的刷新兜住这个竞态。
// 用 initUser 而不是 updateUser：updateUser 在 user 还没水合出来时会直接 return。
// 请求层有 userRequestPromise 去重，和守卫的在途请求会合并成一次。
mainStore.initUser()

function onAgeConfirm() {
  localStorage.setItem('ageConfirmed', 'true')
  setStore.showAgeGate = false
}

function onAgeClose() {
  localStorage.setItem('ageConfirmed', 'true')
  setStore.showAgeGate = false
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
    setStore.showAgeGate = true
  }
  document.documentElement.classList.add(STABLE_SCROLLBAR_CLASS)
})

onActivated(() => {
  // 首页会反复进入（keep-alive 缓存），不能每次都拉 userinfo。
  // 只有聊天等场景扣过钻石、打了脏标记时才刷新一次。
  void refreshGemsIfDirty()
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

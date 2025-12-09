<template>
  <div class="home" :style="loginBox ? 'height: 100vh; overflow: hidden;' : ''">
    <!-- 侧边栏 -->
    <side-menu
      class="sidebar-menu"
      @closeSideMenu="isShowSide = false"
      :style="{ left: isShowSide ? '0' : '-200px' }"
    ></side-menu>

    <!--遮罩层 -->
    <div class="sidebar-mask" v-if="isShowSide" @click="isShowSide = false"></div>

    <div class="content">
      <TopMessage
        class="top-message"
        @callParentLogin="changeLoginFn"
        @showSideMenu="isShowSide = true"
      ></TopMessage>
      <div class="banxin">
        <HomeBanner class="banner"></HomeBanner>
        <HomeCate></HomeCate>
        <!-- <div class="back-top-btn pointer" v-if="backTopBtn" @click="scrollToTop">
          <el-icon size="24">
            <Top />
          </el-icon>
        </div> -->
      </div>
    </div>
  </div>
</template>

<script setup>
  import TopMessage from '@/components/mine/top-message.vue'
  import { useMediaQuery } from '@vueuse/core'
  import { onMounted, onUnmounted, ref } from 'vue'
  import HomeBanner from './HomeBanner.vue'
  import HomeCate from './home-cate.vue'
  // import { useRoute } from 'vue-router'
  import { useMainStore } from '@/store/main'

  const loginBox = ref(false)
  const backTopBtn = ref(false)
  const isShowSide = ref(false)

  const isBelow = useMediaQuery('(max-width: 767px)')
  const mainStore = useMainStore()
  mainStore.updateUser()

  function changeLoginFn(flag) {
    loginBox.value = flag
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

  onMounted(() => {
    window.addEventListener('scroll', handleScroll)
  })

  onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
  })
</script>

<style lang="scss" scoped>
  @function px2rem($px) {
    @return calc($px / 16) * 1rem;
  }

  .home {
    display: flex;

    .sidebar-menu {
      z-index: 1000;
    }

    .sidebar-mask {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background-color: rgba(0, 0, 0, 0.5); /* 半透明黑色背景 */
      z-index: 98; /* 比侧边栏(99)低，比内容高 */
      animation: fadeIn 0.3s ease;
    }

    .content {
      flex: 1;
      padding: 0 px2rem(15);
      background-color: #20182e;

      .top-message {
        position: fixed;
        top: 0;
        right: 0;
        left: 0;
        z-index: 999;
        padding-right: px2rem(15);
      }

      .banxin {
        padding-top: px2rem(70);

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

  @media (min-width: 768px) {
    .sidebar-menu {
      left: 0 !important;
    }
  }

  @media (max-width: 767px) {
    .sidebar-menu {
      position: fixed;
      top: 0;
      z-index: 1000;
    }
  }
</style>

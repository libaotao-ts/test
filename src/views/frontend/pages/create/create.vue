<template>
  <div class="create-page">
    <!-- 侧边栏 -->
    <side-menu class="sidebar-menu" v-model="isShowSide"></side-menu>

    <div class="content">
      <!-- 导航栏 -->
      <TopMessage
        class="top-message"
        @callParentLogin="changeLoginFn"
        @showSideMenu="isShowSide = true"
      ></TopMessage>

      <div class="header" @click="router.push('/create-center')">
        <div class="create-bg">
          <div class="create-btn pointer">
            <img src="@/assets/pic/add.png" alt="" />
          </div>
        </div>
      </div>
      <Creation @clone="clickClone"></Creation>
    </div>
  </div>
</template>

<script setup>
  import TopMessage from '@/components/mine/top-message.vue'
  import { useSetFontSize } from '@/hook/useSetFontSize'
  import { useMediaQuery } from '@vueuse/core'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import Creation from './creation.vue'

  useSetFontSize()

  const isBelow = useMediaQuery('(max-width: 767px)')
  const router = useRouter()
  const isShowSide = ref(false)

  const clickClone = (data, arr) => {
    router.push({
      path: '/create-clone',
      query: {
        curClone: JSON.stringify(data),
        ocArr: JSON.stringify(arr)
      }
    })
  }
</script>

<style lang="scss" scoped>
  @function px2rem($px) {
    @return calc($px / 16) * 1rem;
  }

  .create-page {
    position: relative;
    display: flex;
    height: 100vh;
    background-color: #20182e;

    .top-message {
      left: 200px;
    }

    .content {
      margin-left: 200px;
      width: 100%;
      position: relative;
      padding: 0 px2rem(15);
      padding-top: px2rem(70);

      .header {
        margin-top: 5px;
        height: px2rem(320);
        border: 1px solid #5f576b;
        border-radius: 24px;
        position: relative;
        overflow: hidden;

        .create-bg {
          width: 100%;
          height: 100%;
          background-image: url('@/assets/pic/create-topimg.png');
          background-size: cover;
          background-repeat: no-repeat;
          background-position: 0% center;
        }

        .create-btn {
          width: 3rem;
          position: absolute;
          left: 50px;
          bottom: 50px;

          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        }
      }
    }
  }

  @media (max-width: 767px) {
    .create-page {
      .content {
        margin-left: 0;
      }

      .top-message {
        left: 0;
      }
    }
  }
</style>

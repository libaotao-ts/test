<template>
  <div class="create-page">
    <!-- 侧边栏 -->
    <side-menu
      class="sidebar-menu"
      @closeSideMenu="isShowSide = false"
      :style="{ left: isShowSide ? '0' : '-200px' }"
    ></side-menu>

    <!--遮罩层 -->
    <div class="sidebar-mask" v-if="isShowSide" @click="isShowSide = false"></div>

    <div class="content">
      <div v-if="isBelow" class="side-menu-icon" @click="isShowSide = true">
        <img src="@/assets/pic/side-menu.png" alt="" />
      </div>
      <div class="header" @click="router.push('/create-center')">
        <div class="create-bg">
          <div class="create-btn pointer">
            <img src="@/assets/pic/add.png" alt="" />
          </div>
        </div>
      </div>
      <creation @clone="clickClone"></creation>
    </div>

    <CreateClone
      @clone="clickClone"
      @back="clickBack"
      :show-clone="showClone"
      :cur-clone="curClone"
      :oc-arr="ocArr"
    ></CreateClone>
  </div>
</template>

<script setup>
  import { useMediaQuery } from '@vueuse/core'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import CreateClone from './create-clone.vue'
  import creation from './creation.vue'

  const isBelow = useMediaQuery('(max-width: 767px)')
  const router = useRouter()
  const showClone = ref(false)
  const curClone = ref(null)
  const ocArr = ref([]) // OC数据
  const isShowSide = ref(false)

  const clickBack = () => {
    showClone.value = false
  }

  const clickClone = (data, arr) => {
    showClone.value = true
    curClone.value = data
    // const newArr = arr.filter(item => item.uuid !== data.uuid);
    ocArr.value = arr
  }
</script>

<style lang="scss" scoped>
  @function px2rem($px) {
    @return calc($px / 16) * 1rem;
  }

  :global(html) {
    font-size: clamp(8px, 0.4rem + 0.6vw, 24px);
  }

  .create-page {
    position: relative;
    display: flex;
    height: 100vh;
    background-color: #20182e;
    overflow: auto;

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
      position: relative;
      width: 100%;
      margin: 0 8px 0 14px;

      .side-menu-icon {
        position: absolute;
        left: 0;
        top: 10px;
        transform: translateY(-50%);
        width: px2rem(24);
        height: px2rem(24);

        img {
          width: 100%;
          height: 100%;
        }
      }

      .header {
        height: px2rem(350);
        margin-top: 40px;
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

  @media (min-width: 768px) {
    .sidebar-menu {
      left: 0 !important;
    }
  }

  @media (max-width: 767px) {
    .sidebar-menu {
      position: fixed;
      top: 0;
      left: -200px;
      z-index: 1000;
    }
  }
</style>

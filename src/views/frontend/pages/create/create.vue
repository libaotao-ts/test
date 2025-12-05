<template>
  <div class="create-page">
    <side-menu></side-menu>

    <div class="content">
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
    @return ($px / 16) * 1rem;
  }

  :global(html) {
    font-size: clamp(8px, 0.4rem + 0.6vw, 24px);
  }

  .create-page {
    display: flex;
    height: 100vh;
    background-color: #20182e;
    overflow: auto;

    .content {
      width: 100%;
      margin: 0 8px 0 14px;

      .header {
        height: px2rem(350);
        margin-bottom: 24px;
        margin-top: 30px;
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
    .sidebar-menu {
      position: fixed;
      top: 0;
      left: -200px;
    }
  }
</style>

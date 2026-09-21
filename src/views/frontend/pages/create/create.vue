<template>
  <div class="create-page">
    <!-- 侧边栏 -->
    <side-menu class="sidebar-menu" v-model="isShowSide"></side-menu>

    <div class="content">
      <!-- 导航栏   @callParentLogin="changeLoginFn" -->
      <TopMessage
        class="top-message"
        @showSideMenu="isShowSide = true"
      ></TopMessage>

      <!-- 头部 创建角色的区域位于页面顶部-->
      <div class="header" @click="goCreateCenter">
        <div class="create-bg">
          <div class="banner-copy">
            <h2 class="banner-title">
              <span>{{ $t('create.bannerTitle') }}</span>
            </h2>
            <p class="banner-subtitle">
              {{ $t('create.bannerSubtitle') }}
            </p>
          </div>
          <div class="create-btn pointer">
            <img src="@/assets/pic/add.png" alt="" />
          </div>
        </div>
      </div>
      <!-- 我的创作+clone区域 -->
      <Creation @clone="clickClone"></Creation>
    </div>

  </div>
</template>

<script setup>
import TopMessage from '@/components/mine/top-message.vue'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { useCharacterInfo } from '@/store/info/index.ts'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Creation from './creation.vue'

useSetFontSize()

const router = useRouter()
const route = useRoute()
const store = useCharacterInfo()
const isShowSide = ref(false)

// 进入创建页时带上来源，保证返回按钮能回到当前页面
const goCreateCenter = () => {
  router.push({ path: '/create-center', query: { returnTo: route.fullPath } })
}

const clickClone = (data, arr) => {
  store.curClone = data
  store.ocArr = arr
  router.push({
    path: '/create-clone',
    // 带上来源，后续 create-clone → create-center 一路透传，返回时能回到本页
    query: { returnTo: route.fullPath }
  })
}
</script>

<style lang="scss" scoped>
  .create-page {
    position: relative;
    display: flex;
    height: 100%;
    background-color: #20182e;

    .top-message {
      left: 200px;
      &:dir(rtl) {
        left: auto;
        right: 200px;
      }
    }

    .content {
      margin-left: 220px;
      &:dir(rtl) {
        margin-left: unset;
        margin-right: 220px;
      }
      width: 100%;
      position: relative;
      padding: 0 15px;
      padding-top: 70px;

      @media (max-width: 767px) {
        padding-top: 100px;
      }
      .header {
        margin-top: 5px;
        height: 320px;
        border: 1px solid #5f576b;
        border-radius: 24px;
        position: relative;
        overflow: hidden;

        .create-bg {
          width: 100%;
          height: 100%;
          background-image: url('@/assets/pic/create-topimg3.png');
          background-size: cover;
          background-repeat: no-repeat;
          background-position: 0% center;
          position: relative;

          .banner-copy {
            position: absolute;
            top: 44px;
            left: 56px;
            max-width: 58%;
            pointer-events: none;
          }

          .banner-title {
            margin: 0;
            display: flex;
            flex-direction: column;
            gap: 6px;
            font-weight: 800;
            font-size: 30px;
            line-height: 1.1;
            color: #ffffff;
            text-shadow: 0 0 12px rgba(121, 228, 255, 0.55), 0 0 20px rgba(163, 109, 255, 0.45);
          }

          .banner-subtitle {
            margin: 18px 0 0;
            font-size: 15px;
            line-height: 1.25;
            color: #9C93A9;
            max-width: 95%;
          }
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
        &:dir(rtl) {
          margin-right: 0;
        }

        .header {
          height: 220px;

          .create-bg {
            .banner-copy {
              top: 24px;
              left: 20px;
              max-width: 62%;
            }

            .banner-title {
              font-size: 14px;
              gap: 2px;
            }

            .banner-subtitle {
              margin-top: 10px;
              font-size: 10px;
              line-height: 1.2;
            }
          }

          .create-btn {
            left: 20px;
            bottom: 16px;
            width: 2.75rem;
            z-index: 3;
          }
        }
      }

      .top-message {
        left: 0;
        &:dir(rtl) {
          right: 0;
        }
      }
    }
  }
</style>

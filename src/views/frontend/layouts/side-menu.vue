<template>
  <div class="sidebar-menu">
    <div class="logo-col pointer" @click="router.push('/home')">
      <img src="@/assets/pic/logo.png" alt="Logo" @click="isShowSideMenu = true" />
      <img v-if="isShowSideMenu" class="logo-text" src="@/assets/pic/logo-text.png" alt="" />
      <img
        v-if="isShowSideMenu"
        class="arrow-left"
        src="@/assets/pic/arrow-left.png"
        alt=""
        @click="isShowSideMenu = false"
      />
    </div>
    <div
      class="side-menu-item pointer"
      :class="route.name === 'home' ? 'active' : ''"
      @click="router.push('/home')"
    >
      <img v-if="route.name === 'home'" src="@/assets/pic/explore.png" alt="" />
      <img v-else src="@/assets/pic/explore-0.png" alt="" />
      <div v-if="isShowSideMenu" class="side-menu-item-text">Explore</div>
    </div>
    <div
      class="side-menu-item pointer"
      :class="route.name === 'chat' ? 'active' : ''"
      @click="router.push('/chat')"
    >
      <img v-if="route.name === 'chat'" src="@/assets/pic/chaticon-0.png" alt="" />
      <img v-else src="@/assets/pic/chaticon.png" alt="" />
      <div v-if="isShowSideMenu" class="side-menu-item-text">Chats</div>
    </div>
    <div
      class="side-menu-item pointer"
      :class="route.name === 'create' || route.name === 'create-center' ? 'active' : ''"
      @click="router.push('/create')"
    >
      <img
        v-if="route.name === 'create' || route.name === 'create-center'"
        src="@/assets/pic/create.png"
        alt=""
      />
      <img v-else src="@/assets/pic/create-0.png" alt="" />
      <div v-if="isShowSideMenu" class="side-menu-item-text">Create Center</div>
    </div>
    <div
      class="side-menu-item pointer gift"
      @click="setStore.showBenefits = !setStore.showBenefits"
    >
      <img src="@/assets/pic/gift.png" alt="" />
      <div v-if="isShowSideMenu" class="side-menu-item-text">Gift Center</div>
    </div>
    <div
      class="side-menu-item pointer"
      :class="route.name === 'aboutus-type' ? 'active' : ''"
      @click="router.push('/aboutus/about')"
    >
      <img src="@/assets/pic/aboutus.png" alt="" />
      <div v-if="isShowSideMenu" class="side-menu-item-text">About Us</div>
    </div>
    <div
      class="side-menu-message pointer no-select"
      @click="router.push('/store')"
      v-if="isShowSideMenu"
    >
      <div class="star-img"><img src="@/assets/pic/star.png" alt="" /></div>
      <div class="side-menu-message-title">Supercharge</div>
      <div class="side-menu-message-title">Your Experience</div>
      <div class="side-menu-message-free">
        Free Messages:
        <span>{{ userGemsCount }}</span>
      </div>
      <div class="side-menu-getpro">Get Pro</div>
    </div>
  </div>

  <div class="sidebar-menu-small">
    <downloadBanner
      v-if="(isIOS() || isAndroid()) && showDownloadBanner"
      @download="handleDownload"
      @close="showDownloadBanner = false"
    />
    <div class="menu-item">
      <div class="small-item pointer" @click="router.push('/home')">
        <img src="@/assets/pic/explore.png" alt="" v-if="route.name === 'home'" />
        <img src="@/assets/pic/explore-0.png" alt="" v-else />
        <div class="small-item-text" :class="route.name === 'home' ? 'active' : ''">Explore</div>
      </div>
      <div class="small-item pointer" @click="router.push('/chat')">
        <img src="@/assets/pic/chaticon-0.png" alt="" v-if="route.name === 'chat'" />
        <img src="@/assets/pic/chaticon.png" alt="" v-else />
        <div class="small-item-text" :class="route.name === 'chat' ? 'active' : ''">Chats</div>
      </div>
      <div class="small-item pointer" @click="router.push('/create')">
        <img
          src="@/assets/pic/create.png"
          alt=""
          v-if="route.name === 'create' || route.name === 'create-center'"
        />
        <img src="@/assets/pic/create-0.png" alt="" v-else />
        <div
          class="small-item-text"
          :class="route.name === 'create' || route.name === 'create-center' ? 'active' : ''"
        >
          Create
        </div>
      </div>
      <div class="small-item pointer" @click="router.push('/store')">
        <img src="@/assets/pic/store-icon.png" alt="" v-if="route.name === 'store'" />
        <img src="@/assets/pic/store-icon-o.png" alt="" v-else />
        <div class="small-item-text" :class="route.name === 'store' ? 'active' : ''">Store</div>
      </div>
    </div>
  </div>
</template>

<script setup>
  import { router } from '@/router'
  import { useMainStore } from '@/store/main'
  import { settingStore } from '@/store/notPresist'
  import { storeToRefs } from 'pinia'
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'
  import downloadBanner from './download-banner.vue'

  const route = useRoute()
  const setStore = settingStore()
  const mainStore = useMainStore()
  const showDownloadBanner = ref(true)
  const { user } = storeToRefs(mainStore)
  const isShowSideMenu = ref(true)

  const userGemsCount = computed(() => {
    if (
      Number.isInteger(user.value?.remains_message) ||
      user.value?.remains_message === 'Unlimited'
    ) {
      return user.value?.remains_message
    }
    return 'unknown'
  })

  function isIOS() {
    const t = navigator.userAgent.toLowerCase(),
      e = /iphone|ipod/.test(t) || /ipad/.test(t),
      n = /macintosh/.test(t) && navigator.maxTouchPoints > 0
    return e || n
  }

  function isAndroid() {
    const t = navigator.userAgent.toLowerCase()
    return /android/.test(t)
  }

  const handleDownload = () => {
    if (isIOS()) {
      window.location.href = 'https://apps.apple.com/app/id6683297635'
    } else if (isAndroid()) {
      window.location.href =
        'https://play.google.com/store/apps/details?id=com.aismart.chat.android'
    }
  }
</script>

<style lang="scss" scoped>
  @function px2rem($px) {
    @return calc($px / 16) * 1rem;
  }

  :global(html) {
    font-size: clamp(10px, 0.6rem + 0.5vw, 22px);
  }

  /* 小屏幕设备（宽度小于 750px） */
  @media (max-width: 375px) {
    .sidebar-menu {
      /* 隐藏侧边栏 */
      display: none;
    }

    .sidebar-menu-small {
      display: block;
    }
  }

  /* 大屏幕设备（宽度大于等于 992px） */
  @media (min-width: 376px) {
    .sidebar-menu-small {
      display: none !important;
    }
  }

  .sidebar-menu {
    position: relative;
    height: 100vh;
    padding: px2rem(15);
    padding-top: 0;
    border: none;
    background: #161819;
    transition: all 0.3s ease;
    min-width: fit-content;
    white-space: nowrap;

    .logo-col {
      height: px2rem(50);
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: px2rem(10);

      img {
        width: px2rem(40);
        height: px2rem(40);
        object-fit: contain;
      }

      .logo-text {
        width: px2rem(80);
      }

      .arrow-left {
        width: px2rem(20);
        height: px2rem(20);
      }
    }

    .side-menu-item {
      height: px2rem(50);
      margin-bottom: px2rem(10);
      border-radius: px2rem(8);
      display: flex;
      gap: px2rem(20);
      align-items: center;
      padding: px2rem(10);

      img {
        width: px2rem(25);
        height: px2rem(25);
      }

      .side-menu-item-text {
        width: px2rem(100);
        display: flex;
        align-items: center;
        color: #fff;
      }
    }

    .active {
      background-color: #5f576b;
    }

    .gift {
      border: 2px solid #826efe;

      &:hover {
        background: linear-gradient(90deg, #664a8d 0%, #12091e 100%);
      }
    }

    .side-menu-message {
      position: absolute;
      left: px2rem(15);
      right: px2rem(15);
      bottom: 5%;
      height: px2rem(160);
      background-image: url('@/assets/pic/side-message.png');
      background-size: 100% 100%;
      background-repeat: no-repeat;
      padding: px2rem(10);
      display: flex;
      flex-direction: column;
      align-items: center;

      .star-img {
        position: absolute;
        width: px2rem(20);
        height: px2rem(20);
        left: px2rem(20);

        img {
          max-width: 100%;
          max-height: 100%;
        }
      }

      .side-menu-message-title {
        text-align: center;
        font-weight: bold;
        font-size: px2rem(18);
        color: #fff;
      }

      .side-menu-message-free {
        text-align: center;
        font-size: px2rem(14);
        margin: px2rem(15) 0;

        span:nth-child(1) {
          color: #ffb800;
        }

        span:nth-child(2) {
          color: #fff;
        }
      }

      .side-menu-getpro {
        width: 80%;
        height: px2rem(40);
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #141427;
        border-radius: px2rem(8);
        color: #fff;
        font-size: px2rem(20);
        font-weight: bold;
      }
    }
  }

  .sidebar-menu-small {
    position: fixed;
    left: 0;
    bottom: 0;

    width: 100vw;
    background: transparent;

    display: flex;
    align-items: center;
    flex-direction: column;
    z-index: 99;

    .menu-item {
      width: 100%;
      padding: 20px 0;
      background-color: #20182e;

      display: flex;
      align-items: center;
      justify-content: space-around;

      .small-item {
        width: 30px;
        height: 30px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        img {
          max-width: 100%;
          max-height: 100%;
        }

        .small-item-text {
          color: #9f9f9f;
        }

        .active {
          color: #fff;
        }
      }
    }
  }
</style>

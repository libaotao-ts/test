<template>
  <div class="sidebar-menu">
    <div class="logo-col pointer" @click="router.push('/home')">
      <img src="@/assets/pic/logo.png" alt="Logo" />
      <img class="logo-text" src="@/assets/pic/logo-text.png" alt="" />
    </div>
    <div
      class="side-menu-item pointer"
      :class="route.name === 'home' ? 'active' : ''"
      @click="router.push('/home')"
    >
      <img v-if="route.name === 'home'" src="@/assets/pic/explore.png" alt="" />
      <img v-else src="@/assets/pic/explore-0.png" alt="" />
      <div class="side-menu-item-text">Explore</div>
    </div>
    <div
      class="side-menu-item pointer"
      :class="route.name === 'chat' ? 'active' : ''"
      @click="router.push('/chat')"
    >
      <img v-if="route.name === 'chat'" src="@/assets/pic/chaticon-0.png" alt="" />
      <img v-else src="@/assets/pic/chaticon.png" alt="" />
      <div class="side-menu-item-text">Chats</div>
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
      <div class="side-menu-item-text">Create Center</div>
    </div>
    <div
      class="side-menu-item pointer gift"
      @click="setStore.showBenefits = !setStore.showBenefits"
    >
      <img src="@/assets/pic/gift.png" alt="" />
      <div class="side-menu-item-text">Gift Center</div>
    </div>
    <div
      class="side-menu-item pointer"
      :class="route.name === 'aboutus-type' ? 'active' : ''"
      @click="router.push('/aboutus/about')"
    >
      <img src="@/assets/pic/aboutus.png" alt="" />
      <div class="side-menu-item-text">About Us</div>
    </div>
    <div class="side-menu-message pointer no-select" @click="router.push('/store')">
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
</template>

<script setup>
  import { router } from '@/router'
  import { useMainStore } from '@/store/main'
  import { settingStore } from '@/store/notPresist'
  import { storeToRefs } from 'pinia'
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'

  const route = useRoute()
  const setStore = settingStore()
  const mainStore = useMainStore()
  const showDownloadBanner = ref(true)
  const { user } = storeToRefs(mainStore)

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
    @return ($px / 16) * 1rem;
  }

  :global(html) {
    font-size: clamp(8px, 0.4rem + 0.6vw, 24px);
  }

  .sidebar-menu {
    position: relative;
    flex-shrink: 0;
    height: 100vh;
    width: px2rem(200);
    padding: px2rem(15);
    padding-top: 0;
    border: none;
    background: #161819;
    white-space: nowrap;
    transition: all 0.3s ease;

    .logo-col {
      height: px2rem(50);
      display: flex;
      align-items: center;
      gap: px2rem(10);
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
        display: flex;
        align-items: center;
        font-size: px2rem(16);
        color: #fff;
      }
    }

    .active {
      background-color: #5f576b;
    }

    .gift {
      border: px2rem(2) solid #826efe;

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
</style>

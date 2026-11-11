<template>
  <div class="sidebar-menu">
    <desktop-app-download-popup
      ref="desktopAppPopupRef"
      :auto-show-on-load="false"
      :desktop-only="false"
      :once-per-session="false"
      session-key="downloadPopupOnLeaveIntent"
      :title="$t('menu.keepChattingAnywhere')"
      :tagline="$t('menu.downloadAppTagline')"
      :status-text="$t('menu.continueChatInApp')"
      event-place="chat_leave_intent"
    />

    <!--遮罩层 -->
    <div class="sidebar-mask" v-if="isShowSide" @click="isShowSide = false"></div>

    <div class="sidebar-content" :class="{ 'compact-nav': isCompactNavLocale }" :style="sideStyle">
      <!-- 顶部标签 -->
      <div class="logo-col pointer" @click="pushRouter('/home'); isShowSide = false">
        <img src="@/assets/pic/logo.png" :alt="$t('menu.appName')" />
        <span class="logo-text">{{ $t('menu.appName') }}</span>
      </div>

      <!-- explore -->
      <div
        class="side-menu-item pointer"
        :class="route.name === 'home' ? 'active' : ''"
        @click="pushRouter('/home'); isShowSide = false"
      >
        <img v-if="route.name === 'home'" src="@/assets/pic/explore.png" alt="" />
        <img v-else src="@/assets/pic/explore-0.png" alt="" />
        <div class="side-menu-item-text">{{ $t('menu.explore') }}</div>
      </div>


      <!-- chat -->
      <div
        class="side-menu-item pointer"
        :class="route.name === 'chat' || route.name === 'chat-sidebar' ? 'active' : ''"
        @click="pushRouter('/chat'); isShowSide = false"
      >
        <img v-if="route.name === 'chat'" src="@/assets/pic/chaticon-0.png" alt="" />
        <img v-else src="@/assets/pic/chaticon.png" alt="" />
        <div class="side-menu-item-text">{{ $t('chat.chats') }}</div>
      </div>


            <!-- story -->
      <div
        class="side-menu-item pointer"
        :class="String(route.name || '').startsWith('story') ? 'active' : ''"
        @click="pushRouter('/story'); isShowSide = false"
        @mouseenter="prefetchStoryRoute()"
      >
        <span class="side-menu-story-icon" aria-hidden="true"></span>
        <div class="side-menu-item-text">{{ $t('menu.story') }}</div>
      </div>

      <!-- create -->
      <div
        class="side-menu-item pointer"
        :class="route.name === 'create' || route.name === 'create-center' ? 'active' : ''"
        @click="goCreateCenter(); isShowSide = false"
      >
        <img
          v-if="route.name === 'create' || route.name === 'create-center'"
          src="@/assets/pic/create.png"
          alt=""
        />
        <img v-else src="@/assets/pic/create-0.png" alt="" />
        <div class="side-menu-item-text">{{ $t('menu.createCenter') }}</div>
      </div>

      <!-- AI creation -->
      <button
        class="side-menu-item ai-creation-menu-button pointer"
        :class="String(route.name || '').startsWith('ai-creation-') ? 'active' : ''"
        data-testid="ai-creation-menu"
        type="button"
        @click="pushRouter('/ai-creation/image'); isShowSide = false"
      >
        <span class="ai-creation-menu-icon" aria-hidden="true">✦</span>
        <div class="side-menu-item-text">{{ $t('menu.aiCreation') }}</div>
      </button>

      <!-- gift center -->
      <div class="side-menu-item pointer gift" @click="showGiftCenter">
        <img src="@/assets/pic/gift.png" alt="" />
        <div class="side-menu-item-text">{{ $t('menu.giftCenter') }}</div>
      </div>

      <!-- contact us -->
      <div
        class="side-menu-item pointer"
        @click="openContactUs(); isShowSide = false"
      >
        <img src="@/assets/pic/contact_us.png" alt="" style="width: 20px;height: 20px;margin-left: 3px"/>
        <div class="side-menu-item-text">{{ $t('menu.contactUs') }}</div>
      </div>

      <!-- about us -->
      <div
        class="side-menu-item pointer"
        :class="route.name === 'aboutus-type' ? 'active' : ''"
        @click="pushRouter('/aboutus/about'); isShowSide = false"
      >
        <img src="@/assets/pic/aboutus.png" alt="" />
        <div class="side-menu-item-text">{{ $t('menu.aboutUs') }}</div>
      </div>

      <!-- 底部订阅内容 -->
      <div class="side-menu-app-download pointer no-select" @click="openAppDownload">
        <img class="side-menu-app-download-image" src="@/assets/pic/app-qr-code.png" :alt="$t('downloadPopup.qrCodeAlt')" />
        <div class="side-menu-app-download-text">
          <span>{{ $t('menu.downloadApp') }}</span>
        </div>
      </div>
      <div class="side-menu-message pointer no-select" :class="{ 'compact-locale': isCompactLocale, 'compact-it': isCompactIt, 'compact-pt': isCompactPt, 'compact-fr': isCompactFr, 'compact-de': isCompactDe }" @click="goProCenter">
        <div class="star-img"><img src="@/assets/pic/star.png" alt="" /></div>
        <div class="side-menu-message-title">{{ $t('menu.supercharge') }}</div>
        <div class="side-menu-message-title">{{ $t('menu.yourExperience') }}</div>
        <div class="side-menu-message-free">
          {{ $t('menu.freeMessages') }}
          <span>{{ userGemsCount }}</span>
        </div>
        <div class="side-menu-getpro" :class="{ 'compact-getpro': isCompactGetPro }">{{ $t('chat.getPro') }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useSetFontSize } from '@/hook/useSetFontSize'
import { router } from '@/router'
import DesktopAppDownloadPopup from '@/components/common/DesktopAppDownloadPopup.vue'
import { markStrongPromptShown, shouldShowStrongPrompt } from '@/utils/downloadPromptManager'
import { getStorePath } from '@/utils/storeEntry'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { logEvent } from '@/utils/logger'
import { ElMessage } from 'element-plus'
import { useMediaQuery } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { computed, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { getPreferredLanguage, resolveSupportedLanguage } from '@/i18n'
import { prefetchStoryFeed, resolveStoryUserId } from '@/views/frontend/pages/story/storyFeedPrefetch'

useSetFontSize()

const { t } = useI18n()
const route = useRoute()
const setStore = settingStore()
const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)

const isCompactLocale = computed(() => true)
const isCompactGetPro = computed(() => true)
const isCompactIt = computed(() => true)
const isCompactPt = computed(() => true)
const isCompactFr = computed(() => true)
const isCompactDe = computed(() => true)
const isCompactNavLocale = computed(() => true)

const isMobel = useMediaQuery('(max-width: 767px)')
const isShowSide = defineModel({ type: Boolean, default: false })

// 抽屉只属于「当前这一次停留」：任何路由跳转后都收起。
// 各页面是 keep-alive 缓存的，isShowSide 会被一起记住 —— 例如在故事页打开导航后
// 点「聊天」离开（这一项以前没有重置），下次再点「故事」回来，抽屉会自己弹出来。
watch(() => route.fullPath, () => {
  if (isShowSide.value) isShowSide.value = false
})

// 故事页这类全屏沉浸页面用：桌面端也不让侧栏常驻，始终以抽屉形式滑入滑出，
// 否则那 200px 会一直压在满屏视频上。
const props = defineProps({
  overlay: { type: Boolean, default: false }
})

const desktopAppPopupRef = ref(null)
const APP_MOBILE_EXIT_INTENT_EVENT = 'chat-mobile-exit-intent'
const EXIT_INTENT_COOLDOWN_MS = 15 * 1000
const EXIT_INTENT_TOP_THRESHOLD_PX = 12
const EXIT_INTENT_UPWARD_DELTA_PX = 6
const lastExitIntentAt = ref(0)
const lastPointerY = ref(null)
const hasFinePointer = ref(true)
let popupListenersBound = false

const isRtl = computed(() => document.documentElement.dir === 'rtl')

const sideStyle = computed(() => {
  const side = isRtl.value ? 'right' : 'left'

  if (!isMobel.value && !props.overlay) {
    return { [side]: '0' }
  }

  return {
    [side]: isShowSide.value ? '0' : '-200px'
  }
})

const goCreateCenter = () => {
  // 已经在创作中心时（创作列表页 create / 表单页 create-center）不再跳转：
  // 这两个页面在侧边栏里是同一个入口（都会高亮），
  // 从表单页再点一次不该把正在填的表单顶回列表页，也不该触发离开确认
  const isAlreadyInCreateCenter =
    route.name === 'create' || route.name === 'create-center'

  if (!isAlreadyInCreateCenter) {
    pushRouter('/create')
  }

  if (!sessionStorage.getItem('hasVisitedCreateCenter')) {
    sessionStorage.setItem('hasVisitedCreateCenter', 'true')
    logEvent('click_create_center', {
      place: 'side_menu'
    })
  }
}

const showGiftCenter = () => {
  setStore.showBenefits = !setStore.showBenefits
  logEvent('click_gift_center', {
    place: 'side_menu'
  })
}

const goProCenter = () => {
  // 同顶栏订阅入口：带上来源页，商店页返回时能确定回到这里（详见 top-message.vue 的 goStore）
  pushRouter(getStorePath(), { returnTo: route.fullPath })
  logEvent('click_get_pro', {
    place: 'side_menu'
  })
}
const openContactUs = () => {
  const userId = user.value?.user_id || ''
  // 反馈页的 userId 是路由必填段（/:lang?/feedback/:userId）：空字符串不会「跳过去少个参数」，
  // 而是让 router.push 直接抛 Missing required param "userId"，按钮看着像点不动，
  // 只在控制台留一条错。拿不到登录用户时先提示，不要带着空 id 跳。
  if (!userId) {
    ElMessage.warning(t('store.userNotLoggedIn'))
    return
  }
  router.push({
    name: 'feedback',
    params: {
      // 语言必须在这里现算，不能放组件顶层：
      // side-menu 会被 keep-alive 的页面复用（下面有 onActivated / onDeactivated），
      // setup 一辈子只跑一次，顶层取到的 lang 在切换语言后会一直是旧值，
      // 点「联系我们」就会跳到上一个语言的反馈页。同 openAppDownload 的写法。
      lang: resolveSupportedLanguage(route.params.lang) || getPreferredLanguage(),
      userId
    }
  })
  // window.open(`https://talk.aichat100.com/soultalk/?userid=${userId}`, '_blank')
}

const pushRouter = (path, query = null) => {
  const isChatRoute = route.name === 'chat' || route.name === 'chat-sidebar'
  const isLeavingChat = path !== '/chat' && path !== '/chat-sidebar'

  if (isMobel.value && isChatRoute && isLeavingChat && shouldShowStrongPrompt()) {
    window.dispatchEvent(new Event(APP_MOBILE_EXIT_INTENT_EVENT))
    return
  }

  if (isMobel.value && path === '/chat') {
    router.push('/chat-sidebar')
  } else {
    router.push(query ? { path, query } : path)
  }
}

const openAppDownload = () => {
  window.open('/app.html', '_blank')
  logEvent('click_download_app', {
    place: 'side_menu'
  })
}

const userGemsCount = computed(() => {
  if (
    Number.isInteger(user.value?.remains_message) ||
      user.value?.remains_message === 'Unlimited'
  ) {
    return user.value?.remains_message
  }
  return 'unknown'
})

const prefetchStoryRoute = () => {
  const loadStoryRoute = () => import('@/views/frontend/pages/story/story.vue')
  const userId = resolveStoryUserId(user.value?.user_id)
  void Promise.allSettled([
    loadStoryRoute(),
    prefetchStoryFeed(userId)
  ])
}

const bindPopupListeners = () => {
  if (popupListenersBound) {
    return
  }
  popupListenersBound = true
  window.addEventListener(APP_MOBILE_EXIT_INTENT_EVENT, onMobileExitIntent)
  window.addEventListener('mousemove', trackPointer, { passive: true })
  document.addEventListener('mouseleave', onExitIntent)
  window.addEventListener('mouseout', onExitIntent)
}

const unbindPopupListeners = () => {
  if (!popupListenersBound) {
    return
  }
  popupListenersBound = false
  window.removeEventListener(APP_MOBILE_EXIT_INTENT_EVENT, onMobileExitIntent)
  window.removeEventListener('mousemove', trackPointer)
  document.removeEventListener('mouseleave', onExitIntent)
  window.removeEventListener('mouseout', onExitIntent)
}

const onMobileExitIntent = () => {
  if (!isMobel.value) {
    return
  }

  if (route.name !== 'chat' && route.name !== 'chat-sidebar') {
    return
  }

  if (!shouldShowStrongPrompt()) {
    return
  }

  markStrongPromptShown()
  desktopAppPopupRef.value?.openPopup?.()
  logEvent('show_download_app_popup', {
    place: 'chat_mobile_leave_intent'
  })
}

const trackPointer = (event) => {
  if (typeof event.clientY !== 'number') {
    return
  }

  lastPointerY.value = event.clientY
}

const onExitIntent = (event) => {
  if (!hasFinePointer.value || isMobel.value) {
    return
  }

  if (event.relatedTarget || event.toElement) {
    return
  }

  if (typeof event.clientY !== 'number') {
    return
  }

  if (event.clientY > EXIT_INTENT_TOP_THRESHOLD_PX) {
    return
  }

  if (
    typeof lastPointerY.value !== 'number' ||
      lastPointerY.value - event.clientY < EXIT_INTENT_UPWARD_DELTA_PX
  ) {
    return
  }

  const now = Date.now()
  if (now - lastExitIntentAt.value < EXIT_INTENT_COOLDOWN_MS) {
    return
  }

  if (route.name !== 'chat' && route.name !== 'chat-sidebar') {
    return
  }

  if (!shouldShowStrongPrompt()) {
    return
  }

  lastExitIntentAt.value = now
  markStrongPromptShown()
  desktopAppPopupRef.value?.openPopup?.()
  logEvent('detect_exit_intent', {
    place: 'chat_page_top_edge'
  })
  logEvent('show_download_app_popup', {
    place: 'chat_page_top_edge'
  })
}

onMounted(() => {
  hasFinePointer.value = window.matchMedia('(pointer: fine)').matches
  bindPopupListeners()
})

onActivated(() => {
  bindPopupListeners()
  // 从 keep-alive 缓存恢复的页面不带上一次打开的抽屉
  isShowSide.value = false
})

onDeactivated(() => {
  unbindPopupListeners()
})

onBeforeUnmount(() => {
  unbindPopupListeners()
})
</script>

<style lang="scss" scoped>
  .sidebar-menu {
    .sidebar-mask {
      position: fixed;
      top: 0;
      left: 0;
      z-index: 90;
      width: 100vw;
      height: 100dvh;
      background-color: rgba(0, 0, 0, 0.5);
      animation: fadeIn 0.3s ease;
    }

    .sidebar-content {
      position: fixed;
      top: 0;
      left: 0;
      z-index: 99;
      height: 100dvh;
      width: 200px;
      padding: 15px;
      padding-top: 0;
      border: none;
      background: #161819;
      white-space: nowrap;
      transition: all 0.3s ease;
    }

    .logo-col {
      height: 50px;
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 10px;

      img {
        width: 40px;
        height: 40px;
        object-fit: contain;
      }

      .logo-text {
        width: 80px;
        height: 24px;
        font-size: 20px;
        font-family: 'Arial', Gadget, sans-serif;
        color: #fff;
      }

      .arrow-left {
        width: 20px;
        height: 20px;
      }
    }

    .side-menu-item {
      // height: 50px;
      min-height: 50px;
      margin-bottom: 10px;
      border-radius: 8px;
      display: flex;
      gap: 20px;
      align-items: center;
      padding: 10px;

      img {
        width: 25px;
        height: 25px;
      }

      .side-menu-item-text {
        display: flex;
        align-items: center;
        // font-size: 16px;
        font-size: 14px;
        white-space: normal;
        overflow-wrap: anywhere;
        word-break: break-word;
        color: #fff;
        transition: color 0.2s ease;
      }

      // 悬浮菜单项时文字变黄（与站内高亮黄保持一致）
      @media (hover: hover) {
        &:hover .side-menu-item-text {
          color: #ffef63;
        }
      }

      .ai-creation-menu-icon {
        width: 25px;
        height: 25px;
        display: inline-flex;
        flex: 0 0 25px;
        align-items: center;
        justify-content: center;
        font-size: 25px;
        line-height: 1;
        background: linear-gradient(135deg, #b99cff 0%, #826efe 55%, #6844d8 100%);
        background-clip: text;
        -webkit-background-clip: text;
        color: transparent;
      }
    }

    // 故事图标：仓库里没有专门的两态 PNG，用已有的 ai-video.png 当蒙版再上色。
    // 按站内约定，PNG 改色走 mask + background-color，不用 filter。
    .side-menu-story-icon {
      width: 25px;
      height: 25px;
      flex: 0 0 25px;
      background-color: #fff;
      -webkit-mask: url('@/assets/pic/ai-video.png') center / contain no-repeat;
      mask: url('@/assets/pic/ai-video.png') center / contain no-repeat;
      transition: background-color 0.2s ease;
    }

    .side-menu-item.active .side-menu-story-icon {
      background-color: #ffef63;
    }

    @media (hover: hover) {
      .side-menu-item:hover .side-menu-story-icon {
        background-color: #ffef63;
      }
    }

    .ai-creation-menu-button {
      width: 100%;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      // text-align: left;
      text-align: start;

      &:focus-visible {
        outline: 2px solid #b99cff;
        outline-offset: 2px;
      }
    }

    .active {
      background-color: #5f576b;
    }

    // Proportional shrink for locales whose nav labels wrap to two lines.
    .compact-nav {
      .side-menu-item {
        min-height: 44px;
        margin-bottom: 8px;
        padding: 9px;
        gap: 16px;

        img {
          width: 22px;
          height: 22px;
        }

        .side-menu-item-text {
          font-size: 13px;
        }

        .ai-creation-menu-icon {
          width: 22px;
          height: 22px;
          flex-basis: 22px;
          font-size: 22px;
        }
      }

      .side-menu-story-icon {
        width: 22px;
        height: 22px;
        flex-basis: 22px;
      }

      .logo-col {
        margin-bottom: 8px;

        .logo-brand .logo-text {
          font-size: 18px;
        }

        .discord-link,
        .social-more-button {
          width: 26px;
        }

        .social-more-button {
          width: 30px;
        }
      }
    }

    // .gift {
    //   // border: 2px solid #826efe;

    //   &:hover {
    //     background: linear-gradient(90deg, #664a8d 0%, #12091e 100%);
    //   }
    // }

    .side-menu-app-download {
      position: absolute;
      left: 15px;
      right: 15px;
      bottom: calc(2dvh + 180px);
      height: 180px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      gap: 6px;
      box-sizing: border-box;
      // border: 5px solid #826efe;
      // background-color: #826efe;
      background-image: url('@/assets/pic/side-message.png');
      background-size: 100% 100%;
      background-repeat: no-repeat;
      background-position: center;
      border-radius: 4px;
      overflow: hidden;

      .side-menu-app-download-image {
        width: 100%;
        max-width: 100%;
        height: calc(100% - 36px);
        max-height: calc(100% - 36px);
        min-height: 0;
        flex: 1 1 auto;
        object-fit: contain;
        display: block;
      }

      .side-menu-app-download-text {
        width: 90%;
        min-height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #000000;
        border-radius: 5px;
        color: #ffffff;
        font-size: 14px;
        line-height: 1.2;
        font-weight: bold;
        text-align: center;
        padding: 4px 10px;

        span {
          display: block;
          max-width: 100%;
          white-space: normal;
          overflow-wrap: anywhere;
          word-break: break-word;
        }
      }
    }

    .side-menu-message {
      position: absolute;
      left: 15px;
      right: 15px;
      // bottom: calc(5% + env(safe-area-inset-bottom));
      bottom: 2dvh;

      height: 160px;
      background-image: url('@/assets/pic/side-message.png');
      background-size: 100% 100%;
      background-repeat: no-repeat;
      padding: 10px;
      display: flex;
      flex-direction: column;
      align-items: center;
      box-sizing: border-box;

      .star-img {
        position: absolute;
        width: 20px;
        height: 20px;
        left: 20px;

        img {
          max-width: 100%;
          max-height: 100%;
        }
      }

      .side-menu-message-title {
        text-align: center;
        font-weight: bold;
        font-size: 18px;
        color: #fff;
        white-space: normal;
        overflow-wrap: anywhere;
        word-break: break-word;
      }

      .side-menu-message-free {
        text-align: center;
        font-size: 14px;
        margin: 8px 0;
        white-space: normal;
        overflow-wrap: anywhere;
        word-break: break-word;

        span:nth-child(1) {
          color: #ffb800;
        }

        span:nth-child(2) {
          color: #fff;
        }
      }

      .side-menu-getpro {
        width: 80%;
        min-height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #141427;
        border-radius: 5px;
        color: #fff;
        font-size: 20px;
        line-height: 1.2;
        font-weight: bold;
        text-align: center;
        padding: 6px 10px;
        white-space: normal;
        overflow-wrap: anywhere;
        word-break: break-word;

        &.compact-getpro {
          font-size: 18px;
          min-height: 32px;
          padding: 4px 10px;
        }
      }

      // Russian, Arabic, Hindi, etc. have longer text — use compact sizing
      &.compact-locale {
        .side-menu-message-free {
          font-size: 12px;
          line-height: 1.3;
          margin: 5px 0;
        }

        .side-menu-getpro {
          font-size: 18px;
          min-height: 32px;
          padding: 4px 10px;
        }
      }

      // Italian: smaller title & free message, compact getpro handled separately
      &.compact-it {
        .side-menu-message-title {
          font-size: 18px;
          line-height: 1.3;
        }

        .side-menu-message-free {
          font-size: 14px;
          line-height: 1.3;
          margin: 5px 0;
        }
      }

      // Portuguese (Brazil): smaller title, compact getpro handled separately
      &.compact-pt {
        .side-menu-message-title {
          font-size: 16px;
          line-height: 1.3;
        }
      }

      // French: smaller title, compact getpro handled separately
      &.compact-fr {
        .side-menu-message-title {
          font-size: 16px;
          line-height: 1.3;
        }
      }

      // German: smaller title only
      &.compact-de {
        .side-menu-message-title {
          font-size: 16px;
          line-height: 1.3;
        }
      }
    }

  }

  @media (max-width: 767px) {
    .sidebar-menu {
      // 移动端：侧边栏内容（导航 + Download App 卡片 + Supercharge 卡片）比一屏高，
      // 让侧栏可以纵向滚动，两张卡片改成跟随文档流排在导航下面，
      // 这样 Download App 在手机上也能显示，且不会像绝对定位那样压在导航项上。
      .sidebar-content {
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
      }

      .side-menu-app-download,
      .side-menu-message {
        position: static;
        width: auto;
        margin-top: 12px;
      }
    }
  }

  // Eight navigation rows end near 474px; the download card (~180px) is the
  // first to go when viewport height shrinks.
  // 只在桌面端生效：移动端改成可滚动的流式排布后不需要再隐藏。
  // 断点算法：导航栈 ~474px，下载卡从 bottom(2dvh + 180px) 起算，
  // 两者不重叠需要 0.98 * vh > 474 + 360 ≈ 851px。
  @media (min-width: 768px) and (max-height: 851px) {
    .sidebar-menu {
      .side-menu-app-download {
        display: none;
      }
    }
  }

  // When the viewport is even shorter, also hide the message card (~160px).
  // 只剩信息卡时预留区变成 160px + 2dvh：0.98 * vh > 474 + 160 ≈ 650px。
  @media (max-height: 650px) {
    .sidebar-menu {
      .side-menu-message {
        display: none;
      }
    }
  }
</style>

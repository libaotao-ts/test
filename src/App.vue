<script setup>
import LoginPage from '@/views/frontend/pages/email-login.vue'
import ClaimBox from '@/views/mine/message/claim-box.vue'
import Benefits from './components/mine/benefits.vue'
// import GemsMessageDialog from './components/mine/gems-message-dialog.vue'
import SubscribePopup from '@/views/SubscribePopup/SubscribePopup.vue'
// import gemsDialog from './components/mine/gems-dialog.vue'
import { useMainStore } from '@/store/main'
import '@/styles/font.css'
import { getSku, setUserNickname } from '@/utils/api'
import { ensurePersona } from '@/utils/persona'
import { storeToRefs } from 'pinia'
import { onBeforeMount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GetGemsDialog from './components/mine/get-gems-dialog.vue'
import PersonaCreateDialog from './components/mine/persona-create-dialog.vue'
import './global.css'
import { settingStore } from './store/notPresist'
const route = useRoute()
const router = useRouter()
const mainStore = useMainStore()
const { user, cachedViews } = storeToRefs(mainStore)
const setStore = settingStore()

// 首次打开：检查是否创建过人设，未创建则弹窗引导创建人设或填写昵称
const checkPersona = async(userId) => {
  // 初次打开：本地已有昵称则不再弹创建人设弹窗
  if (localStorage.getItem('nikeName') && localStorage.getItem('currentUserId')) {
    return
  }
  await ensurePersona(userId, 'first-open')
}

// 关闭创建人设弹窗：chat 来源 = 取消跳转（什么都不变）；first-open 来源 = 切到填写昵称
const handlePersonaClose = () => {
  if (setStore.personaDialogSource === 'chat') {
    setStore.showPersonaCreate = false
  } else {
    setStore.personaDialogMode = 'nickname'
  }
}

// 去创建人设 → 跳转 OC 创建页
const handlePersonaCreate = () => {
  setStore.showPersonaCreate = false
  router.push({ path: '/create-center', query: { action: 'persona' } })
}

// 提交昵称 → 调接口 + 存本地
const handleNicknameSubmit = async(name) => {
  const userId = user.value?.user_id
  if (!userId || !name?.trim()) return
  try {
    const res = await setUserNickname({
      userId,
      isGlobal: true,
      info: { name: name.trim() }
    })
    localStorage.setItem('nikeName', res?.name || name.trim())
    localStorage.setItem('currentUserId', String(userId))
    setStore.showPersonaCreate = false
  } catch (error) {
    console.error('设置昵称失败:', error)
  }
}

// 用户登录/初始化后检查一次
watch(
  () => user.value?.user_id,
  (userId) => {
    if (userId) checkPersona(userId)
  },
  { immediate: true }
)

// show claim
// function showClaimFn() {
//     const date = new Date();
//     const today = date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
//     if (today !== mainStore.showClaimData.time) {
//         mainStore.showClaimData.show = true;
//     } else {
//         return
//     }
// }

onBeforeMount(async() => {
  // showClaimFn();
  // loginFn()
  detectDevice()
  await mainStore.$hydrate()
})

// 判断设备
const detectDevice = () => {
  const ua = navigator.userAgent
  const isMobile = /iPhone|iPad|iPod|Android|Mobile|Windows Phone/i.test(ua)
  const isTablet = /iPad|Android|PlayBook/i.test(ua) && !/Mobile/i.test(ua)

  if (isTablet) setStore.appDev = 'app3'
  else if (isMobile) setStore.appDev = 'app2'
  else setStore.appDev = 'app1'
}

watch(
  () => route.meta.keepAlive,
  (newVal) => {
    if (newVal && !cachedViews.value.includes(route.name)) {
      cachedViews.value.push(route.name)
    }
  },
  { immediate: true }
)

// const loginFn = () => {
//     const url = window.location.href;
//     if (url.includes('?')) {
//         const urlParams = new URLSearchParams(url.split('?')[1]);
//         const code = urlParams.get('code');
//         const scope = urlParams.get('scope');

//         if (scope.includes('google')) {
//             console.log('google');
//         } else if (scope.includes('apple')) {
//             console.log('apple');
//         } else {
//             return
//         }
//     }
// }

// 获取sku列表数据
const getSkus = async() => {
  try {
    const res = await getSku({
      userId: user.value.user_id,
      ts: new Date().getTime()
    })
    if (Array.isArray(res) && res.length > 0) {
      mainStore.skuList = res
    }
  } catch (error) {
    console.error('getSku error :', error)
  }
}

// 远程配置项
// const storeSetting = async () => {
//     try {
//         const res = await getStoreSetting()
//         console.log(res);

//         if (Array.isArray(res.store.subscription) && res.store.subscription.length) {
//             console.log(res.store.subscription);
//         }

//         if (Array.isArray(res.store.consumable.productlist) && res.store.consumable.productlist.length) {
//             // coinsArr.value = res.store.consumable.productlist
//             console.log(res.store.consumable.productlist);
//         }
//     } catch (error) {
//         console.error('get store 请求失败:', error);
//     }
// }
</script>

<template>
  <div id="app">
    <router-view v-slot="{ Component }">
      <keep-alive :include="cachedViews" :max="5">
        <Component :is="Component" :key="$route.name" />
      </keep-alive>
    </router-view>

    <!-- claim -->
    <ClaimBox v-show="mainStore.showClaimData.show"></ClaimBox>

    <!-- Benefits Center -->
    <Benefits v-if="setStore.showBenefits"></Benefits>

    <!-- Login -->
    <LoginPage v-show="setStore.showLogin"></LoginPage>

    <!-- Subscribe Popup -->
    <SubscribePopup v-if="setStore.showGemsDialog"></SubscribePopup>

    <!-- Get Gems Dialog -->
    <GetGemsDialog v-show="setStore.showGetGems"></GetGemsDialog>

    <!-- 创建人设 / 填写昵称弹窗 -->
    <PersonaCreateDialog
      :visible="setStore.showPersonaCreate"
      :mode="setStore.personaDialogMode"
      @close="handlePersonaClose"
      @create="handlePersonaCreate"
      @submit="handleNicknameSubmit"
    />
  </div>
</template>

<style lang="scss">
  .text-ellipsis {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .set-input {
    border: none;
    background: transparent;
    outline: none;
    resize: none;

    &::placeholder {
      border: none;
    }
  }

  .scrollbar {
    &::-webkit-scrollbar {
      width: 6px;
      -webkit-transition: background-color 0.2s linear, width 0.2s ease-in-out;
      background: transparent;
    }

    &:hover::-webkit-scrollbar-thumb {
      background-color: #aaa;
      border-radius: 6px;
      transition: background-color 0.2s linear, width 0.2s ease-in-out;
      -webkit-transition: background-color 0.2s linear, width 0.2s ease-in-out;
      width: 6px;
      opacity: 0.6;
    }

    &:hover::-webkit-scrollbar-thumb:hover {
      background-color: darkgrey;
      /* 激活状态下滑块颜色 */
    }

    &:hover::-webkit-scrollbar-thumb:hover {
      background-color: #999;
      width: 11px;
      scrollbar-color: auto;
    }
  }
</style>

<script setup>
import ClaimBox from "@/views/mine/message/claim-box.vue";
import Benefits from "./components/mine/benefits.vue";
import LoginPage from '@/views/frontend/pages/email-login.vue'
import GemsMessageDialog from "./components/mine/gems-message-dialog.vue";
import gemsDialog from "./components/mine/gems-dialog.vue";
import GetGemsDialog from "./components/mine/get-gems-dialog.vue";
import { useUrlSearchParams } from '@vueuse/core'
import { useMainStore } from "@/store/main";
import { settingStore } from "./store/notPresist";
import { onMounted, ref, watch, onBeforeMount } from "vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import { getSku, getStoreSetting } from '@/utils/api'

const route = useRoute()
const mainStore = useMainStore();
const { user, cachedViews } = storeToRefs(mainStore);
const setStore = settingStore();

// show claim
function showClaimFn() {
    const date = new Date();
    const today = date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
    if (today !== mainStore.showClaimData.time) {
        mainStore.showClaimData.show = true;
    } else {
        return
    }
}

onBeforeMount(async () => {
    // showClaimFn();
    // loginFn()
    detectDevice()
    await mainStore.$hydrate()

    const params = useUrlSearchParams('hash')

    if (params.userId) {
        await mainStore.loginUser(params.userId)
        mainStore.queryUserHistory()
        return
    }

    await mainStore.initUser()
    mainStore.queryUserHistory()
    getSkus()
    // storeSetting()
})

// 判断设备
const detectDevice = () => {
    const ua = navigator.userAgent
    const isMobile = /iPhone|iPad|iPod|Android|Mobile|Windows Phone/i.test(ua)
    const isTablet = /iPad|Android|PlayBook/i.test(ua) && !/Mobile/i.test(ua)

    if (isTablet) settingStore.appDev = 'app3'
    else if (isMobile) settingStore.appDev = 'app2'
    else settingStore.appDev = 'app1'
}

watch(
    () => route.meta.keepAlive,
    (newVal) => {
        if (newVal && !cachedViews.value.includes(route.name)) {
            cachedViews.value.push(route.name);
        }
    },
    { immediate: true }
);

const loginFn = () => {
    const url = window.location.href;
    if (url.includes('?')) {
        const urlParams = new URLSearchParams(url.split('?')[1]);
        const code = urlParams.get('code');
        const scope = urlParams.get('scope');

        if (scope.includes('google')) {
            console.log('google');
        } else if (scope.includes('apple')) {
            console.log('apple');
        } else {
            return
        }
    }
}

// 获取sku列表数据
const getSkus = async () => {
    try {
        const res = await getSku({
            userId: user.value.user_id,
            ts: new Date().getTime()
        })
        if (Array.isArray(res) && res.length > 0) {
            mainStore.skuList = res
        }
    } catch (error) {
        console.error('getSku error :', error);
    }
};


// 远程配置项
const storeSetting = async () => {
    try {
        const res = await getStoreSetting()
        console.log(res);

        if (Array.isArray(res.store.subscription) && res.store.subscription.length) {
            console.log(res.store.subscription);
        }

        if (Array.isArray(res.store.consumable.productlist) && res.store.consumable.productlist.length) {
            // coinsArr.value = res.store.consumable.productlist
            console.log(res.store.consumable.productlist);
        }
    } catch (error) {
        console.error('get store 请求失败:', error);
    }
};

// import { useIntervalFn } from '@vueuse/core';
// const memoryUsage = ref(0);
// useIntervalFn(() => {
//   if (performance.memory) {
//     memoryUsage.value = performance.memory.usedJSHeapSize;
//     console.log(`Memory usage: ${memoryUsage.value / 1024 / 1024} MB`);
//   }
// }, 5000); 
</script>

<template>
    <div id="app">
        <router-view v-slot="{ Component }">
            <keep-alive :include="cachedViews">
                <Component :is="Component" :key="$route.name" />
            </keep-alive>
        </router-view>

        <!-- claim -->
        <ClaimBox v-show="mainStore.showClaimData.show"></ClaimBox>

        <!-- Benefits Center -->
        <Benefits v-if="setStore.showBenefits"></Benefits>

        <!-- Login -->
        <LoginPage v-show="setStore.showLogin"></LoginPage>

        <!-- Gems Message Dialog -->
        <GemsMessageDialog v-show="setStore.showGemsMessage"></GemsMessageDialog>

        <!-- Gems Dialog -->
        <gemsDialog v-show="setStore.showGemsDialog"></gemsDialog>

        <!-- Get Gems Dialog -->
        <GetGemsDialog v-show="setStore.showGetGems"></GetGemsDialog>
    </div>
</template>

<style lang="scss">
.text-ellipsis {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.pointer {
    cursor: pointer;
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
        -webkit-transition: background-color .2s linear, width .2s ease-in-out;
        background: transparent;
    }

    &:hover::-webkit-scrollbar-thumb {
        background-color: #aaa;
        border-radius: 6px;
        transition: background-color .2s linear, width .2s ease-in-out;
        -webkit-transition: background-color .2s linear, width .2s ease-in-out;
        width: 6px;
        opacity: .6;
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

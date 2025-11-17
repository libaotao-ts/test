<template>
    <!-- Left Sidebar Menu -->
    <div class="sidebar-menu">
        <div class="logo-col pointer" @click="router.push('/home')">
            <img src="@/assets/pic/logo.png" alt="Logo" />
            <span>
                <img src="@/assets/pic/logo-text.png" alt="">
            </span>
        </div>
        <div class="side-menu-item pointer" @click="router.push('/home')"
            :class="route.name === 'home' ? 'active' : ''">
            <div class="side-menu-item-img">
                <img src="@/assets/pic/explore.png" alt="" v-if="route.name === 'home'">
                <img src="@/assets/pic/explore-0.png" alt="" v-else>
            </div>
            <div class="side-menu-item-text">Explore</div>
        </div>
        <div class="side-menu-item pointer" @click="router.push('/chat')"
            :class="route.name === 'chat' ? 'active' : ''">
            <div class="side-menu-item-img">
                <img src="@/assets/pic/chaticon-0.png" alt="" v-if="route.name === 'chat'">
                <img src="@/assets/pic/chaticon.png" alt="" v-else>
            </div>
            <div class="side-menu-item-text">Chats</div>
        </div>
        <div class="side-menu-item pointer" @click="router.push('/create')"
            :class="(route.name === 'create' || route.name === 'create-center') ? 'active' : ''">
            <div class="side-menu-item-img">
                <img src="@/assets/pic/create.png" alt=""
                    v-if="route.name === 'create' || route.name === 'create-center'">
                <img src="@/assets/pic/create-0.png" alt="" v-else>
            </div>
            <div class="side-menu-item-text">Create Center</div>
        </div>
        <div class="side-menu-item pointer gift" @click="setStore.showBenefits = !setStore.showBenefits">
            <div class="side-menu-item-img"><img src="@/assets/pic/gift.png" alt=""></div>
            <div class="side-menu-item-text">Gift Center</div>
        </div>
        <div class="side-menu-item pointer" @click="router.push('/aboutus/about')"
            :class="route.name === 'aboutus-type' ? 'active' : ''">
            <div class="side-menu-item-img"><img src="@/assets/pic/aboutus.png" alt=""></div>
            <div class="side-menu-item-text">About Us</div>
        </div>
        <div class="side-menu-message pointer no-select" @click="router.push('/store')">
            <div class="star-img"><img src="@/assets/pic/star.png" alt=""></div>
            <div class="side-menu-message-title">Supercharge</div>
            <div class="side-menu-message-title">Your Experience</div>
            <div class="side-menu-message-free">Free Messages: <span>{{ userGemsCount }}</span></div>
            <div class="side-menu-getpro">Get Pro</div>
        </div>
    </div>

    <div class="sidebar-menu-middle pointer">
        <div class="middle-logo" @click="router.push('/home')"><img src="@/assets/pic/logo.png" alt="Logo" /></div>
        <div class="middle-item" :class="route.name === 'home' ? 'active' : ''" @click="router.push('/home')">
            <img src="@/assets/pic/explore.png" alt="" v-if="route.name === 'home'">
            <img src="@/assets/pic/explore-0.png" alt="" v-else>
        </div>
        <div class="middle-item" :class="route.name === 'chat' ? 'active' : ''" @click="router.push('/chat')">
            <img src="@/assets/pic/chaticon-0.png" alt="" v-if="route.name === 'chat'">
            <img src="@/assets/pic/chaticon.png" alt="" v-else>
        </div>
        <div class="middle-item" :class="(route.name === 'create' || route.name === 'create-center') ? 'active' : ''"
            @click="router.push('/create')">
            <img src="@/assets/pic/create.png" alt="" v-if="route.name === 'create' || route.name === 'create-center'">
            <img src="@/assets/pic/create-0.png" alt="" v-else>
        </div>
        <div class="middle-item" @click="setStore.showBenefits = !setStore.showBenefits">
            <img src="@/assets/pic/gift.png" alt="">
        </div>
        <div class="middle-item" @click="router.push('/aboutus/about')">
            <img src="@/assets/pic/aboutus.png" alt="">
        </div>
    </div>

    <div class="sidebar-menu-small">
        <downloadBanner v-if="(isIOS() || isAndroid()) && showDownloadBanner" @download="handleDownload" @close="showDownloadBanner = false"/>
        <div class="menu-item">
            <div class="small-item pointer" @click="router.push('/home')">
                <img src="@/assets/pic/explore.png" alt="" v-if="route.name === 'home'">
                <img src="@/assets/pic/explore-0.png" alt="" v-else>
                <div class="small-item-text" :class="route.name === 'home' ? 'active' : ''">Explore</div>
            </div>
            <div class="small-item pointer" @click="router.push('/chat')">
                <img src="@/assets/pic/chaticon-0.png" alt="" v-if="route.name === 'chat'">
                <img src="@/assets/pic/chaticon.png" alt="" v-else>
                <div class="small-item-text" :class="route.name === 'chat' ? 'active' : ''">Chats</div>
            </div>
            <div class="small-item pointer" @click="router.push('/create')">
                <img src="@/assets/pic/create.png" alt=""
                    v-if="route.name === 'create' || route.name === 'create-center'">
                <img src="@/assets/pic/create-0.png" alt="" v-else>
                <div class="small-item-text"
                    :class="(route.name === 'create' || route.name === 'create-center') ? 'active' : ''">Create</div>
            </div>
            <div class="small-item pointer" @click="router.push('/store')">
                <img src="@/assets/pic/store-icon.png" alt="" v-if="route.name === 'store'">
                <img src="@/assets/pic/store-icon-o.png" alt="" v-else>
                <div class="small-item-text" :class="route.name === 'store' ? 'active' : ''">Store</div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { router } from '@/router'
import { useRoute } from 'vue-router'
import { settingStore } from '@/store/notPresist'
import { useMainStore } from '@/store/main'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import downloadBanner from './download-banner.vue'

const route = useRoute()
const setStore = settingStore()
const mainStore = useMainStore()
const showDownloadBanner = ref(true)
const { user } = storeToRefs(mainStore)

const userGemsCount = computed(() => {
    if (
        Number.isInteger(user.value?.remains_message)
        || user.value?.remains_message === "Unlimited") {
        return user.value?.remains_message
    }
    return 'unknown'
})

function isIOS() {
    const t = navigator.userAgent.toLowerCase(),
        e = /iphone|ipod/.test(t) || /ipad/.test(t),
        n = /macintosh/.test(t) && navigator.maxTouchPoints > 0;
    return e || n
}

function isAndroid() {
    const t = navigator.userAgent.toLowerCase();
    return /android/.test(t)
}

const handleDownload = () => {
    if (isIOS()) {
        window.location.href = 'https://apps.apple.com/app/id6683297635';
    } else if (isAndroid()) {
        window.location.href = 'https://play.google.com/store/apps/details?id=com.aismart.chat.android';
    }
}
</script>

<style lang="scss" scoped>
/* 小屏幕设备（宽度小于 768px） */
@media (max-width: 767px) {
    .sidebar-menu {
        /* 隐藏侧边栏 */
        display: none;
    }

    .sidebar-menu-middle {
        display: none;
    }

    .sidebar-menu-small {
        display: block;
    }
}

/* 中等屏幕设备（宽度在 768px 到 991px 之间） */
@media (min-width: 768px) and (max-width: 991px) {
    .sidebar-menu {
        display: none;
    }

    .sidebar-menu-middle {
        display: block;
    }

    .sidebar-menu-small {
        display: none !important;
    }
}

/* 大屏幕设备（宽度大于等于 992px） */
@media (min-width: 992px) {
    .sidebar-menu-middle {
        display: none;
    }

    .sidebar-menu-small {
        display: none !important;
    }
}

.sidebar-menu {
    height: 100%;

    .logo-col {
        // width: 100%;
        height: 48px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 10px;

        >img {
            max-width: 40px;
            max-width: 40px;
        }

        span {
            height: 40px;
            width: 80px;

            img {
                width: 100%;
                height: 100%;
                object-fit: contain;
            }
        }
    }

    .side-menu-item {
        width: 100%;
        height: 50px;
        margin-bottom: 10px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px;

        .side-menu-item-img {
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;

            img {
                max-width: 100%;
                max-height: 100%;
            }
        }

        .side-menu-item-text {
            flex: 1;
            height: 100%;
            display: flex;
            align-items: center;
            margin-left: 20px;
            color: #fff;
        }
    }

    .active {
        background-color: #5F576B;
    }

    .gift {
        border: 2px solid #826EFE;

        &:hover {
            background: linear-gradient(90deg, #664A8D 0%, #12091E 100%);
        }
    }

    .side-menu-message {
        width: calc(100% - 30px);
        height: 160px;
        position: absolute;
        bottom: 5%;
        background-image: url("@/assets/pic/side-message.png");
        background-size: 100% 100%;
        background-repeat: no-repeat;
        padding: 10px;
        display: flex;
        flex-direction: column;
        align-items: center;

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
        }

        .side-menu-message-free {
            text-align: center;
            font-size: 14px;
            margin: 15px 0;

            span:nth-child(1) {
                color: #FFB800;
            }

            span:nth-child(2) {
                color: #fff;
            }
        }

        .side-menu-getpro {
            width: 80%;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: #141427;
            border-radius: 8px;
            color: #fff;
            font-size: 20px;
            font-weight: bold;
        }
    }
}

.sidebar-menu-middle {
    position: fixed;
    left: 0;
    top: 0;
    width: 65px;
    z-index: 99;
    padding: 15px;
    height: 100%;
    background-color: #161819;

    .middle-logo {
        width: 40px;
        height: 40px;
        margin-bottom: 25px;

        img {
            max-width: 100%;
            max-height: 100%;
        }
    }

    .middle-item {
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
        margin-bottom: 10px;

        img {
            max-width: 70%;
            max-height: 70%;
        }
    }

    .active {
        background-color: #5F576B;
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
                color: #9F9F9F;
            }

            .active {
                color: #fff;
            }
        }
    }
}
</style>

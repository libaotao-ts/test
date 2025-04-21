import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router';
import { useMainStore } from "@/store/main";

// **************  Frontend   ************** //

import Chat from '@/views/frontend/pages/chat/chat.vue'
import ArchiveChat from '@/views/frontend/pages/chat/archive-chat.vue'
import PinnedChat from '@/views/frontend/pages/chat/pinned-chat.vue'
import Call from '@/views/frontend/pages/call/call.vue'
import VideoCall from '@/views/frontend/pages/contact/video-call.vue'
import AudioCall from '@/views/frontend/pages/contact/audio-call.vue'
import Contact from '@/views/frontend/pages/contact/contact.vue'
import Settings from '@/views/frontend/pages/settings/settings.vue'
import EmailLogin from '@/views/frontend/pages/email-login.vue'
import PhoneLogin from '@/views/frontend/pages/phone-login.vue'
import ForgotPassword from '@/views/frontend/pages/forgot-password.vue'
import ResetPassword from '@/views/frontend/pages/reset-password.vue'
import ResetPasswordSuccess from '@/views/frontend/pages/reset-password-success.vue'
import Register from '@/views/frontend/pages/register.vue'
import Create from '@/views/frontend/pages/create/create.vue';
import CreateCenter from '@/views/frontend/pages/create/create-center.vue';
import CreateClone from '@/views/frontend/pages/create/create-clone.vue';
import Search from '@/views/mine/search/search.vue';

// ************** My Routes ************** //

const routes = [
    {
        path: '/',
        redirect: '/home'
    },
    {
        path: '/home',
        name: 'home',
        component: () => import("@/views/frontend/pages/home/home.vue"),
        meta: {
            keepAlive: true
        }
    },
    {
        path: '/store',
        name: 'store',
        component: () => import("@/views/mine/store.vue"),
        meta: {
            keepAlive: true
        }
    },
    {
        path: '/role',
        name: 'role',
        component: () => import("@/views/mine/role/role-info.vue"),
        meta: {
            keepAlive: false
        }
    },
    {
        path: '/chat',
        name: 'chat',
        component: Chat,
        meta: {
            keepAlive: true
        }
    },
    // {
    //     path: '/create',
    //     name: 'create',
    //     component: () => import("@/views/frontend/pages/create/create.vue"),
    //     meta: {
    //         keepAlive: true
    //     }
    // },
    // {
    //     path: '/create-center',
    //     name: 'create-center',
    //     component: CreateCenter,
    //     meta: {
    //         keepAlive: false
    //     }
    // },
    // {
    //     path: '/create-clone',
    //     name: 'create-clone',
    //     component: CreateClone,
    //     meta: {
    //         keepAlive: true
    //     }
    // },
    {
        path: '/search',
        name: 'search',
        component: Search,
        meta: {
            keepAlive: true
        }
    },


    // {
    //     path: '/archive-chat',
    //     name: 'archive-chat',
    //     component: ArchiveChat,
    //     meta: {
    //         keepAlive: true
    //     }
    // },
    // {
    //     path: '/pinned-chat',
    //     name: 'pinned-chat',
    //     component: PinnedChat,
    //     meta: {
    //         keepAlive: true
    //     }
    // },

    // {
    //     path: '/call',
    //     name: 'call',
    //     component: Call
    // },
    // {
    //     path: '/video-call',
    //     name: 'video-call',
    //     component: VideoCall
    // },
    // {
    //     path: '/audio-call',
    //     name: 'audio-call',
    //     component: AudioCall
    // },
    // {
    //     path: '/contact',
    //     name: 'contact',
    //     component: Contact
    // },
    // {
    //     path: '/settings',
    //     name: 'settings',
    //     component: Settings
    // },
    // {
    //     path: '/email-login',
    //     name: 'email-login',
    //     component: EmailLogin
    // },
    // {
    //     path: '/phone-login',
    //     name: 'phone-login',
    //     component: PhoneLogin
    // },
    // {
    //     path: '/forgot-password',
    //     name: 'forgot-password',
    //     component: ForgotPassword
    // },
    // {
    //     path: '/reset-password',
    //     name: 'reset-password',
    //     component: ResetPassword
    // },
    // {
    //     path: '/reset-password-success',
    //     name: 'reset-password-success',
    //     component: ResetPasswordSuccess
    // },
    // {
    //     path: '/register',
    //     name: 'register',
    //     component: Register
    // },
];

export const router = createRouter({
    // history: createWebHistory('/aichat'),
    history: createWebHashHistory(),
    linkActiveClass: 'active',
    routes,
    scrollBehavior(to, from, savedPosition) {

        if (savedPosition) {
            return savedPosition // 从缓存恢复滚动位置
        }

        // 编程式导航时使用手动保存的位置
        const manualPos = scrollPositions[to.fullPath]
        return manualPos ? { ...manualPos, behavior: 'auto' } : { top: 0 }
    }
});

// 全局存储滚动位置
const scrollPositions = {}

// router.js
router.beforeEach((to, from) => {
    const store = useMainStore();
    if (to.meta.keepAlive && !store.cachedViews.includes(to.name)) {
        store.addView(to.name);
    }
});

// 监听路由变化记录位置
router.afterEach((to, from) => {
    if (from.meta.keepAlive) {
        scrollPositions[from.fullPath] = {
            top: document.documentElement.scrollTop,
            left: document.documentElement.scrollLeft
        }
    }
})


import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router';
import { useMainStore } from "@/store/main";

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
        path: '/role/:roleId',
        name: 'role',
        component: () => import("@/views/mine/role/role-info.vue"),
        meta: {
            keepAlive: false
        }
    },
    {
        path: '/chat',
        name: 'chat',
        component: () => import("@/views/frontend/pages/chat/chat.vue"),
        meta: {
            keepAlive: true
        }
    },
    {
        path: '/create',
        name: 'create',
        component: () => import("@/views/frontend/pages/create/create.vue"),
        meta: {
            keepAlive: true
        }
    },
    {
        path: '/create-center',
        name: 'create-center',
        component: () => import("@/views/frontend/pages/create/create-center.vue"),
        meta: {
            keepAlive: false
        }
    },
    {
        path: '/create-clone',
        name: 'create-clone',
        component: () => import("@/views/frontend/pages/create/create-clone.vue"),
        meta: {
            keepAlive: true
        }
    },
    {
        path: '/search',
        name: 'search',
        component: () => import("@/views/mine/search/search.vue"),
        meta: {
            keepAlive: true
        }
    },
    {
        path: '/aboutus/:type',
        name: 'aboutus-type',
        component: () => import("@/views/mine/aboutus/aboutus.vue"),
        meta: {
            keepAlive: true
        }
    }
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
router.beforeEach((to, from, next) => {

    // 判断是否匹配有效路由
    if (!to.matched.length) {
        next('/home') // 未匹配则跳转至Home
    } else {
        const store = useMainStore();
        if (to.meta.keepAlive && !store.cachedViews.includes(to.name)) {
            store.addView(to.name);
        }
        next()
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


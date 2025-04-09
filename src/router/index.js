import { createRouter, createWebHistory , createWebHashHistory } from 'vue-router';

// **************  Frontend   ************** //

import Chat from '@/views/frontend/pages/chat/chat.vue'
import ArchiveChat from '@/views/frontend/pages/chat/archive-chat.vue'
import PinnedChat from '@/views/frontend/pages/chat/pinned-chat.vue'
import Status from '@/views/frontend/pages/status/status.vue'
import EmptyStatus from '@/views/frontend/pages/status/empty-status.vue'
import StatusOther from '@/views/frontend/pages/status/status-other.vue'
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

// **************  Admin   ************** //

import Login from '@/views/admin/pages/login.vue'
import AdminIndex from '@/views/admin/pages/dashboard/index.vue'
import Users from '@/views/admin/pages/users/users.vue'
import Block_User from '@/views/admin/pages/users/block-user.vue'
import Report_User from '@/views/admin/pages/users/report-user.vue'
import Invite_User from '@/views/admin/pages/users/invite-user.vue'
import AdminChat from '@/views/admin/pages/chat/chat.vue'
import AdminCall from '@/views/admin/pages/call/call.vue'
import Stories from '@/views/admin/pages/stories/stories.vue'
import Profile_Settings from '@/views/admin/pages/settings/profile-settings.vue'
import Website_Settings from '@/views/admin/pages/settings/website-settings/website-settings.vue'
import System_Settings from '@/views/admin/pages/settings/system-settings.vue'
import Notification_Settings from '@/views/admin/pages/settings/notification-settings/notification-settings.vue'
import Localization_Settings from '@/views/admin/pages/settings/localization-settings.vue'
import Appearance_Settings from '@/views/admin/pages/settings/appearance-settings.vue'
import Social_Auth from '@/views/admin/pages/settings/social-auth.vue'
import Email_Settings from '@/views/admin/pages/settings/email-settings.vue'
import Sms_Settings from '@/views/admin/pages/settings/sms-settings.vue'
import Otp from '@/views/admin/pages/settings/otp.vue'
import Authentication_Settings from '@/views/admin/pages/settings/authentication-settings.vue'
import Storage from '@/views/admin/pages/settings/storage.vue'
import Ban_Address from '@/views/admin/pages/settings/ban-address/ban-address.vue'
import Gdpr from '@/views/admin/pages/settings/gdpr.vue'
import Language from '@/views/admin/pages/settings/language/language.vue'
import Notification from '@/views/admin/pages/notification.vue'
import Language_Translate from '@/views/admin/pages/settings/language/language-translate.vue'
import Language_App from '@/views/admin/pages/settings/language/language-app.vue'
import Language_Admin from '@/views/admin/pages/settings/language/language-admin.vue'
import Forgot_Password from '@/views/admin/pages/forgot-password.vue'
import Reset_Password from '@/views/admin/pages/reset-password.vue'
import Reset_Password_Success from '@/views/admin/pages/reset-password-success.vue'
import Blank_Page from '@/views/admin/pages/others/blank-page.vue'
import Components from '@/views/admin/pages/others/components/components.vue'
import Formbasicinput from '@/views/admin/pages/others/form/formbasic/formbasicinput'
import Forminput from '@/views/admin/pages/others/form/forminput/forminput'
import FormHorizontal from '@/views/admin/pages/others/form/formhorizontal/formhorizontal'
import Formmask from '@/views/admin/pages/others/form/formmask/formmask'
import Formvalidation from '@/views/admin/pages/others/form/formvalidation'
import Formvertical from '@/views/admin/pages/others/form/formvertical'
import Basictable from '@/views/admin/pages/others/table/basictable'
import Datatable from '@/views/admin/pages/others/table/datatable'
import Vector_Maps from '@/views/admin/pages/others/vector-maps.vue'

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
    {
        path: '/create',
        name: 'create',
        component: Create,
        meta: {
            keepAlive: true
        }
    },
    {
        path: '/create-center',
        name: 'create-center',
        component: CreateCenter,
        meta: {
            keepAlive: false
        }
    },
    {
        path: '/archive-chat',
        name: 'archive-chat',
        component: ArchiveChat,
        meta: {
            keepAlive: true
        }
    },
    {
        path: '/pinned-chat',
        name: 'pinned-chat',
        component: PinnedChat,
        meta: {
            keepAlive: true
        }
    },
    {
        path: '/status',
        name: 'status',
        component: Status,
        meta: {
            keepAlive: true
        }
    },
    {
        path: '/empty-status',
        name: 'empty-status',
        component: EmptyStatus,
        meta: {
            keepAlive: true
        }
    },
    {
        path: '/status-other',
        name: 'status-other',
        component: StatusOther
    },
    {
        path: '/call',
        name: 'call',
        component: Call
    },
    {
        path: '/video-call',
        name: 'video-call',
        component: VideoCall
    },
    {
        path: '/audio-call',
        name: 'audio-call',
        component: AudioCall
    },
    {
        path: '/contact',
        name: 'contact',
        component: Contact
    },
    {
        path: '/settings',
        name: 'settings',
        component: Settings
    },
    {
        path: '/email-login',
        name: 'email-login',
        component: EmailLogin
    },
    {
        path: '/phone-login',
        name: 'phone-login',
        component: PhoneLogin
    },
    {
        path: '/forgot-password',
        name: 'forgot-password',
        component: ForgotPassword
    },
    {
        path: '/reset-password',
        name: 'reset-password',
        component: ResetPassword
    },
    {
        path: '/reset-password-success',
        name: 'reset-password-success',
        component: ResetPasswordSuccess
    },
    {
        path: '/register',
        name: 'register',
        component: Register
    },

    // **************  Admin   ************** //

    {
        path: '/admin-template/',
        name: 'login',
        component: Login
    },
    {
        path: '/admin-template/admin-index',
        name: 'adminindex',
        component: AdminIndex
    },
    {
        path: '/admin-template/users',
        name: 'users',
        component: Users
    },
    {
        path: '/admin-template/block-user',
        name: 'block-user',
        component: Block_User
    },
    {
        path: '/admin-template/report-user',
        name: 'report-user',
        component: Report_User
    },
    {
        path: '/admin-template/invite-user',
        name: 'invite-user',
        component: Invite_User
    },
    {
        path: '/admin-template/chat',
        name: 'adminchat',
        component: AdminChat
    },
    {
        path: '/admin-template/call',
        name: 'admincall',
        component: AdminCall
    },
    {
        path: '/admin-template/stories',
        name: 'stories',
        component: Stories
    },
    {
        path: '/admin-template/profile-settings',
        name: 'profile-settings',
        component: Profile_Settings
    },
    {
        path: '/admin-template/website-settings',
        name: 'website-settings',
        component: Website_Settings
    },
    {
        path: '/admin-template/system-settings',
        name: 'system-settings',
        component: System_Settings
    },
    {
        path: '/admin-template/notification-settings',
        name: 'notification-settings',
        component: Notification_Settings
    },
    {
        path: '/admin-template/localization-settings',
        name: 'localization-settings',
        component: Localization_Settings
    },
    {
        path: '/admin-template/appearance-settings',
        name: 'appearance-settings',
        component: Appearance_Settings
    },
    {
        path: '/admin-template/social-auth',
        name: 'social-auth',
        component: Social_Auth
    },
    {
        path: '/admin-template/email-settings',
        name: 'email-settings',
        component: Email_Settings
    },
    {
        path: '/admin-template/sms-settings',
        name: 'sms-settings',
        component: Sms_Settings
    },
    {
        path: '/admin-template/otp',
        name: 'otp',
        component: Otp
    },
    {
        path: '/admin-template/authentication-settings',
        name: 'authentication-settings',
        component: Authentication_Settings
    },
    {
        path: '/admin-template/storage',
        name: 'storage',
        component: Storage
    },
    {
        path: '/admin-template/ban-address',
        name: 'ban-address',
        component: Ban_Address
    },
    {
        path: '/admin-template/gdpr',
        name: 'gdpr',
        component: Gdpr
    },
    {
        path: '/admin-template/language',
        name: 'language',
        component: Language
    },
    {
        path: '/admin-template/notification',
        name: 'notification',
        component: Notification
    },
    {
        path: '/admin-template/language-translate',
        name: 'language-translate',
        component: Language_Translate
    },
    {
        path: '/admin-template/language-app',
        name: 'language-app',
        component: Language_App
    },
    {
        path: '/admin-template/language-admin',
        name: 'language-admin',
        component: Language_Admin
    },
    {
        path: '/admin-template/forgot-password',
        name: 'adminforgot-password',
        component: Forgot_Password
    },
    {
        path: '/admin-template/reset-password',
        name: 'adminreset-password',
        component: Reset_Password
    },
    {
        path: '/admin-template/reset-password-success',
        name: 'adminreset-password-success',
        component: Reset_Password_Success
    },
    {
        path: '/admin-template/blank-page',
        name: 'blank-page',
        component: Blank_Page
    },
    {
        path: '/admin-template/components',
        name: 'components',
        component: Components
    },
    {
        path: '/admin-template/form-basic-inputs',
        name: 'form-basic-inputs',
        component: Formbasicinput
    },
    {
        path: '/admin-template/form-input-groups',
        name: 'form-input-groups',
        component: Forminput
    },
    {
        path: '/admin-template/form-horizontal',
        name: 'form-horizontal',
        component: FormHorizontal
    },
    {
        path: '/admin-template/form-mask',
        name: 'form-mask',
        component: Formmask
    },
    {
        path: '/admin-template/form-validation',
        name: 'form-validation',
        component: Formvalidation
    },
    {
        path: '/admin-template/form-vertical',
        name: 'form-vertical',
        component: Formvertical
    },
    {
        path: '/admin-template/tables-basic',
        name: 'tables-basic',
        component: Basictable
    },
    {
        path: '/admin-template/data-tables',
        name: 'data-tables',
        component: Datatable
    },
    {
        path: '/admin-template/vector-maps',
        name: 'vector-maps',
        component: Vector_Maps
    },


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

// 监听路由变化记录位置
router.afterEach((to, from) => {
    if (from.meta.keepAlive) {
        scrollPositions[from.fullPath] = {
            top: document.documentElement.scrollTop,
            left: document.documentElement.scrollLeft
        }
    }
})


import { createApp, defineAsyncComponent } from 'vue'
import { router } from '@/router'
import store from './store'
import App from '@/App.vue'
import { BootstrapVue3, BToastPlugin } from 'bootstrap-vue-3'
import VueEasyLightbox from 'vue-easy-lightbox'
import ElementUI from 'element-plus'
import imgLazy from './hook/lazyload'
// 只引入项目里实际用到的图标：原先 Object.entries(ElementPlusIconsVue) 会把 293 个图标全部打进首屏包
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightBold,
  CaretRight,
  Check,
  Close,
  CloseBold,
  Delete,
  Lock,
  Select,
  StarFilled,
  Top,
  WarningFilled
} from '@element-plus/icons-vue'
import dialogService from '@/hook/dialogService.js'
import { logEvent } from '@/utils/logger'
import 'vue3-carousel-3d/dist/index.css'
import 'element-plus/dist/index.css'
import svgIcon from '@/components/svg/svg-icon.js'
import i18n, { initAppLanguage } from '@/i18n'

// *************** Frontend Layout Components ***************
const SideMenu = defineAsyncComponent(() => import('@/views/frontend/layouts/side-menu.vue'))
const ChatSidebar = defineAsyncComponent(() => import('@/views/frontend/layouts/chat-sidebar.vue'))

// *************** Frontend Page Components ***************
const ChatContent = defineAsyncComponent(() => import('@/views/frontend/pages/chat/chat-content.vue'))
const ChatRightSidebar = defineAsyncComponent(() => import('@/views/frontend/pages/chat/chat-right-sidebar.vue'))

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-vue/dist/bootstrap-vue.css'
import 'boxicons/css/boxicons.min.css'
import '@/assets/css/app.css'

const app = createApp(App)
imgLazy(app)
// 仍然全局注册（模板里用 <Top />、:icon="'ArrowLeft'" 这类写法都依赖全局注册），只是范围收敛到实际使用的那批
const globalIcons = {
  ArrowLeft,
  ArrowRight,
  ArrowRightBold,
  CaretRight,
  Check,
  Close,
  CloseBold,
  Delete,
  Lock,
  Select,
  StarFilled,
  Top,
  WarningFilled
}

for (const [key, component] of Object.entries(globalIcons)) {
  app.component(key, component)
}

// *************** Frontend Layout Components ***************

app.component('side-menu', SideMenu)
app.component('chat-sidebar', ChatSidebar)

// *************** Frontend Page Components ***************

app.component('chat-content', ChatContent)
app.component('chat-right-sidebar', ChatRightSidebar)


app.use(BootstrapVue3)
app.use(BToastPlugin)
app.use(VueEasyLightbox)
app.use(ElementUI)
app.use(i18n)

initAppLanguage()

// 全局action弹窗方法
app.provide('actionDialog', dialogService)

// **********

app.use(router).use(store).use(svgIcon).mount('#app')

// Global Vue error handler — captures component render/lifecycle errors
app.config.errorHandler = (err, _vm, info) => {
  console.error('[Vue error]', info, err)
  try {
    logEvent('js_error', {
      message: err?.message || String(err),
      info,
      stack: err?.stack?.slice(0, 500) || ''
    })
  } catch (_) { /* logger itself must not throw */ }
}

// Uncaught promise rejections (e.g. failed API calls not caught by components)
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason
  try {
    logEvent('unhandled_rejection', {
      message: reason?.message || String(reason),
      stack: reason?.stack?.slice(0, 500) || ''
    })
  } catch (_) { /* noop */ }
})

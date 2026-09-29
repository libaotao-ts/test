import { createApp, defineAsyncComponent } from 'vue'
import { router } from '@/router'
import store from './store'
import App from '@/App.vue'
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
  EditPen,
  Lock,
  Select,
  StarFilled,
  Top,
  WarningFilled
} from '@element-plus/icons-vue'
import dialogService from '@/hook/dialogService.js'
import { logEvent } from '@/utils/logger'
import 'element-plus/dist/index.css'
import svgIcon from '@/components/svg/svg-icon.js'
import i18n, { initAppLanguage } from '@/i18n'

const SideMenu = defineAsyncComponent(() => import('@/views/frontend/layouts/side-menu.vue'))
const ChatSidebar = defineAsyncComponent(() => import('@/views/frontend/layouts/chat-sidebar.vue'))

const ChatContent = defineAsyncComponent(() => import('@/views/frontend/pages/chat/chat-content.vue'))
const ChatRightSidebar = defineAsyncComponent(() => import('@/views/frontend/pages/chat/chat-right-sidebar.vue'))

// UI 样式分层约定：布局/工具类用 Bootstrap 5，组件用 Element Plus。
// 原先还引了 bootstrap-vue(Bootstrap 4) 的 CSS，它在 BS5 之后加载、
// 会覆盖 BS5 的 .form-control / .dropdown-menu / .nav-link 等同名类，
// 造成"样式来源不可预测"；而项目里没有任何 BS4 专有类名在用，故移除。
import 'bootstrap/dist/css/bootstrap.min.css'
import '@/assets/css/app.css'

// Bootstrap 的 JS（bundle 里已含 Popper）：只为它的 data-api ——
// 现在只剩聊天右侧栏的分类标签在用（模板上的 data-bs-toggle="tab"），
// 没有这份 JS 那几个 tab 点了没反应。
// 顶栏的两个下拉（铃铛、头像）原先也走 data-bs-toggle="dropdown"，已改成 Vue 自己控制
// （见 components/mine/top-message.vue，Bootstrap 的下拉状态在 keep-alive 的
//  DOM 移进移出下会脱节，表现为点了打不开）。
// 之前是靠 bootstrap-vue-3（它内部 import "bootstrap"）顺带加载的，那次清理把它删掉后
// 这些交互整体失效了，所以这里显式引回来，恢复成原有行为。
import 'bootstrap/dist/js/bootstrap.bundle.min.js'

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
  EditPen,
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

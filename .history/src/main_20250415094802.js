import { createApp } from 'vue';
import { router } from '@/router';
import store from './store'
import App from "@/App.vue";
import {BootstrapVue3, BToastPlugin} from 'bootstrap-vue-3'
import VueEasyLightbox from "vue-easy-lightbox";
import Antd from 'ant-design-vue';
import ElementUI from 'element-plus';
import imgLazy from './hook/lazyload'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import dialogService from '@/hook/dialogService.js';

// ******************************
import 'swiper/css';
import 'element-plus/dist/index.css'
// *************** Frontend Layout Components ***************
import SideMenu from '@/views/frontend/layouts/side-menu.vue'
import ChatSidebar from '@/views/frontend/layouts/chat-sidebar.vue'
import ArchiveSidebar from '@/views/frontend/layouts/archive-sidebar.vue'
import PinnedSidebar from '@/views/frontend/layouts/pinned-sidebar.vue'
import GroupSidebar from '@/views/frontend/layouts/group-sidebar.vue'
import CallSidebar from '@/views/frontend/layouts/call-sidebar.vue'
import ContactSidebar from '@/views/frontend/layouts/contact-sidebar.vue'
import SettingsSidebar from '@/views/frontend/layouts/settings-sidebar.vue'

// *************** Frontend Page Components ***************
import ChatContent from '@/views/frontend/pages/chat/chat-content.vue'
import ChatEmoji from '@/views/frontend/pages/chat/emoji.vue'
import ChatImage from '@/views/frontend/pages/chat/chat-images.vue'
import ChatSelectMenu from '@/views/frontend/pages/chat/chat-select-menu.vue'
import ChatRightSelectMenu from '@/views/frontend/pages/chat/chat-right-select-menu.vue'
import ChatRightSidebar from '@/views/frontend/pages/chat/chat-right-sidebar.vue'
import ChatRightImage from '@/views/frontend/pages/chat/chat-right-image.vue'
import ChatRightVideo from '@/views/frontend/pages/chat/chat-right-video.vue'

import CallContent from '@/views/frontend/pages/call/call-content.vue'
import VideoCallContent from '@/views/frontend/pages/contact/video-call-content.vue'
import VideoRightSidebar from '@/views/frontend/pages/contact/video-right-sidebar.vue'
import SettingsContent from '@/views/frontend/pages/settings/settings-content.vue'

import EmojiType from '@/views/frontend/pages/chat/emoji-type.vue'
import ClickMenu from '@/views/frontend/pages/chat/click-menu.vue'
import ChatStarMessage from '@/views/frontend/pages/chat/chat-star-message.vue'
import MessageRightSidebar from '@/views/frontend/pages/chat/message-right-sidebar.vue'
import MessageInfoImg from '@/views/frontend/pages/chat/message-info-img.vue'
import SettingsSelectMenu from '@/views/frontend/pages/settings/settings-select-menu.vue'
import ContactSelectMenu from '@/views/frontend/pages/contact/contact-select-menu.vue'


//************** Breadcrumb **************/


import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-vue/dist/bootstrap-vue.css'
import '@fortawesome/fontawesome-free/css/fontawesome.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import 'boxicons/css/boxicons.css'
import 'boxicons/css/boxicons.min.css'
import 'vue3-tel-input/dist/vue3-tel-input.css'
import '@/assets/css/feather.css';

if(window.location.href.includes("/admin-template/")) {
    require('@/assets/css/style.css');
    require('ant-design-vue/dist/reset.css');
  }
  else {
    require('vue3-tel-input/dist/vue3-tel-input.css');
    require('@/assets/css/app.css');
}

const app = createApp(App)
imgLazy(app)
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// *************** Frontend Layout Components ***************

app.component('side-menu', SideMenu)
app.component('chat-sidebar', ChatSidebar)
app.component('archive-sidebar', ArchiveSidebar)
app.component('pinned-sidebar', PinnedSidebar)
app.component('group-sidebar', GroupSidebar)
app.component('call-sidebar', CallSidebar)
app.component('contact-sidebar', ContactSidebar)
app.component('settings-sidebar', SettingsSidebar)

// *************** Frontend Page Components ***************

app.component('chat-content', ChatContent)
app.component('chat-emoji', ChatEmoji)
app.component('chat-image', ChatImage)
app.component('chat-select-menu', ChatSelectMenu)
app.component('chat-right-select-menu', ChatRightSelectMenu)
app.component('chat-right-sidebar', ChatRightSidebar)
app.component('chat-right-image', ChatRightImage)
app.component('chat-right-video', ChatRightVideo)

app.component('call-content', CallContent)
app.component('video-call-content', VideoCallContent)
app.component('video-right-sidebar', VideoRightSidebar)
app.component('settings-content', SettingsContent)

app.component('emoji-type', EmojiType)
app.component('click-menu', ClickMenu)
app.component('chat-star-message', ChatStarMessage)
app.component('message-right-sidebar', MessageRightSidebar)
app.component('message-info-img', MessageInfoImg)
app.component('settings-select-menu', SettingsSelectMenu)
app.component('contact-select-menu', ContactSelectMenu)


app.use(BootstrapVue3)
app.use(BToastPlugin)
app.use(Antd)
app.use(VueEasyLightbox);
app.use(ElementUI)

// 全局action弹窗方法
app.provide("actionDialog", dialogService)

// **********

app.use(router).use(store).mount('#app');


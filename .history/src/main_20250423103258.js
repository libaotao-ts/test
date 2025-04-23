import { createApp } from 'vue';
import { router } from '@/router';
import store from './store'
import App from "@/App.vue";
import {BootstrapVue3, BToastPlugin} from 'bootstrap-vue-3'
import VueEasyLightbox from "vue-easy-lightbox";
// import Antd from 'ant-design-vue';
import ElementUI from 'element-plus';
import imgLazy from './hook/lazyload'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import dialogService from '@/hook/dialogService.js';
import 'vue3-carousel-3d/dist/index.css';


// ******************************
import 'element-plus/dist/index.css'
// *************** Frontend Layout Components ***************
import SideMenu from '@/views/frontend/layouts/side-menu.vue'
import ChatSidebar from '@/views/frontend/layouts/chat-sidebar.vue'


// *************** Frontend Page Components ***************
import ChatContent from '@/views/frontend/pages/chat/chat-content.vue'
import ChatRightSidebar from '@/views/frontend/pages/chat/chat-right-sidebar.vue'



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

// *************** Frontend Page Components ***************

app.component('chat-content', ChatContent)
app.component('chat-right-sidebar', ChatRightSidebar)



app.use(BootstrapVue3)
app.use(BToastPlugin)
// app.use(Antd)
app.use(VueEasyLightbox);
app.use(ElementUI)

// 全局action弹窗方法
app.provide("actionDialog", dialogService)

// **********

app.use(router).use(store).mount('#app');


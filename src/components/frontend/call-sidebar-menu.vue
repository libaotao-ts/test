<template>
  <ul class="user-list">
    <li class="user-list-item" v-for="item in CallSidebar" :key="item.id">
      <a href="javascript:;" :class="item.class" @click="handleUserLinkClick">
        <div class="avatar">
          <img
            :src="require(`@/assets/img/avatar/${item.avatar}`)"
            class="rounded-circle"
            alt="image"
          />
        </div>
        <div class="users-list-body">
          <div>
            <h5>{{ item.name }}</h5>
            <p :class="item.status">
              <i class="bx bx-phone-incoming"></i>{{ item.statusText }}
            </p>
          </div>
          <div class="last-chat-time">
            <small class="text-muted">{{ item.lastChatTime }}</small>
            <div class="chat-pin">
              <i class="bx bx-phone"></i>
            </div>
          </div>
        </div>
      </a>
    </li>
  </ul>
</template>

<script>
import CallSidebar from "@/assets/json/frontend/call-sidebar.json";
export default {
  data() {
    return {
      CallSidebar: CallSidebar,
    };
  },
  methods: {
    handleUserLinkClick() {
      if (window.innerWidth <= 767) {
        const leftSidebar = document.getElementsByClassName("left-sidebar")[0];
        if (leftSidebar) {
          leftSidebar.classList.add("hide-left-sidebar");
        }

        const sidebarMenu = document.getElementsByClassName("sidebar-menu")[0];
        if (sidebarMenu) {
          sidebarMenu.classList.add("d-none");
        }
      }
    },
  },
};
</script>

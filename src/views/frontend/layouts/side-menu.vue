<template>
  <!-- Left Sidebar Menu -->
  <div class="sidebar-menu">
    <div class="logo-col">
      <router-link to="home"><img src="@/assets/img/logo.png" alt="Logo" /></router-link>
    </div>
    <div class="menus-col">
      <div class="chat-menus">
        <ul>
          <li>
            <router-link v-bind:class="{
              active:
                currentPath == 'home'
            }" to="home" class="chat-unread" data-bs-toggle="tooltip" data-bs-placement="right" title=""
              data-bs-original-title="Chat" ref="tooltipTrigger">
              <a-tooltip title="Chat" placement="right">
                <!-- <i class="bx bx-message-square-dots"></i> -->
                <img src="@/assets/pic/menu_home.png" alt="">
              </a-tooltip>
            </router-link>
          </li>
          <li>
            <router-link v-bind:class="{
              active:
                currentPath == 'index' ||
                currentPath == 'chat' ||
                currentPath == 'archive-chat' ||
                currentPath == 'pinned-chat',
            }" to="/chat" class="chat-unread" data-bs-toggle="tooltip" data-bs-placement="right" title=""
              data-bs-original-title="Chat" ref="tooltipTrigger">
              <a-tooltip title="Chat" placement="right">
                <i class="bx bx-message-square-dots"></i>
              </a-tooltip>
            </router-link>
          </li>
          <!-- setting -->
          <li>
            <router-link to="settings" class="chat-unread" data-bs-toggle="tooltip" data-bs-placement="right" title=""
              data-bs-original-title="Settings">
              <a-tooltip title="Settings" placement="right">
                <i class="bx bx-cog"></i>
              </a-tooltip>
            </router-link>
          </li>
        </ul>
      </div>
      <!-- <div class="bottom-menus">
        <ul>
          <li class="mb-3">
            <a
              href="javascript:;"
              @click="toggleDarkMode"
              :class="{ 'dark-mode-toggle': true, active: isDarkMode }"
            >
              <i class="bx" :class="[isDarkMode ? 'bx-sun' : 'bx-moon']"></i>
            </a>
          </li>
          <li>
            <div class="avatar avatar-online">
              <a href="javascript:;" class="chat-profile-icon" data-bs-toggle="dropdown">
                <img src="@/assets/img/avatar/avatar-2.jpg" alt="" />
              </a>
              <div class="dropdown-menu dropdown-menu-end">
                <router-link to="settings" class="dropdown-item"
                  ><span><i class="bx bx-cog"></i></span>Settings</router-link
                >
                <router-link to="/" class="dropdown-item"
                  ><span><i class="bx bx-log-out"></i></span>Logout
                </router-link>
              </div>
            </div>
          </li>
        </ul>
      </div> -->
    </div>
  </div>
  <!-- /Left Sidebar Menu -->
</template>

<script>
import { ref, onMounted, watch } from "vue";
import { Tooltip, Button } from "ant-design-vue";

export default {
  components: {
    "a-tooltip": Tooltip,
    "a-button": Button,
  },
  computed: {
    currentPath() {
      console.log(this.$route.name);
      return this.$route.name;
    },
  },
  setup() {
    const isDarkMode = ref(false);

    const toggleDarkMode = () => {
      if (isDarkMode.value) {
        document.body.classList.remove("darkmode");
        localStorage.setItem("darkMode", null);
      } else {
        document.body.classList.add("darkmode");
        localStorage.setItem("darkMode", "enabled");
      }
      isDarkMode.value = !isDarkMode.value;
    };

    const initializeDarkMode = () => {
      const darkMode = localStorage.getItem("darkMode");
      isDarkMode.value = darkMode === "enabled";
    };

    onMounted(() => {
      initializeDarkMode();
    });

    watch(isDarkMode, (newVal) => {
      if (newVal) {
        document.body.classList.add("darkmode");
      } else {
        document.body.classList.remove("darkmode");
      }
    });

    return {
      isDarkMode,
      toggleDarkMode,
    };
  },
};
</script>


<style lang="scss">
.sidebar-menu {
  .menus-col {
    .chat-menus {
      li {
        img {
          width: 28px;
          height: 28px;
        }
      }
    }
  }
}
</style>
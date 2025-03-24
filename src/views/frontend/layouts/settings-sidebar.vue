<template>
  <!-- sidebar group -->
  <div class="sidebar-group left-sidebar chat_sidebar">
    <!-- Chats sidebar -->
    <div id="chats" class="left-sidebar-wrap sidebar active slimscroll">
      <div class="slimscroll">
        <perfect-scrollbar
          class="scroll-area-side"
          :settings="settings"
          @ps-scroll-y="scrollHanle"
        >
          <!-- Left Chat Title -->
          <div
            class="left-chat-title d-flex justify-content-between align-items-center position-relative"
          >
            <div class="setting-title-head">
              <h4>
                <a href="javascript:;"
                  ><img src="@/assets/img/icon/arrow-left.svg" alt="Icon"
                /></a>
                Setting
              </h4>
            </div>
            <a href="javascript:;" class="user-chat-search-btn" @click="showChat"
              ><i class="bx bx-search set-search"></i>
            </a>

            <!-- Chat Search -->
            <div class="user-chat-search" :class="{ 'visible-chat': chatVisible }">
              <form action="javascript:;">
                <span class="form-control-feedback"><i class="bx bx-search"></i></span>
                <input
                  type="text"
                  name="chat-search"
                  placeholder="Search"
                  class="form-control"
                />
                <div class="user-close-btn-chat" @click="hideChat">
                  <span class="material-icons">close</span>
                </div>
              </form>
            </div>
            <!-- /Chat Search -->
          </div>
          <!-- /Left Chat Title -->

          <div class="setting-profile-card">
            <div class="settings-option">
              <a href="javascript:;" class="user-list-item">Edit Settings</a>
            </div>
            <div class="account-setting">
              <h5>Account Setting</h5>
              <a
                href="javascript:;"
                data-bs-toggle="modal"
                data-bs-target="#edit-setting-condition"
              >
                <i class="bx bx-pencil set-search"></i
              ></a>
            </div>
            <div class="profile-card">
              <div class="profile-cover text-center">
                <label class="profile-cover-avatar">
                  <img
                    class="avatar-img"
                    src="@/assets/img/avatar/avatar-2.jpg"
                    alt="Profile Image"
                  />
                  <input type="file" id="avatar_upload_one" />
                  <span class="avatar-edit">
                    <i class="bx bx-camera"></i>
                  </span>
                </label>
              </div>
              <div class="profile-info">
                <div class="profile-listout">
                  <p class="info-title mb-0">Your Name</p>
                  <span class="info-text"
                    ><img src="@/assets/img/icon/smile-01.svg" class="ms-1" alt="Image" />
                    Alex Smith
                    <img src="@/assets/img/icon/smile-01.svg" class="me-1" alt="Image"
                  /></span>
                </div>
                <div class="profile-listout">
                  <p class="info-title mb-0">About</p>
                  <span class="info-text">Can’t Talk, WhatsApp only</span>
                </div>
                <div class="profile-listout">
                  <p class="info-title mb-0">Date of Birth</p>
                  <span class="info-text">10 July 1996</span>
                </div>
                <div class="profile-listout">
                  <p class="info-title mb-0">Gender</p>
                  <span class="info-text">Male</span>
                </div>
                <div class="profile-listout mb-0">
                  <p class="info-title mb-0">Country</p>
                  <span class="info-text">India</span>
                </div>
              </div>
            </div>
          </div>
          <div class="settings-card">
            <div class="settings-control">
              <ul>
                <li v-for="item in SettingsSidebar" :key="item.id">
                  <a
                    href="javascript:;"
                    :data-bs-toggle="item.dataToggle"
                    :data-bs-target="item.dataTarget"
                  >
                    <div class="setting-card-list">
                      <i :class="item.iconClass"></i>
                      <span>{{ item.linkText }}</span>
                    </div>
                    <i class="bx bx-chevron-right"></i>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </perfect-scrollbar>
      </div>
    </div>
    <!-- / Chats sidebar -->
  </div>
  <!-- /Sidebar group -->
</template>

<script>
import { PerfectScrollbar } from "vue3-perfect-scrollbar";
import "vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css";
import SettingsSidebar from "@/assets/json/frontend/settings-sidebar.json";
export default {
  components: {
    PerfectScrollbar,
  },
  data() {
    return {
      SettingsSidebar: SettingsSidebar,
      settings: {
        suppressScrollX: true,
      },
      chatVisible: false,
    };
  },
  methods: {
    scrollHanle(evt) {},
    showChat() {
      this.chatVisible = true;
    },
    hideChat() {
      this.chatVisible = false;
    },
  },
  mounted() {
    // Get all elements with the class 'user-list-item'
    var userItems = document.getElementsByClassName("user-list-item");

    for (var i = 0; i < userItems.length; i++) {
      var userItem = userItems[i];
      var body = document.body;
      if (!hasClass(body, "status-page") && !hasClass(body, "voice-call-page")) {
        userItem.addEventListener("click", function () {
          if (window.innerWidth < 992) {
            var leftSidebar = getElementByClass("left-sidebar");
            var chat = getElementByClass("chat");
            addClass(leftSidebar, "hide-left-sidebar");
            addClass(chat, "show-chatbar");
          }
        });
      }
    }

    var chatHeaderIcons = document.querySelectorAll(
      ".chat-header .left_side i, .page-header .left_side i"
    );
    for (var j = 0; j < chatHeaderIcons.length; j++) {
      chatHeaderIcons[j].addEventListener("click", function () {
        var leftSidebar = getElementByClass("left-sidebar");
        var chat = getElementByClass("chat");
        removeClass(leftSidebar, "hide-left-sidebar");
        removeClass(chat, "show-chatbar");
      });
    }

    function hasClass(element, className) {
      return (" " + element.className + " ").indexOf(" " + className + " ") > -1;
    }

    function getElementByClass(className) {
      var elements = document.getElementsByClassName(className);
      for (var i = 0; i < elements.length; i++) {
        if (hasClass(elements[i], className)) {
          return elements[i];
        }
      }
      return null;
    }

    function addClass(element, className) {
      if (element && !hasClass(element, className)) {
        element.className += " " + className;
      }
    }

    function removeClass(element, className) {
      if (element) {
        element.className = element.className.replace(
          new RegExp("(?:^|\\s)" + className + "(?!\\S)"),
          ""
        );
      }
    }
  },
};
</script>

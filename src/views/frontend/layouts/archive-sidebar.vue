<template>
  <!-- sidebar group -->
  <div class="sidebar-group left-sidebar chat_sidebar">
    <!-- Chats sidebar -->
    <div id="chats" class="left-sidebar-wrap sidebar active slimscroll">
      <div class="slimscroll">
        <perfect-scrollbar
          class="scroll-area"
          :settings="settings"
          @ps-scroll-y="scrollHanle"
        >
          <!-- Left Chat Title -->
          <div
            class="left-chat-title all-chats d-flex justify-content-between align-items-center"
          >
            <div class="select-group-chat">
              <div class="dropdown">
                <a href="javascript:;" class="dropdown-toggle" data-bs-toggle="dropdown">
                  Archive Chat<i class="fas fa-chevron-down"></i>
                </a>
                <ul class="dropdown-menu">
                  <li>
                    <router-link class="dropdown-item" to="chat">All Chat</router-link>
                  </li>
                  <li>
                    <router-link class="dropdown-item" to="archive-chat"
                      >Archive Chat</router-link
                    >
                  </li>
                  <li>
                    <router-link class="dropdown-item" to="pinned-chat"
                      >Pinned Chat</router-link
                    >
                  </li>
                </ul>
              </div>
            </div>
            <div class="add-section">
              <ul>
                <li>
                  <a href="javascript:;" class="user-chat-search-btn" @click="showChat"
                    ><i class="bx bx-search"></i
                  ></a>
                </li>
                <li>
                  <div class="chat-action-btns">
                    <div class="chat-action-col">
                      <a
                        class="#"
                        href="javascript:;"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                      >
                        <i class="bx bx-dots-vertical-rounded"></i>
                      </a>
                      <div class="dropdown-menu dropdown-menu-end">
                        <a
                          href="javascript:;"
                          class="dropdown-item"
                          data-bs-toggle="modal"
                          data-bs-target="#new-chat"
                          ><span><i class="bx bx-message-rounded-add"></i></span>New Chat
                        </a>
                        <a
                          href="javascript:;"
                          class="dropdown-item"
                          data-bs-toggle="modal"
                          data-bs-target="#new-group"
                          ><span><i class="bx bx-user-circle"></i></span>Create Group</a
                        >
                        <a
                          href="javascript:;"
                          class="dropdown-item"
                          data-bs-toggle="modal"
                          data-bs-target="#invite-other"
                          ><span><i class="bx bx-user-plus"></i></span>Invite Others</a
                        >
                      </div>
                    </div>
                  </div>
                </li>
              </ul>
              <!-- Chat Search -->
              <div class="user-chat-search" :class="{ 'visible-chat': chatVisible }">
                <form>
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
          </div>
          <!-- /Left Chat Title -->

          <div class="sidebar-body chat-body" id="chatsidebar">
            <ul class="user-list">
              <li class="user-list-item" v-for="item in ArchiveSidebar" :key="item.id">
                <a href="javascript:;" @click="handleUserLinkClick">
                  <div :class="item.avatarclass">
                    <img
                      :src="require(`@/assets/img/avatar/${item.avatar}`)"
                      class="rounded-circle"
                      alt="image"
                    />
                  </div>
                  <div class="users-list-body">
                    <div>
                      <h5>{{ item.name }}</h5>
                      <p :class="item.Iconclass">
                        <i :class="item.Icon"></i>{{ item.lastMessage }}
                      </p>
                    </div>
                    <div class="last-chat-time">
                      <small class="text-muted">{{ item.lastMessageTime }}</small>
                      <div class="chat-pin">
                        <i class="bx bx-archive-in me-2"></i>
                        <span :class="item.Class">{{ item.Done }}</span>
                        <div class="chat-hover ms-1">
                          <div class="chat-action-col">
                            <span class="d-flex" data-bs-toggle="dropdown">
                              <i class="bx bx-dots-vertical-rounded"></i>
                            </span>
                            <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                              <span class="dropdown-item"
                                ><span><i class="bx bx-archive-in"></i></span>Unarchive
                                Chat
                              </span>
                              <span
                                class="dropdown-item"
                                data-bs-toggle="modal"
                                data-bs-target="#mute-notification"
                                ><span><i class="bx bx-volume-mute"></i></span>Mute
                                Notification</span
                              >
                              <span class="dropdown-item"
                                ><span><i class="bx bx-pin"></i></span>Pin Chat</span
                              >
                              <span class="dropdown-item"
                                ><span><i class="bx bx-check-square"></i></span>Mark as
                                Unread</span
                              >
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </a>
              </li>
            </ul>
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
import ArchiveSidebar from "@/assets/json/frontend/archive-sidebar.json";

export default {
  components: {
    PerfectScrollbar,
  },
  data() {
    return {
      ArchiveSidebar: ArchiveSidebar,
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
  mounted() {
    const userListItemElements = document.getElementsByClassName("user-list-item");
    const filteredUserListItems = Array.from(userListItemElements).filter((element) => {
      return (
        !element.closest("body.status-page") && !element.closest("body.voice-call-page")
      );
    });

    filteredUserListItems.forEach((element) => {
      element.addEventListener("click", () => {
        if (window.innerWidth < 992) {
          const leftSidebar = document.getElementsByClassName("left-sidebar")[0];
          const chat = document.getElementsByClassName("chat")[0];

          if (leftSidebar && chat) {
            leftSidebar.classList.add("hide-left-sidebar");
            // chat.classList.add("show-chatbar");
          }
        }
      });
    });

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

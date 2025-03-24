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
            <div class="setting-title-head">
              <h4>Contacts</h4>
            </div>
            <div class="add-section">
              <ul>
                <li>
                  <a href="javascript:;" class="user-chat-search-btn" @click="showChat"
                    ><i class="bx bx-search"></i
                  ></a>
                </li>
                <li>
                  <a
                    href="javascript:;"
                    class="contact-added"
                    data-bs-toggle="modal"
                    data-bs-target="#add-contact"
                    ><i class="bx bx-plus"></i
                  ></a>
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
            <!-- Left Chat Title -->
            <div class="d-flex justify-content-between align-items-center ps-0 pe-0">
              <div class="fav-title contact-title">
                <h6>A</h6>
              </div>
            </div>
            <!-- /Left Chat Title -->

            <ul class="user-list space-chat">
              <li class="user-list-item" v-for="item in ContactA" :key="item.id">
                <a href="javascript:;" @click="handleUserLinkClick">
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
                      <p><i class="feather-map-pin me-1"></i>{{ item.location }}</p>
                    </div>
                  </div>
                </a>
              </li>
            </ul>
            <!-- Left Chat Title -->
            <div class="d-flex justify-content-between align-items-center ps-0 pe-0">
              <div class="fav-title contact-title">
                <h6>B</h6>
              </div>
            </div>
            <!-- /Left Chat Title -->

            <ul class="user-list space-chat">
              <li class="user-list-item" v-for="item in ContactB" :key="item.id">
                <a href="javascript:;" @click="handleUserLinkClick">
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
                      <p><i class="feather-map-pin me-1"></i>{{ item.location }}</p>
                    </div>
                  </div>
                </a>
              </li>
            </ul>
            <!-- Left Chat Title -->
            <div class="d-flex justify-content-between align-items-center ps-0 pe-0">
              <div class="fav-title contact-title">
                <h6>C</h6>
              </div>
            </div>
            <!-- /Left Chat Title -->

            <ul class="user-list space-chat">
              <li class="user-list-item">
                <a href="javascript:;" @click="handleUserLinkClick">
                  <div class="avatar">
                    <img
                      src="@/assets/img/avatar/avatar-1.jpg"
                      class="rounded-circle"
                      alt="image"
                    />
                  </div>
                  <div class="users-list-body">
                    <div>
                      <h5>Charles Sellars</h5>
                      <p><i class="feather-map-pin me-1"></i>Frederick, MD</p>
                    </div>
                  </div>
                </a>
              </li>
            </ul>
            <!-- Left Chat Title -->
            <div class="d-flex justify-content-between align-items-center ps-0 pe-0">
              <div class="fav-title contact-title">
                <h6>D</h6>
              </div>
            </div>
            <!-- /Left Chat Title -->

            <ul class="user-list space-chat">
              <li class="user-list-item" v-for="item in ContactD" :key="item.id">
                <a href="javascript:;" @click="handleUserLinkClick">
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
                      <p><i class="feather-map-pin me-1"></i>{{ item.location }}</p>
                    </div>
                  </div>
                </a>
              </li>
            </ul>
            <!-- Left Chat Title -->
            <div class="d-flex justify-content-between align-items-center ps-0 pe-0">
              <div class="fav-title contact-title">
                <h6>E</h6>
              </div>
            </div>
            <!-- /Left Chat Title -->

            <ul class="user-list space-chat">
              <li class="user-list-item" v-for="item in ContactE" :key="item.id">
                <a href="javascript:;" @click="handleUserLinkClick">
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
                      <p><i class="feather-map-pin me-1"></i>{{ item.location }}</p>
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
import ContactA from "@/assets/json/frontend/contact-a.json";
import ContactB from "@/assets/json/frontend/contact-b.json";
import ContactD from "@/assets/json/frontend/contact-d.json";
import ContactE from "@/assets/json/frontend/contact-e.json";
export default {
  components: {
    PerfectScrollbar,
  },
  data() {
    return {
      ContactA: ContactA,
      ContactB: ContactB,
      ContactD: ContactD,
      ContactE: ContactE,
      settings: {
        suppressScrollX: true,
      },
      chatVisible: false,
    };
  },
  methods: {
    scrollHanle(evt) {},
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
    showChat() {
      this.chatVisible = true;
    },
    hideChat() {
      this.chatVisible = false;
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

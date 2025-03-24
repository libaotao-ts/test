<template>
  <!-- sidebar group -->
  <div class="sidebar-group left-sidebar chat_sidebar solo-sidebar flex-shrink-0">
    <!-- Chats sidebar -->
    <div id="chat" class="left-sidebar-wrap sidebar active slimscroll">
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
              <h4>Status</h4>
            </div>
            <div class="add-section">
              <ul>
                <li>
                  <a href="javascript:;" class="user-chat-search-btn"
                    ><i class="bx bx-search"></i
                  ></a>
                </li>
                <li>
                  <a
                    href="javascript:;"
                    class="contact-added"
                    data-bs-toggle="modal"
                    data-bs-target="#upload-file"
                    ><i class="feather-plus"></i
                  ></a>
                </li>
              </ul>
              <!-- Chat Search -->
              <div class="user-chat-search">
                <form>
                  <span class="form-control-feedback"><i class="bx bx-search"></i></span>
                  <input
                    type="text"
                    name="chat-search"
                    placeholder="Search"
                    class="form-control"
                  />
                  <div class="user-close-btn-chat">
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
              <div class="fav-title pin-chat">
                <h6>My Status</h6>
              </div>
            </div>
            <!-- /Left Chat Title -->

            <ul class="user-list space-chat">
              <li class="user-list-item status-list-item">
                <router-link
                  to="status"
                  class="status-show"
                  v-bind:class="{ 'status-active': currentPath == 'status' }"
                >
                  <div class="avatar avatar-online">
                    <img
                      src="@/assets/img/avatar/avatar-2.jpg"
                      class="rounded-circle"
                      alt="image"
                    />
                  </div>
                  <div class="users-list-body">
                    <div>
                      <h5>Mark Villiams</h5>
                      <p>Today at 7:15 AM</p>
                    </div>
                  </div>
                </router-link>
                <div class="list-inline-item">
                  <a
                    class="btn btn-outline-light no-bg"
                    href="javascript:;"
                    data-bs-toggle="dropdown"
                  >
                    <i class="bx bx-dots-vertical-rounded"></i>
                  </a>
                  <div class="dropdown-menu dropdown-menu-end contact-menus">
                    <a
                      href="javascript:;"
                      class="dropdown-item"
                      data-bs-toggle="modal"
                      data-bs-target="#forward-message"
                      ><span><i class="bx bx-share"></i></span>Forward</a
                    >
                    <a href="javascript:;" class="dropdown-item"
                      ><span><i class="bx bx-share-alt"></i></span>Share</a
                    >
                    <a
                      href="javascript:;"
                      class="dropdown-item"
                      data-bs-toggle="modal"
                      data-bs-target="#change-status"
                      ><span><i class="bx bx-trash"></i></span>Delete</a
                    >
                  </div>
                </div>
              </li>
            </ul>
            <div class="d-flex justify-content-between align-items-center ps-0 pe-0">
              <div class="fav-title pin-chat">
                <h6>Recent Updates</h6>
              </div>
            </div>
            <ul class="user-list">
              <li class="user-list-item status-list-item">
                <router-link
                  to="status-other"
                  v-bind:class="{ 'status-active': currentPath == 'status-other' }"
                >
                  <div class="avatar">
                    <img
                      src="@/assets/img/avatar/avatar-10.jpg"
                      class="rounded-circle"
                      alt="image"
                    />
                  </div>
                  <div class="users-list-body">
                    <div>
                      <h5>Michael</h5>
                      <p>Today at 9:06 PM</p>
                    </div>
                  </div>
                </router-link>
                <div class="list-inline-item">
                  <a
                    class="btn btn-outline-light no-bg"
                    href="javascript:;"
                    data-bs-toggle="dropdown"
                  >
                    <i class="bx bx-dots-vertical-rounded"></i>
                  </a>
                  <div class="dropdown-menu dropdown-menu-end contact-menus">
                    <a href="javascript:;" class="dropdown-item"
                      ><span><i class="bx bx-volume-mute"></i></span>Mute</a
                    >
                  </div>
                </div>
              </li>
              <li class="user-list-item status-list-item">
                <router-link to="status-other">
                  <div class="avatar">
                    <img
                      src="@/assets/img/avatar/avatar-1.jpg"
                      class="rounded-circle"
                      alt="image"
                    />
                  </div>
                  <div class="users-list-body">
                    <div>
                      <h5>Elizabeth Sosa</h5>
                      <p>Today at 8:45 PM</p>
                    </div>
                  </div>
                </router-link>
                <div class="list-inline-item">
                  <a
                    class="btn btn-outline-light no-bg"
                    href="javascript:;"
                    data-bs-toggle="dropdown"
                  >
                    <i class="bx bx-dots-vertical-rounded"></i>
                  </a>
                  <div class="dropdown-menu dropdown-menu-end contact-menus">
                    <a href="javascript:;" class="dropdown-item"
                      ><span><i class="bx bx-volume-mute"></i></span>Mute</a
                    >
                  </div>
                </div>
              </li>
              <li class="user-list-item status-list-item">
                <router-link to="status-other">
                  <div class="avatar">
                    <img
                      src="@/assets/img/avatar/avatar-4.jpg"
                      class="rounded-circle"
                      alt="image"
                    />
                  </div>
                  <div class="users-list-body">
                    <div>
                      <h5>Michael Howard</h5>
                      <p>Today at 8:13 PM</p>
                    </div>
                  </div>
                </router-link>
                <div class="list-inline-item">
                  <a
                    class="btn btn-outline-light no-bg"
                    href="javascript:;"
                    data-bs-toggle="dropdown"
                  >
                    <i class="bx bx-dots-vertical-rounded"></i>
                  </a>
                  <div class="dropdown-menu dropdown-menu-end contact-menus">
                    <a href="javascript:;" class="dropdown-item"
                      ><span><i class="bx bx-volume-mute"></i></span>Mute</a
                    >
                  </div>
                </div>
              </li>
              <li class="user-list-item status-list-item">
                <router-link to="status-other">
                  <div class="avatar">
                    <img
                      src="@/assets/img/avatar/avatar-3.jpg"
                      class="rounded-circle"
                      alt="image"
                    />
                  </div>
                  <div class="users-list-body">
                    <div>
                      <h5>Horace Keene</h5>
                      <p>Today at 7:50 PM</p>
                    </div>
                  </div>
                </router-link>
                <div class="list-inline-item">
                  <a
                    class="btn btn-outline-light no-bg"
                    href="javascript:;"
                    data-bs-toggle="dropdown"
                  >
                    <i class="bx bx-dots-vertical-rounded"></i>
                  </a>
                  <div class="dropdown-menu dropdown-menu-end contact-menus">
                    <a href="javascript:;" class="dropdown-item"
                      ><span><i class="bx bx-volume-mute"></i></span>Mute</a
                    >
                  </div>
                </div>
              </li>
              <li class="user-list-item status-list-item">
                <router-link to="status-other">
                  <div class="avatar">
                    <img
                      src="@/assets/img/avatar/avatar-7.jpg"
                      class="rounded-circle"
                      alt="image"
                    />
                  </div>
                  <div class="users-list-body">
                    <div>
                      <h5>Hollis Tran</h5>
                      <p>Yesterday at 11:37 PM</p>
                    </div>
                  </div>
                </router-link>
                <div class="list-inline-item">
                  <a
                    class="btn btn-outline-light no-bg"
                    href="javascript:;"
                    data-bs-toggle="dropdown"
                  >
                    <i class="bx bx-dots-vertical-rounded"></i>
                  </a>
                  <div class="dropdown-menu dropdown-menu-end contact-menus">
                    <a href="javascript:;" class="dropdown-item"
                      ><span><i class="bx bx-volume-mute"></i></span>Mute</a
                    >
                  </div>
                </div>
              </li>
            </ul>
            <div class="d-flex justify-content-between align-items-center ps-0 pe-0">
              <div class="fav-title pin-chat">
                <h6>Viewed Updates</h6>
              </div>
            </div>
            <ul class="user-list">
              <li
                class="user-list-item status-list-item"
                v-for="item in StatusViewed"
                :key="item.id"
              >
                <router-link to="status-other">
                  <div :class="item.Class">
                    <img
                      :src="require(`@/assets/img/avatar/${item.Avatar}`)"
                      class="rounded-circle"
                      alt="image"
                    />
                  </div>
                  <div class="users-list-body">
                    <div>
                      <h5>{{ item.Name }}</h5>
                      <p>{{ item.Content }}</p>
                    </div>
                  </div>
                </router-link>
                <div class="list-inline-item">
                  <a
                    class="btn btn-outline-light no-bg"
                    href="javascript:;"
                    data-bs-toggle="dropdown"
                  >
                    <i class="bx bx-dots-vertical-rounded"></i>
                  </a>
                  <div class="dropdown-menu dropdown-menu-end contact-menus">
                    <a href="javascript:;" class="dropdown-item"
                      ><span><i class="bx bx-volume-mute"></i></span>Mute</a
                    >
                  </div>
                </div>
              </li>
            </ul>
            <div class="d-flex justify-content-between align-items-center ps-0 pe-0">
              <div class="fav-title pin-chat">
                <h6>Muted Updates</h6>
              </div>
            </div>
            <ul class="user-list">
              <li
                class="user-list-item status-list-item"
                v-for="item in StatusMuted"
                :key="item.id"
              >
                <router-link to="status-other">
                  <div :class="item.Class">
                    <img
                      :src="require(`@/assets/img/avatar/${item.Avatar}`)"
                      class="rounded-circle"
                      alt="image"
                    />
                  </div>
                  <div class="users-list-body">
                    <div>
                      <h5>{{ item.Name }}</h5>
                      <p>{{ item.Content }}</p>
                    </div>
                  </div>
                </router-link>
                <div class="list-inline-item">
                  <a
                    class="btn btn-outline-light no-bg"
                    href="javascript:;"
                    data-bs-toggle="dropdown"
                  >
                    <i class="bx bx-dots-vertical-rounded"></i>
                  </a>
                  <div class="dropdown-menu dropdown-menu-end contact-menus">
                    <a href="javascript:;" class="dropdown-item"
                      ><span><i class="bx bx-volume-full"></i></span>Unmute</a
                    >
                  </div>
                </div>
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
import StatusRecent from "@/assets/json/frontend/status-recent.json";
import StatusViewed from "@/assets/json/frontend/status-viewed.json";
import StatusMuted from "@/assets/json/frontend/status-muted.json";

export default {
  components: {
    PerfectScrollbar,
  },
  data() {
    return {
      StatusRecent: StatusRecent,
      StatusViewed: StatusViewed,
      StatusMuted: StatusMuted,
      settings: {
        suppressScrollX: true,
      },
    };
  },
  methods: {
    scrollHanle(evt) {},
  },
  computed: {
    currentPath() {
      return this.$route.name;
    },
  },
  mounted() {
    const chatSearchBtn = document.getElementsByClassName("user-chat-search-btn")[0];
    const chatSearch = document.getElementsByClassName("user-chat-search")[0];
    const closeBtnChat = document.getElementsByClassName("user-close-btn-chat")[0];

    chatSearchBtn.addEventListener("click", function () {
      chatSearch.classList.add("visible-chat");
    });

    closeBtnChat.addEventListener("click", function () {
      chatSearch.classList.remove("visible-chat");
    });

    const userListItemElements = document.getElementsByClassName("user-list-item");
    const filteredUserListItems = Array.from(userListItemElements).filter((element) => {
      return (
        !element.closest("body.status-page") && !element.closest("body.voice-call-page")
      );
    });
    filteredUserListItems.forEach((element) => {
      element.addEventListener("click", () => {
        if (window.innerWidth < 992) {
          document
            .getElementsByClassName("left-sidebar")[0]
            .classList.add("hide-left-sidebar");
          // document.getElementsByClassName("chat")[0].classList.add("show-chatbar");
        }
      });
    });
  },
};
</script>

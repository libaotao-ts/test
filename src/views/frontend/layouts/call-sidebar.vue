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
                  All Calls<i class="fas fa-chevron-down"></i>
                </a>
                <ul class="dropdown-menu">
                  <li><a class="dropdown-item" href="javascript:;">Archive Call</a></li>
                </ul>
              </div>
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
                    data-bs-target="#add-call"
                    ><i class="bx bx-plus"></i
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
                          data-bs-target="#clear-call"
                          ><span><i class="bx bx-trash-alt"></i></span>Clear Call Log</a
                        >
                      </div>
                    </div>
                  </div>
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
                <h6>Recently Contacted</h6>
              </div>
            </div>
            <!-- /Left Chat Title -->

            <call-sidebar-menu></call-sidebar-menu>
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
export default {
  components: {
    PerfectScrollbar,
  },
  data() {
    return {
      settings: {
        suppressScrollX: true,
      },
    };
  },
  methods: {
    scrollHanle(evt) {},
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
          const leftSidebar = document.getElementsByClassName("left-sidebar")[0];
          const chat = document.getElementsByClassName("chat")[0];

          if (leftSidebar && chat) {
            leftSidebar.classList.add("hide-left-sidebar");
            // chat.classList.add("show-chatbar");
          }
        }
      });
    });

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

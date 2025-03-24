<template>
  <!-- Message Info Right sidebar -->

  <div class="right-sidebar-wrap active">
    <div class="slimscroll">
      <perfect-scrollbar
        class="scroll-area"
        :settings="settings"
        @ps-scroll-y="scrollHanle"
      >
        <div
          class="left-chat-title d-flex justify-content-between align-items-center border-bottom-0"
        >
          <div class="fav-title mb-0">
            <h6>
              <a href="javascript:;" class="remove-message-info"
                ><i class="bx bx-arrow-back me-2"></i></a
              >Messages Info
            </h6>
          </div>
          <div class="star-drop">
            <a class="btn btn-outline-light" href="javascript:;" data-bs-toggle="dropdown">
              <i class="bx bx-dots-vertical-rounded"></i>
            </a>
            <div class="dropdown-menu dropdown-menu-end">
              <a href="javascript:;" class="dropdown-item"
                ><span><i class="bx bx-x"></i></span>Close Chat
              </a>
              <a
                href="javascript:;"
                class="dropdown-item"
                data-bs-toggle="modal"
                data-bs-target="#mute-notification"
                ><span><i class="bx bx-volume-mute"></i></span>Mute Notification</a
              >
              <a
                href="javascript:;"
                class="dropdown-item"
                data-bs-toggle="modal"
                data-bs-target="#disappearing-messages"
                ><span><i class="bx bx-time-five"></i></span>Disappearing Message</a
              >
              <a
                href="javascript:;"
                class="dropdown-item"
                data-bs-toggle="modal"
                data-bs-target="#clear-chat"
                ><span><i class="bx bx-brush-alt"></i></span>Clear Message</a
              >
              <a
                href="javascript:;"
                class="dropdown-item"
                data-bs-toggle="modal"
                data-bs-target="#change-chat"
                ><span><i class="bx bx-trash-alt"></i></span>Delete Chat</a
              >
              <a
                href="javascript:;"
                class="dropdown-item"
                data-bs-toggle="modal"
                data-bs-target="#report-user"
                ><span><i class="bx bx-dislike"></i></span>Report</a
              >
              <a
                href="javascript:;"
                class="dropdown-item"
                data-bs-toggle="modal"
                data-bs-target="#block-user"
                ><span><i class="bx bx-block"></i></span>Block</a
              >
            </div>
          </div>
        </div>
        <div class="sidebar-body chat star-chat-group">
          <div class="chat-body">
            <div class="messages">
              <div class="chats">
                <div class="chat-avatar ps-0">
                  <img
                    src="@/assets/img/avatar/avatar-2.jpg"
                    class="rounded-circle dreams_chat"
                    alt="image"
                  />
                </div>
                <div class="chat-content">
                  <div class="chat-profile-name">
                    <h6>Mark Villiams<span>8:16 PM</span></h6>
                    <div class="chat-action-btns ms-3">
                      <div class="chat-action-col">
                        <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                          <i class="bx bx-dots-horizontal-rounded"></i>
                        </a>
                        <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                          <a href="javascript:;" class="dropdown-item"
                            ><span><i class="bx bx-info-circle"></i></span>Message Info
                          </a>
                          <a href="javascript:;" class="dropdown-item"
                            ><span><i class="bx bx-share"></i></span>Reply</a
                          >
                          <a href="javascript:;" class="dropdown-item"
                            ><span><i class="bx bx-smile"></i></span>React</a
                          >
                          <a
                            href="javascript:;"
                            class="dropdown-item"
                            data-bs-toggle="modal"
                            data-bs-target="#forward-message"
                            ><span><i class="bx bx-reply"></i></span>Forward</a
                          >
                          <a href="javascript:;" class="dropdown-item"
                            ><span><i class="bx bx-star"></i></span>Star Message</a
                          >
                          <a href="javascript:;" class="dropdown-item"
                            ><span><i class="bx bx-dislike"></i></span>Report</a
                          >
                          <a
                            href="javascript:;"
                            class="dropdown-item"
                            data-bs-toggle="modal"
                            data-bs-target="#delete-message"
                            ><span><i class="bx bx-trash"></i></span>Delete</a
                          >
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="message-content fancy-msg-box">
                    <div class="download-col">
                      <message-info-img></message-info-img>
                    </div>
                  </div>
                </div>
              </div>
              <div class="message-info-box">
                <h6><span class="material-icons check-active">done_all</span>Read</h6>
                <span>Today at 7:12 AM</span>
              </div>
              <div class="message-info-box">
                <h6><span class="material-icons check">done_all</span>Delivered</h6>
                <span>Today at 7:09 AM</span>
              </div>
              <div class="message-info-box">
                <h6><i class="feather-check sent"></i>Sent</h6>
                <span>Today at 7:09 AM</span>
              </div>
            </div>
          </div>
        </div>
      </perfect-scrollbar>
    </div>
  </div>
  <!-- Message Right sidebar -->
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
    // Get all elements with the class "remove-message-info"
    var removeMessageInfos = document.getElementsByClassName("remove-message-info");

    // Loop through the selected elements and add click event listeners
    for (var i = 0; i < removeMessageInfos.length; i++) {
      removeMessageInfos[i].addEventListener("click", function () {
        var rightSidebarInfo = document.getElementsByClassName("right_sidebar_info")[0];
        rightSidebarInfo.classList.add("hide-right-sidebar");
        rightSidebarInfo.classList.remove("show-right-sidebar");

        if (window.innerWidth > 991 && window.innerWidth < 1201) {
          document.getElementsByClassName("chat")[0].style.marginLeft = "0";
        }

        if (window.innerWidth < 992) {
          document.getElementsByClassName("chat")[0].classList.remove("hide-chatbar");
        }
      });
    }
  },
};
</script>

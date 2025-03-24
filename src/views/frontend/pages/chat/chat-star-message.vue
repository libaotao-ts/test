<template>
  <div class="right-sidebar-wrap">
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
              <a href="javascript:;" class="remove-star-message d-flex"
                ><i class="bx bx-arrow-back me-2"></i></a
              >Starred Messages
            </h6>
          </div>
          <div class="star-drop">
            <a
              class="btn btn-outline-light"
              href="javascript:;"
              data-bs-toggle="dropdown"
            >
              <i class="bx bx-dots-vertical-rounded"></i>
            </a>
            <div class="dropdown-menu dropdown-menu-end">
              <a href="javascript:;" class="dropdown-item"
                ><span><i class="feather-star"></i></span>Unstar All
              </a>
            </div>
          </div>
        </div>
        <div class="sidebar-body chat star-chat-group">
          <div class="chat-body">
            <div class="messages">
              <div class="chats">
                <div class="chat-avatar">
                  <img
                    src="@/assets/img/avatar/avatar-2.jpg"
                    class="rounded-circle dreams_chat"
                    alt="image"
                  />
                </div>
                <div class="chat-content">
                  <div class="chat-profile-name">
                    <h6>
                      Mark Villiams<span>8:16 PM</span>
                      <span class="check-star msg-star d-none"
                        ><i class="bx bxs-star"></i
                      ></span>
                    </h6>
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
                  <div class="message-content mb-2">
                    Hello <a href="javascript:;">@Alex</a> Thank you for the beautiful web
                    design ahead schedule.
                  </div>
                  <div class="message-star">
                    <div class="avatar">
                      <img
                        src="@/assets/img/avatar/avatar-4.jpg"
                        class="rounded-circle"
                        alt="Icon"
                      />
                    </div>
                    <h6>
                      Alex Smith<span class="ms-1"><i class="fa-solid fa-star"></i></span>
                    </h6>
                  </div>
                </div>
              </div>
              <div class="chats">
                <div class="chat-avatar">
                  <img
                    src="@/assets/img/avatar/avatar-2.jpg"
                    class="rounded-circle dreams_chat"
                    alt="image"
                  />
                </div>
                <div class="chat-content">
                  <div class="chat-profile-name">
                    <h6>
                      Mark Villiams<span>8:16 PM</span>
                      <span class="check-star msg-star d-none"
                        ><i class="bx bxs-star"></i
                      ></span>
                    </h6>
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
                  <div class="message-content mb-2 award-link">
                    <a href="javascript:;">https://www.youtube.com/watch?v=GCmL3mS0Psk</a>
                    <img src="@/assets/img/award.jpg" alt="img" />
                  </div>
                  <div class="message-star">
                    <div class="avatar">
                      <img
                        src="@/assets/img/avatar/avatar-4.jpg"
                        class="rounded-circle"
                        alt="Icon"
                      />
                    </div>
                    <h6>
                      Alex Smith<span class="ms-1"><i class="fa-solid fa-star"></i></span>
                    </h6>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </perfect-scrollbar>
    </div>
  </div>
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
    var removeGroupMessages = document.getElementsByClassName("remove-star-message");

    for (var i = 0; i < removeGroupMessages.length; i++) {
      removeGroupMessages[i].addEventListener("click", function () {
        var rightSideGroup = document.getElementsByClassName("right_side_star")[0];
        rightSideGroup.classList.add("hide-right-sidebar");
        rightSideGroup.classList.remove("show-right-sidebar");

        if (window.innerWidth > 991 && window.innerWidth < 1201) {
          var chat = document.getElementsByClassName("chat")[0];
          chat.style.marginLeft = "0";
        }

        if (window.innerWidth < 992) {
          var chat = document.getElementsByClassName("chat")[0];
          chat.classList.remove("hide-chatbar");
        }
      });
    }
  },
};
</script>

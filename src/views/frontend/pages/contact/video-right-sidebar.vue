<template>
  <!-- Right sidebar -->

  <div class="chat video-call-chat p-0">
    <div class="right-sidebar-wrap active">
      <div class="slimscroll">
        <perfect-scrollbar
          class="scroll-area"
          :settings="settings"
          @ps-scroll-y="scrollHanle"
        >
          <div
            class="left-chat-title d-flex justify-content-between align-items-center p-3 with-bg"
          >
            <div class="chat-title">
              <h4>Chat</h4>
              <span>Mark Villliams Typing</span>
            </div>
            <div class="contact-close_call text-end">
              <a
                href="javascript:;"
                class="close_profile close_profile4"
                @click="closeSidebar"
              >
                <span class="material-icons">close</span>
              </a>
            </div>
          </div>
          <div class="chat-body pt-3">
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
                    <h6>Mark Villiams<span>8:16 PM</span></h6>
                    <div class="chat-action-btns ms-1">
                      <div class="chat-action-col">
                        <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                          <i class="bx bx-dots-horizontal-rounded"></i>
                        </a>
                        <contact-select-menu></contact-select-menu>
                      </div>
                    </div>
                  </div>
                  <div class="message-content">Hi Good Morning</div>
                </div>
              </div>
              <div class="chats chats-right">
                <div class="chat-content">
                  <div class="chat-profile-name text-end">
                    <h6>Alex Smith<span>8:16 PM</span></h6>
                    <div class="chat-action-btns ms-1">
                      <div class="chat-action-col">
                        <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                          <i class="bx bx-dots-horizontal-rounded"></i>
                        </a>
                        <contact-select-menu></contact-select-menu>
                      </div>
                    </div>
                  </div>
                  <div class="message-content">Good Morning</div>
                </div>
                <div class="chat-avatar">
                  <img
                    src="@/assets/img/avatar/avatar-10.jpg"
                    class="rounded-circle dreams_chat"
                    alt="image"
                  />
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
                    <h6>Mark Villiams<span>8:16 PM</span></h6>
                    <div class="chat-action-btns ms-1">
                      <div class="chat-action-col">
                        <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                          <i class="bx bx-dots-horizontal-rounded"></i>
                        </a>
                        <contact-select-menu></contact-select-menu>
                      </div>
                    </div>
                  </div>
                  <div class="message-content">How are you?</div>
                </div>
              </div>
              <div class="chats chats-right">
                <div class="chat-content">
                  <div class="chat-profile-name text-end">
                    <h6>Alex Smith<span>8:16 PM</span></h6>
                    <div class="chat-action-btns ms-1">
                      <div class="chat-action-col">
                        <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                          <i class="bx bx-dots-horizontal-rounded"></i>
                        </a>
                        <contact-select-menu></contact-select-menu>
                      </div>
                    </div>
                  </div>
                  <div class="message-content">Yeah Fine</div>
                </div>
                <div class="chat-avatar">
                  <img
                    src="@/assets/img/avatar/avatar-10.jpg"
                    class="rounded-circle dreams_chat"
                    alt="image"
                  />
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
                    <h6>Mark Villiams<span>8:16 PM</span></h6>
                    <div class="chat-action-btns ms-1">
                      <div class="chat-action-col">
                        <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                          <i class="bx bx-dots-horizontal-rounded"></i>
                        </a>
                        <contact-select-menu></contact-select-menu>
                      </div>
                    </div>
                  </div>
                  <div class="message-content">What about our next meeting?</div>
                </div>
              </div>
            </div>
          </div>
        </perfect-scrollbar>
      </div>
    </div>
  </div>
  <!-- Right sidebar -->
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
    closeSidebar() {
      const sidebarElement = document.getElementById("middle1");
      sidebarElement.classList.remove("show-right-sidebar");
      sidebarElement.classList.add("hide-right-sidebar");
    },
  },
};
</script>

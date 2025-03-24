<template>
  <!-- Chat -->
  <div class="chat call-log-group" id="middle">
    <div>
      <div class="chat-header">
        <div class="user-details">
          <div class="d-lg-none">
            <ul class="list-inline mt-2 me-2">
              <li class="list-inline-item">
                <a
                  class="text-muted px-0 left_side"
                  @click="handleLeftSidesClick"
                  href="javascript:;"
                  data-chat="open"
                >
                  <i class="fas fa-arrow-left"></i>
                </a>
              </li>
            </ul>
          </div>
          <figure class="avatar ms-1">
            <img
              src="@/assets/img/avatar/avatar-2.jpg"
              class="rounded-circle"
              alt="image"
            />
          </figure>
          <div class="mt-1">
            <h5>Mark Villiams</h5>
            <small class="last-seen"> 22-555-345-11 </small>
          </div>
        </div>
        <div class="chat-options chat-contact-list">
          <ul class="list-inline">
            <li class="list-inline-item">
              <router-link
                to="video-call"
                class="btn btn-outline-light"
                data-bs-toggle="tooltip"
                data-bs-placement="bottom"
                title=""
              >
                <a-tooltip title="Video Call" placement="bottom">
                  <i class="bx bx-video"></i>
                </a-tooltip>
              </router-link>
            </li>
            <li class="list-inline-item">
              <router-link
                to="audio-call"
                class="btn btn-outline-light"
                data-bs-toggle="tooltip"
                data-bs-placement="bottom"
                title=""
              >
                <a-tooltip title="Voice Call" placement="bottom">
                  <i class="bx bx-phone"></i>
                </a-tooltip>
              </router-link>
            </li>
            <li class="list-inline-item">
              <a
                class="btn btn-outline-light no-bg"
                href="javascript:;"
                data-bs-toggle="dropdown"
              >
                <i class="bx bx-dots-vertical-rounded"></i>
              </a>
              <div class="dropdown-menu dropdown-menu-end">
                <a href="javascript:;" class="dropdown-item"
                  ><span><i class="bx bx-copy"></i></span>Copy Number
                </a>
                <a
                  href="javascript:;"
                  class="dropdown-item"
                  data-bs-toggle="modal"
                  data-bs-target="#block-user"
                  ><span><i class="bx bx-block"></i></span>Block</a
                >
                <a href="javascript:;" class="dropdown-item"
                  ><span><i class="bx bx-trash"></i></span>Clear History</a
                >
              </div>
            </li>
          </ul>
        </div>
      </div>
      <perfect-scrollbar
        class="scroll-area-one"
        :settings="settings"
        @ps-scroll-y="scrollHanle"
      >
        <div class="chat-body slimscroll">
          <div class="messages">
            <div class="chat-line">
              <span class="chat-date">Today</span>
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
                  <div class="chat-action-btns ms-3">
                    <div class="chat-action-col">
                      <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                        <i class="bx bx-dots-horizontal-rounded"></i>
                      </a>
                      <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                        <a
                          href="javascript:;"
                          class="dropdown-item"
                          data-bs-toggle="modal"
                          data-bs-target="#clear-call"
                          ><span><i class="bx bx-trash"></i></span>Delete</a
                        >
                      </div>
                    </div>
                  </div>
                </div>
                <div class="message-content">
                  <span class="missed-call-chat"
                    ><i class="bx bx-phone-off me-1"></i>Missed Call</span
                  >
                  10 mins 25 secs
                </div>
              </div>
            </div>
            <div class="chats chats-right">
              <div class="chat-content">
                <div class="chat-profile-name text-end">
                  <h6>Alex Smith<span>8:16 PM</span></h6>
                  <div class="chat-action-btns ms-3">
                    <div class="chat-action-col">
                      <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                        <i class="bx bx-dots-horizontal-rounded"></i>
                      </a>
                      <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                        <a
                          href="javascript:;"
                          class="dropdown-item"
                          data-bs-toggle="modal"
                          data-bs-target="#clear-call"
                          ><span><i class="bx bx-trash"></i></span>Delete</a
                        >
                      </div>
                    </div>
                  </div>
                </div>
                <div class="message-content">
                  <span class="outgoing-call"
                    ><i class="bx bx-phone-outgoing me-1"></i>Outgoing Call</span
                  >
                  10 mins 25 secs
                </div>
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
                  <div class="chat-action-btns ms-3">
                    <div class="chat-action-col">
                      <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                        <i class="bx bx-dots-horizontal-rounded"></i>
                      </a>
                      <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                        <a
                          href="javascript:;"
                          class="dropdown-item"
                          data-bs-toggle="modal"
                          data-bs-target="#clear-call"
                          ><span><i class="bx bx-trash"></i></span>Delete</a
                        >
                      </div>
                    </div>
                  </div>
                </div>
                <div class="message-content">
                  <span class="incoming-call"
                    ><i class="bx bx-phone-incoming me-1"></i>Incoming Call</span
                  >
                  12 mins 30 secs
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
                  <h6>Mark Villiams<span>8:16 PM</span></h6>
                  <div class="chat-action-btns ms-3">
                    <div class="chat-action-col">
                      <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                        <i class="bx bx-dots-horizontal-rounded"></i>
                      </a>
                      <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                        <a
                          href="javascript:;"
                          class="dropdown-item"
                          data-bs-toggle="modal"
                          data-bs-target="#clear-call"
                          ><span><i class="bx bx-trash"></i></span>Delete</a
                        >
                      </div>
                    </div>
                  </div>
                </div>
                <div class="message-content">
                  <span class="missed-call-chat"
                    ><i class="bx bx-phone-off me-1"></i>Missed Call</span
                  >
                  10 mins 25 secs
                </div>
              </div>
            </div>
            <div class="chats chats-right">
              <div class="chat-content">
                <div class="chat-profile-name text-end">
                  <h6>Alex Smith<span>8:16 PM</span></h6>
                  <div class="chat-action-btns ms-3">
                    <div class="chat-action-col">
                      <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                        <i class="bx bx-dots-horizontal-rounded"></i>
                      </a>
                      <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                        <a
                          href="javascript:;"
                          class="dropdown-item"
                          data-bs-toggle="modal"
                          data-bs-target="#clear-call"
                          ><span><i class="bx bx-trash"></i></span>Delete</a
                        >
                      </div>
                    </div>
                  </div>
                </div>
                <div class="message-content">
                  <span class="outgoing-call"
                    ><i class="bx bx-phone-outgoing me-1"></i>Outgoing Call</span
                  >
                  10 mins 25 secs
                </div>
              </div>
              <div class="chat-avatar">
                <img
                  src="@/assets/img/avatar/avatar-10.jpg"
                  class="rounded-circle dreams_chat"
                  alt="image"
                />
              </div>
            </div>
            <div class="chat-line">
              <span class="chat-date">Yesterday</span>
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
                  <div class="chat-action-btns ms-3">
                    <div class="chat-action-col">
                      <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                        <i class="bx bx-dots-horizontal-rounded"></i>
                      </a>
                      <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                        <a
                          href="javascript:;"
                          class="dropdown-item"
                          data-bs-toggle="modal"
                          data-bs-target="#clear-call"
                          ><span><i class="bx bx-trash"></i></span>Delete</a
                        >
                      </div>
                    </div>
                  </div>
                </div>
                <div class="message-content">
                  <span class="missed-call-chat"
                    ><i class="bx bx-phone-off me-1"></i>Missed Call</span
                  >
                  10 mins 25 secs
                </div>
              </div>
            </div>

            <div class="chats chats-right">
              <div class="chat-content">
                <div class="chat-profile-name text-end">
                  <h6>Alex Smith<span>8:16 PM</span></h6>
                  <div class="chat-action-btns ms-3">
                    <div class="chat-action-col">
                      <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                        <i class="bx bx-dots-horizontal-rounded"></i>
                      </a>
                      <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                        <a
                          href="javascript:;"
                          class="dropdown-item"
                          data-bs-toggle="modal"
                          data-bs-target="#clear-call"
                          ><span><i class="bx bx-trash"></i></span>Delete</a
                        >
                      </div>
                    </div>
                  </div>
                </div>
                <div class="message-content">
                  <span class="outgoing-call"
                    ><i class="bx bx-phone-outgoing me-1"></i>Outgoing Call</span
                  >
                  10 mins 25 secs
                </div>
              </div>
              <div class="chat-avatar">
                <img
                  src="@/assets/img/avatar/avatar-10.jpg"
                  class="rounded-circle dreams_chat"
                  alt="image"
                />
              </div>
            </div>
          </div>
        </div>
      </perfect-scrollbar>
    </div>
    <div class="chat-footer">
      <form class="chat-type">
        <div class="smile-foot">
          <div class="chat-action-btns">
            <div class="chat-action-col">
              <a class="action-circle" href="javascript:;" data-bs-toggle="dropdown">
                <i class="bx bx-dots-horizontal-rounded"></i>
              </a>
              <div class="dropdown-menu dropdown-menu-end">
                <a href="javascript:;" class="dropdown-item"
                  ><span><i class="bx bx-file"></i></span>Document</a
                >
                <a href="javascript:;" class="dropdown-item"
                  ><span><i class="bx bx-camera"></i></span>Camera</a
                >
                <a href="javascript:;" class="dropdown-item"
                  ><span><i class="bx bx-image"></i></span>Gallery</a
                >
                <a href="javascript:;" class="dropdown-item"
                  ><span><i class="bx bx-volume-full"></i></span>Audio</a
                >
                <a href="javascript:;" class="dropdown-item"
                  ><span><i class="bx bx-map"></i></span>Location</a
                >
                <a href="javascript:;" class="dropdown-item"
                  ><span><i class="bx bx-user-pin"></i></span>Contact</a
                >
              </div>
            </div>
          </div>
        </div>
        <div class="smile-foot emoj-action-foot">
          <a href="javascript:;" class="action-circle" @click="toggleEmojGroupList"
            ><i class="bx bx-smile"></i
          ></a>
          <div
            class="emoj-group-list-foot down-emoji-circle"
            :style="{ display: emojGroupListVisible ? 'block' : 'none' }"
          >
            <ul>
              <li>
                <a href="javascript:;"
                  ><img src="@/assets/img/icon/emoj-icon-01.svg" alt="Icon"
                /></a>
              </li>
              <li>
                <a href="javascript:;"
                  ><img src="@/assets/img/icon/emoj-icon-02.svg" alt="Icon"
                /></a>
              </li>
              <li>
                <a href="javascript:;"
                  ><img src="@/assets/img/icon/emoj-icon-03.svg" alt="Icon"
                /></a>
              </li>
              <li>
                <a href="javascript:;"
                  ><img src="@/assets/img/icon/emoj-icon-04.svg" alt="Icon"
                /></a>
              </li>
              <li>
                <a href="javascript:;"
                  ><img src="@/assets/img/icon/emoj-icon-05.svg" alt="Icon"
                /></a>
              </li>
              <li class="add-emoj">
                <a href="javascript:;"><i class="feather-plus"></i></a>
              </li>
            </ul>
          </div>
        </div>
        <div class="smile-foot">
          <a href="javascript:;" class="action-circle"
            ><i class="bx bx-microphone-off"></i
          ></a>
        </div>
        <input
          type="text"
          class="form-control chat_form"
          placeholder="Type your message here..."
        />
        <div class="form-buttons">
          <button class="btn send-btn" type="submit">
            <i class="bx bx-paper-plane"></i>
          </button>
        </div>
      </form>
    </div>
  </div>
  <!-- /Chat -->
</template>

<script>
import { PerfectScrollbar } from "vue3-perfect-scrollbar";
import "vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css";
import { Tooltip, Button } from "ant-design-vue";

export default {
  components: {
    PerfectScrollbar,
    "a-tooltip": Tooltip,
    "a-button": Button,
  },
  data() {
    return {
      settings: {
        suppressScrollX: true,
      },
      emojGroupListVisible: false,
    };
  },
  methods: {
    scrollHanle(evt) {},
    toggleEmojGroupList() {
      this.emojGroupListVisible = !this.emojGroupListVisible;
    },
    handleLeftSidesClick() {
      if (window.innerWidth <= 767) {
        const sidebarGroup = document.getElementsByClassName("sidebar-group");
        const sidebarMenu = document.getElementsByClassName("sidebar-menu");

        for (let i = 0; i < sidebarGroup.length; i++) {
          sidebarGroup[i].classList.remove("hide-left-sidebar");
        }

        for (let i = 0; i < sidebarMenu.length; i++) {
          sidebarMenu[i].classList.remove("d-none");
        }
      }
    },
  },
};
</script>

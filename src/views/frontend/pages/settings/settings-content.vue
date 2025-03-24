<template>
  <!-- Chat -->
  <div class="chat setting-chat" id="middle">
    <div class="slimscroll">
      <perfect-scrollbar
        class="scroll-area-one"
        :settings="settings"
        @ps-scroll-y="scrollHanle"
      >
        <div class="chat-header">
          <div class="user-details">
            <div class="d-lg-none">
              <ul class="list-inline mt-2 me-2">
                <li class="list-inline-item">
                  <a
                    class="text-muted px-0 left_side"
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
              <h5>UI UX Designer</h5>
              <small class="last-seen">
                35 Members, <span class="active-online">15 Online</span>
              </small>
            </div>
          </div>
          <div class="avatar-group">
            <div class="avatar avatar-xs group_img group_header">
              <img
                class="avatar-img rounded-circle"
                alt="User Image"
                src="@/assets/img/avatar/avatar-6.jpg"
              />
            </div>
            <div class="avatar avatar-xs group_img group_header">
              <img
                class="avatar-img rounded-circle"
                alt="User Image"
                src="@/assets/img/avatar/avatar-4.jpg"
              />
            </div>
            <div class="avatar avatar-xs group_img group_header">
              <img
                class="avatar-img rounded-circle"
                alt="User Image"
                src="@/assets/img/avatar/avatar-1.jpg"
              />
            </div>
            <div class="avatar avatar-xs group_img group_header">
              <img
                class="avatar-img rounded-circle"
                alt="User Image"
                src="@/assets/img/avatar/avatar-2.jpg"
              />
            </div>
            <div class="avatar avatar-xs group_img group_header">
              <span class="avatar-title rounded-circle">+25</span>
            </div>
          </div>
          <div class="chat-options">
            <ul class="list-inline">
              <li class="list-inline-item">
                <a
                  href="javascript:void(0)"
                  class="btn btn-outline-light chat-search-btn"
                  data-bs-toggle="tooltip"
                  data-bs-placement="bottom"
                  title=""
                  @click="showChat"
                >
                  <a-tooltip title="Search" placement="bottom">
                    <i class="bx bx-search"></i>
                  </a-tooltip>
                </a>
              </li>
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
              <li class="list-inline-item dream_profile_menu">
                <a
                  href="javascript:void(0)"
                  class="btn btn-outline-light not-chat-user"
                  data-bs-toggle="tooltip"
                  data-bs-placement="bottom"
                  title=""
                >
                  <a-tooltip title="Contact Info" placement="bottom">
                    <i class="bx bx-info-circle"></i>
                  </a-tooltip>
                </a>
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
              </li>
            </ul>
          </div>
          <!-- Chat Search -->
          <div class="chat-search" :class="{ 'visible-chat': chatVisible }">
            <form action="javascript:;">
              <span class="form-control-feedback"><i class="bx bx-search"></i></span>
              <input
                type="text"
                name="chat-search"
                placeholder="Search Chats"
                class="form-control"
              />
              <div class="close-btn-chat" @click="hideChat">
                <span class="material-icons">close</span>
              </div>
            </form>
          </div>
          <!-- /Chat Search -->
        </div>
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
                  <h6>Mark Villiams<span>8:16 PM</span></h6>
                  <div class="chat-action-btns ms-3">
                    <div class="chat-action-col">
                      <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                        <i class="bx bx-dots-horizontal-rounded"></i>
                      </a>
                      <settings-select-menu></settings-select-menu>
                    </div>
                  </div>
                </div>
                <div class="message-content">
                  Hello <a href="javascript:;">@Alex</a> Thank you for the beautiful web
                  design ahead schedule.
                  <div class="emoj-group">
                    <chat-emoji></chat-emoji>
                  </div>
                </div>
              </div>
            </div>
            <div class="chat-line">
              <span class="chat-date">Today, July 24</span>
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
                      <settings-select-menu></settings-select-menu>
                    </div>
                  </div>
                </div>
                <div class="message-content">
                  <div class="emoj-group rig-emoji-group">
                    <chat-emoji></chat-emoji>
                  </div>
                  <div class="chat-voice-group">
                    <ul>
                      <li>
                        <a href="javascript:;"
                          ><span
                            ><img src="@/assets/img/icon/play-01.svg" alt="image" /></span
                        ></a>
                      </li>
                      <li><img src="@/assets/img/voice.svg" alt="image" /></li>
                      <li>0:05</li>
                    </ul>
                  </div>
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
                      <settings-select-menu></settings-select-menu>
                    </div>
                  </div>
                </div>
                <div class="message-content award-link chat-award-link">
                  <a href="javascript:;">https://www.youtube.com/watch?v=GCmL3mS0Psk</a>
                  <img src="@/assets/img/award.jpg" alt="img" />
                  <div class="emoj-group">
                    <chat-emoji></chat-emoji>
                  </div>
                </div>
              </div>
            </div>
            <div class="chats chats-right">
              <div class="chat-content">
                <div class="chat-profile-name justify-content-end">
                  <h6>Alex Smith<span>8:16 PM</span></h6>
                  <div class="chat-action-btns ms-3">
                    <div class="chat-action-col">
                      <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                        <i class="bx bx-dots-horizontal-rounded"></i>
                      </a>
                      <settings-select-menu></settings-select-menu>
                    </div>
                  </div>
                </div>
                <div class="message-content fancy-msg-box">
                  <div class="emoj-group wrap-emoji-group">
                    <chat-emoji></chat-emoji>
                  </div>
                  <div class="download-col">
                    <chat-image></chat-image>
                  </div>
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
                      <settings-select-menu></settings-select-menu>
                    </div>
                  </div>
                </div>
                <div class="message-content review-files">
                  <p>Please check and review the files</p>
                  <div class="file-download d-flex align-items-center mb-0">
                    <div
                      class="file-type d-flex align-items-center justify-content-center me-2"
                    >
                      <i class="bx bxs-file-doc"></i>
                    </div>
                    <div class="file-details">
                      <span class="file-name">Landing_page_V1.doc</span>
                      <ul>
                        <li>80 Bytes</li>
                        <li><a href="javascript:;">Download</a></li>
                      </ul>
                    </div>
                  </div>
                  <div class="emoj-group">
                    <chat-emoji></chat-emoji>
                  </div>
                </div>
                <div class="like-chat-grp">
                  <ul>
                    <li class="like-chat">
                      <a href="javascript:;"
                        >2<img src="@/assets/img/icon/like.svg" alt="Icon"
                      /></a>
                    </li>
                    <li class="comment-chat">
                      <a href="javascript:;"
                        >2<img src="@/assets/img/icon/heart.svg" alt="Icon"
                      /></a>
                    </li>
                  </ul>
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
                      <settings-select-menu></settings-select-menu>
                    </div>
                  </div>
                </div>
                <div class="message-content">
                  Thank you for your support
                  <div class="emoj-group">
                    <chat-emoji></chat-emoji>
                  </div>
                </div>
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
                <i class="bx bx-dots-vertical-rounded"></i>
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
        <div class="smile-foot emoj-action-foot" @click="toggleEmojGroupList">
          <a href="javascript:;" class="action-circle"><i class="bx bx-smile"></i></a>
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
      chatVisible: false,
    };
  },
  methods: {
    scrollHanle(evt) {},
    toggleEmojGroupList() {
      this.emojGroupListVisible = !this.emojGroupListVisible;
    },
    showChat() {
      this.chatVisible = true;
    },
    hideChat() {
      this.chatVisible = false;
    },
  },
  mounted() {
    var userItems = document.getElementsByClassName("user-list-item");
    var leftSidebar = document.getElementsByClassName("left-sidebar")[0];
    var chat = document.getElementsByClassName("chat")[0];

    for (var i = 0; i < userItems.length; i++) {
      var userItem = userItems[i];
      if (
        !userItem.matches(":scope > body.status-page .user-list-item") &&
        !userItem.matches(":scope > body.voice-call-page .user-list-item")
      ) {
        userItem.addEventListener("click", function () {
          if (window.innerWidth < 992) {
            leftSidebar.classList.add("hide-left-sidebar");
            chat.classList.add("show-chatbar");
          }
        });
      }
    }
  },
};
</script>

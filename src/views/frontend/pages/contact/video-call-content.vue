<template>
  <!-- Chat -->
  <div class="chat video-screen" id="middle">
    <div class="chat-header">
      <div class="user-details">
        <div class="d-lg-none">
          <ul class="list-inline mt-2 me-2">
            <li class="list-inline-item">
              <a class="text-muted px-0 left_side" href="javascript:;" data-chat="open">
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
          <small class="last-seen"> Last Seen at 07:15 PM </small>
        </div>
      </div>
      <div class="chat-options chat-contact-list">
        <ul class="list-inline">
          <li class="list-inline-item">
            <a class="btn btn-outline-light" href="javascript:;" data-bs-toggle="dropdown">
              <i class="bx bx-dots-vertical-rounded"></i>
            </a>
            <div class="dropdown-menu dropdown-menu-end">
              <router-link to="contact" class="dropdown-item"
                ><span><i class="bx bx-user-pin"></i></span>View Contact
              </router-link>
            </div>
          </li>
        </ul>
      </div>
      <!-- Chat Search -->
      <div class="chat-search">
        <form>
          <span class="form-control-feedback"><i class="bx bx-search"></i></span>
          <input
            type="text"
            name="chat-search"
            placeholder="Search Chats"
            class="form-control"
          />
          <div class="close-btn-chat"><span class="material-icons">close</span></div>
        </form>
      </div>
      <!-- /Chat Search -->
    </div>
    <div class="chat-body pt-4 pb-0">
      <div class="video-screen-inner">
        <div class="call-user-avatar">
          <div class="avatar-col">
            <img src="@/assets/img/avatar/avatar-8.jpg" alt="" />
          </div>
        </div>
        <div class="record-time">
          <span>40:12</span>
        </div>
        <div class="added-call-chat">
          <ul class="nav">
            <li>
              <div class="chat-user-time">
                <span class="chats-dot" data-bs-toggle="dropdown">
                  <a href="javascript:;" class="added-call-front"
                    ><i class="bx bx-dots-vertical-rounded"></i
                  ></a>
                </span>
                <div class="dropdown-menu dropdown-menu-end">
                  <router-link class="dropdown-item" to="settings"
                    ><i class="feather-settings me-2"></i> Settings</router-link
                  >
                  <router-link
                    class="dropdown-item d-flex align-items-center"
                    to="phone-login"
                    ><i class="feather-lock me-2"></i> Logout
                  </router-link>
                </div>
              </div>
            </li>
          </ul>
        </div>
        <div class="added-call-chat fullscreen">
          <ul class="nav">
            <li>
              <a href="javascript:;" class="win-maximize added-call-front"
                ><i class="feather-maximize"></i
              ></a>
            </li>
          </ul>
        </div>
        <div class="video-call-action action-calls">
          <ul>
            <li>
              <a
                href="javascript:;"
                id="call-chat"
                class="dream_profile_menu"
                @click="toggleSidebar"
                ><i class="feather-message-square" data-feather="message-square"></i
              ></a>
            </li>
          </ul>
          <ul class="center-action">
            <li>
              <a
                class="mute-bt me-1"
                href="javascript:void(0);"
                @click="toggleMute"
                :title="mute ? 'Unmute Audio' : 'Mute Audio'"
                :class="muteButtonClass"
              >
                <i :class="mute ? 'feather-mic-off' : 'feather-mic'"></i>
              </a>
            </li>
            <li>
              <a
                class="mute-video me-1"
                href="javascript:void(0);"
                @click="toggleMuteVideo"
                :title="muteVideo ? 'Start Camera' : 'Stop Camera'"
                :class="muteButtonClassVideo"
              >
                <i :class="muteVideo ? 'feather-video-off' : 'feather-video'"></i>
              </a>
            </li>
            <li>
              <a href="javascript:;" class="call-end me-1"
                ><i class="feather-phone-off"></i
              ></a>
            </li>
            <li>
              <a href="javascript:;" class="me-1"><i class="far fa-smile"></i></a>
            </li>
            <li>
              <a href="javascript:;" class="me-1"><i class="feather-disc"></i></a>
            </li>
          </ul>
        </div>
        <div class="video-avatar" :class="{ active: muteVideo }">
          <h4>Camera is off</h4>
        </div>
      </div>
    </div>
  </div>
  <!-- /Chat -->

  <div
    class="right-sidebar right_sidebar_profile video-right-sidebar"
    :class="{ 'show-right-sidebar': showSidebar, 'hide-right-sidebar': !showSidebar }"
    id="middle1"
  >
    <video-right-sidebar></video-right-sidebar>
  </div>
</template>

<script>
import { Tooltip, Button } from "ant-design-vue";

export default {
  components: {
    "a-tooltip": Tooltip,
    "a-button": Button,
  },
  data() {
    return {
      showSidebar: false,
      mute: false,
      micView: false,
      vidView: false,
      muteVideo: false,
      micViewVideo: false,
      vidViewVideo: false,
      hideChatBar: false,
    };
  },
  computed: {
    muteButtonClass() {
      return this.mute ? "stop" : "";
    },
    muteButtonClassVideo() {
      return this.muteVideo ? "stop" : "";
    },
  },
  methods: {
    scrollHanle(evt) {},
    toggleSidebar() {
      this.showSidebar = !this.showSidebar;
      if (window.innerWidth > 991 && window.innerWidth < 1201) {
        this.hideChatBar = false;
      }
      if (window.innerWidth < 992) {
        this.hideChatBar = true;
      }
    },
    toggleMute() {
      this.mute = !this.mute;
      this.micView = this.mute;
      this.vidView = this.mute;
    },
    toggleMuteVideo() {
      this.muteVideo = !this.muteVideo;
      this.micViewVideo = this.muteVideo;
      this.vidViewVideo = this.muteVideo;
    },
  },
  mounted() {
    // Add an event listener for click on elements with class "dream_profile_menu"
    var dreamProfileMenuElements = document.getElementsByClassName("dream_profile_menu");
    for (var i = 0; i < dreamProfileMenuElements.length; i++) {
      dreamProfileMenuElements[i].addEventListener("click", function () {
        var rightSideContact = document.getElementsByClassName("right-side-contact")[0];
        var rightSidebarInfo = document.getElementsByClassName("right_sidebar_info")[0];
        var rightSideStar = document.getElementsByClassName("right_side_star")[0];
        var videoRightSidebar = document.getElementsByClassName("video-right-sidebar")[0];

        videoRightSidebar.classList.add("show-right-sidebar");
        videoRightSidebar.classList.remove("hide-right-sidebar");

        if (window.innerWidth > 991 && window.innerWidth < 1201) {
          var chatElements = document.getElementsByClassName("chat");
          for (var j = 0; j < chatElements.length; j++) {
            if (
              !chatElements[j].classList.contains("right-side-contact") &&
              !chatElements[j].classList.contains("right_side_star")
            ) {
              chatElements[j].style.marginLeft = "- chat_bar";
            }
          }
        }
        if (window.innerWidth < 992) {
          var chatElements = document.getElementsByClassName("chat");
          for (var k = 0; k < chatElements.length; k++) {
            if (
              !chatElements[k].classList.contains("right-side-contact") &&
              !chatElements[k].classList.contains("right_side_star")
            ) {
              chatElements[k].classList.add("hide-chatbar");
            }
          }
        }
      });
    }

    // Add an event listener for click on elements with class "close_profile"
    var closeProfileElements = document.getElementsByClassName("close_profile");
    for (var i = 0; i < closeProfileElements.length; i++) {
      closeProfileElements[i].addEventListener("click", function () {
        var rightSideContact = document.getElementsByClassName("right-side-contact")[0];
        var videoRightSidebar = document.getElementsByClassName("video-right-sidebar")[0];

        videoRightSidebar.classList.add("hide-right-sidebar");
        videoRightSidebar.classList.remove("show-right-sidebar");

        if (window.innerWidth > 991 && window.innerWidth < 1201) {
          var chatElements = document.getElementsByClassName("chat");
          for (var j = 0; j < chatElements.length; j++) {
            chatElements[j].style.marginLeft = "0";
          }
        }
        if (window.innerWidth < 992) {
          var chatElements = document.getElementsByClassName("chat");
          for (var j = 0; j < chatElements.length; j++) {
            chatElements[j].classList.remove("hide-chatbar");
          }
        }
      });
    }
  },
};
</script>

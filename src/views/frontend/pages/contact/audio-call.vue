<template>
  <div class="main-wrapper">
    <div class="content main_content">
      <side-menu></side-menu>
      <!-- Chat -->
      <div class="chat video-screen" id="middle">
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
              <h5>Mark Villiams</h5>
              <small class="last-seen"> +91 9988776655 </small>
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
        </div>
        <div class="chat-body pt-4 pb-0">
          <div class="video-screen-inner audio-screen-inner">
            <div class="more-icon">
              <a href="javascript:;" class="mic-off">
                <i class="feather-mic-off"></i>
              </a>
            </div>
            <div class="audio-call-group">
              <div>
                <figure class="avatar">
                  <img
                    src="@/assets/img/avatar/avatar-2.jpg"
                    class="rounded-circle"
                    alt="image"
                  />
                </figure>
                <h6>Mark Villiams</h6>
                <span>00:25</span>
              </div>
            </div>
            <div class="video-call-action action-calls">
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
                  <a href="javascript:;" class="call-end me-1"
                    ><i class="feather-phone-off"></i
                  ></a>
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
              </ul>
            </div>
          </div>
        </div>
      </div>
      <!-- /Chat -->
    </div>
  </div>

  <call-modal></call-modal>
</template>

<script>
export default {
  data() {
    return {
      mute: false,
      micView: false,
      vidView: false,
      muteVideo: false,
      micViewVideo: false,
      vidViewVideo: false,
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
};
</script>

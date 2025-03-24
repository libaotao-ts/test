<template>
  <!-- Main Wrapper -->
  <div class="main-wrapper">
    <!-- content -->
    <div class="content main_content">
      <side-menu></side-menu>

      <contact-sidebar></contact-sidebar>

      <!-- Chat -->
      <div class="chat chat-contact" id="middle">
        <div class="slimscroll">
          <perfect-scrollbar
            class="scroll-area"
            :settings="settings"
            @ps-scroll-y="scrollHanle"
          >
            <div class="chat-header mb-4">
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
                <figure class="avatar">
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
                  <li
                    class="list-inline-item"
                    data-bs-toggle="tooltip"
                    data-bs-placement="bottom"
                    title="Voice Call"
                  >
                    <a
                      href="javascript:void(0)"
                      class="btn btn-outline-light"
                      data-bs-toggle="modal"
                      data-bs-target="#voice_call"
                    >
                      <a-tooltip title="Voice Call" placement="bottom">
                        <i class="bx bx-phone"></i>
                      </a-tooltip>
                    </a>
                  </li>
                  <li
                    class="list-inline-item"
                    data-bs-toggle="tooltip"
                    data-bs-placement="bottom"
                    title="Video Call"
                  >
                    <a
                      href="javascript:void(0)"
                      class="btn btn-outline-light"
                      data-bs-toggle="modal"
                      data-bs-target="#video_call"
                    >
                      <a-tooltip title="video Call" placement="bottom">
                        <i class="bx bx-video"></i>
                      </a-tooltip>
                    </a>
                  </li>
                  <li class="list-inline-item">
                    <router-link
                      to="chat"
                      class="btn btn-outline-light not-chat-user"
                      data-bs-toggle="tooltip"
                      data-bs-placement="bottom"
                      title=""
                    >
                      <a-tooltip title="Chat" placement="bottom">
                        <i class="bx bx-message-square-dots"></i>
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
                    <div class="dropdown-menu dropdown-menu-end contact-menus">
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-share-alt"></i></span>Share</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#edit-contact"
                        ><span><i class="bx bx-pencil"></i></span>Edit</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#change-chat"
                        ><span><i class="bx bx-trash"></i></span>Delete</a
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
            </div>
            <div class="row">
              <div class="col-xl-6">
                <div class="personal-info card">
                  <h5>Personal Informations</h5>
                  <ul>
                    <li>
                      <h6><i class="bx bx-time"></i>Local Time</h6>
                      <span>10:25 PM</span>
                    </li>
                    <li>
                      <h6><i class="bx bx-calendar-alt"></i>Date of Birth</h6>
                      <span>10 April 1997</span>
                    </li>
                    <li>
                      <h6><i class="bx bx-phone"></i>Phone Number</h6>
                      <span>+91 9988776655</span>
                    </li>
                    <li>
                      <h6><i class="bx bx-envelope"></i>Email</h6>
                      <span>info@example.com</span>
                    </li>
                    <li>
                      <h6><i class="bx bx-globe"></i>Website Addres</h6>
                      <span>www.examplewebsite.com</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div class="col-xl-6">
                <div class="personal-info card">
                  <h5>Social Informations</h5>
                  <ul>
                    <li>
                      <h6><i class="bx bxl-facebook"></i>Facebook</h6>
                      <span><a href="javascript:;">@example.facebook</a></span>
                    </li>
                    <li>
                      <h6><i class="bx bxl-twitter"></i>Twitter</h6>
                      <span><a href="javascript:;">@example.twitter</a></span>
                    </li>
                    <li>
                      <h6><i class="bx bxl-instagram-alt"></i>Instagram</h6>
                      <span><a href="javascript:;">@example.instagram</a></span>
                    </li>
                    <li>
                      <h6><i class="bx bxl-linkedin-square"></i>LinkedIn</h6>
                      <span><a href="javascript:;">@example.linkedin</a></span>
                    </li>
                    <li>
                      <h6><i class="bx bxl-youtube"></i>YouTube</h6>
                      <span><a href="javascript:;">@example.youtube</a></span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </perfect-scrollbar>
        </div>
      </div>
      <!-- /Chat -->
    </div>
  </div>

  <contact-modal></contact-modal>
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
    };
  },
  methods: {
    scrollHanle(evt) {},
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

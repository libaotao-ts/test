<template>
  <div class="sidebar-body">
    <div class="mt-0 right_sidebar_logo">
      <div class="text-center right-sidebar-profile">
        <figure class="avatar avatar-xl mb-3">
          <img
            src="@/assets/img/avatar/avatar-2.jpg"
            class="rounded-circle"
            alt="image"
          />
        </figure>
        <h5 class="profile-name">
          UI UX Designer
          <span
            ><a href="javascript:;" data-bs-toggle="modal" data-bs-target="#edit-admin"
              ><i class="bx bx-pencil ms-1"></i></a
          ></span>
        </h5>
        <div class="last-seen-profile">
          <span>Group · 35 participants</span>
        </div>
        <div class="chat-options chat-option-profile">
          <ul class="list-inline">
            <li class="list-inline-item">
              <router-link
                to="audio-call"
                class="btn btn-outline-light"
                data-bs-toggle="tooltip"
                data-bs-placement="bottom"
                title="Voice Call"
              >
                <i class="bx bx-phone"></i>
              </router-link>
            </li>
            <li class="list-inline-item">
              <router-link
                to="video-call"
                class="btn btn-outline-light profile-open"
                data-bs-toggle="tooltip"
                data-bs-placement="bottom"
                title="Video Call"
              >
                <i class="bx bx-video"></i>
              </router-link>
            </li>
            <li class="list-inline-item">
              <router-link
                to="chat"
                class="btn btn-outline-light"
                data-bs-toggle="tooltip"
                data-bs-placement="bottom"
                title="Chat"
              >
                <i class="bx bx-message-square-dots"></i>
              </router-link>
            </li>
          </ul>
        </div>
      </div>
      <div class="group-description">
        <div class="description-sub">
          <h5>
            Group Description<span
              ><a href="javascript:;"><i class="bx bx-pencil"></i></a
            ></span>
          </h5>
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit,</p>
          <p class="description-date">
            Group created by James Albert, on 18 Feb 2022 at 1:32 pm
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

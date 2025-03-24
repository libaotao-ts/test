<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>
    <div class="page-wrapper profile-set-wrapper">
      <div class="content container-fluid profile-set-content">
        <div class="page-header">
          <div class="page-title">
            <h4>Notification</h4>
          </div>
        </div>

        <div class="row">
          <div class="col-lg-12">
            <div class="notification-group user-list mb-4">
              <div
                class="user-list-item"
                v-for="record in Notifications"
                :key="record.id"
              >
                <div>
                  <div class="avatar avatar-online">
                    <router-link to="/admin-template/profile-settings"
                      ><img
                        :src="require(`@/assets/admin_img/profiles/${record.Image}`)"
                        class="rounded-circle"
                        alt="image"
                    /></router-link>
                  </div>
                </div>
                <div class="users-list-body">
                  <div class="name-list-user">
                    <h5>
                      {{ record.Name }}
                      <span> {{ record.Topic }}</span>
                    </h5>
                    <p class="mb-2"><i class="bx bx-time me-1"></i>{{ record.Time }}</p>
                    <div class="follow-btn">
                      <a href="javascript:;" :class="record.Class1">{{
                        record.Accept
                      }}</a>
                      <a href="javascript:;" :class="record.Class2">{{
                        record.Cancel
                      }}</a>
                    </div>
                  </div>
                  <div class="chat-user-time">
                    <span class="chats-dot" data-bs-toggle="dropdown">
                      <a href="javascript:;"><i class="fas fa-ellipsis-v"></i></a>
                    </span>
                    <div class="dropdown-menu dropdown-menu-end">
                      <span class="dropdown-item notify-item dream_profile_menu"
                        ><a href="javascript:;"
                          ><i class="bx bx-book-open me-2"></i>Read
                        </a></span
                      >
                      <span class="dropdown-item notify-item"
                        ><a href="javascript:;"
                          ><i class="bx bx-trash me-2"></i>Delete
                        </a></span
                      >
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import Notifications from "@/assets/json/admin/notifications.json";
export default {
  data() {
    return {
      Notifications: Notifications,
    };
  },
};
</script>

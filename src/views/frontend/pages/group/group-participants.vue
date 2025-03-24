<template>
  <div class="participants-list">
    <div class="participants-list-group">
      <h6>
        35 Participants<span class="parti-search"><i class="bx bx-search"></i></span>
      </h6>
      <ul class="user-list mt-2">
        <li class="d-flex" v-for="item in Participants" :key="item.id">
          <div>
            <div :class="item.avatarClass">
              <img
                :src="require(`@/assets/img/avatar/${item.avatar}`)"
                class="rounded-circle"
                alt="image"
              />
            </div>
          </div>
          <div class="users-list-body d-flex justify-content-between">
            <div>
              <h5>{{ item.name }}</h5>
              <p>{{ item.status }}</p>
            </div>
            <div :class="item.DropdownClass">
              <a href="javascript:;" :class="item.adminClass"
                ><span :class="item.adminspan">{{ item.admin }}</span></a
              >

              <span class="d-flex" data-bs-toggle="dropdown">
                <i :class="item.Icon"></i>
              </span>
              <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                <span class="dropdown-item"
                  ><span><i class="bx bx-archive-in"></i></span>Archive Group
                </span>
                <span
                  class="dropdown-item"
                  data-bs-toggle="modal"
                  data-bs-target="#mute-notification"
                  ><span><i class="bx bx-volume-mute"></i></span>Mute Notification</span
                >
                <span class="dropdown-item"
                  ><span><i class="bx bx-log-out"></i></span>Exit Group</span
                >
                <span class="dropdown-item"
                  ><span><i class="bx bx-pin"></i></span>Unpin Group</span
                >
                <span class="dropdown-item"
                  ><span><i class="bx bx-check-square"></i></span>Mark as Unread</span
                >
              </div>
            </div>
          </div>
        </li>
      </ul>
      <div class="text-left group-view-all">
        <a href="javascript:;" class="load-more-btn">View All (30 more)</a>
      </div>
    </div>
  </div>
  <div class="chat-message-grp group-exits">
    <ul>
      <li>
        <a href="javascript:;" data-bs-toggle="modal" data-bs-target="#exit-group">
          <div class="stared-group">
            <span class="exit-bg-message"> <i class="bx bx-log-out"></i></span>
            <h6>Exit Group</h6>
          </div>
          <div class="count-group">
            <i class="feather-chevron-right"></i>
          </div>
        </a>
      </li>
      <li>
        <a href="javascript:;" data-bs-toggle="modal" data-bs-target="#report-user">
          <div class="stared-group">
            <span class="exit-bg-message"> <i class="bx bx-dislike"></i></span>
            <h6>Report User</h6>
          </div>
          <div class="count-group">
            <i class="feather-chevron-right"></i>
          </div>
        </a>
      </li>
    </ul>
  </div>
</template>

<script>
import Participants from "@/assets/json/frontend/group-right-participants.json";
export default {
  data() {
    return {
      Participants: Participants,
    };
  },
};
</script>

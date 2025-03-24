<template>
  <!-- Group Setting -->

  <div class="right-sidebar-wrap active">
    <div class="slimscroll">
      <div
        class="left-chat-title d-flex justify-content-between align-items-center border-bottom-0"
      >
        <div class="fav-title mb-0">
          <h6>
            <a href="javascript:;" class="remove-group-message"
              ><img src="@/assets/img/icon/arrow-left.svg" class="me-2" alt="Icon" /></a
            >Group Setting
          </h6>
        </div>
        <div class="star-drop">
          <a class="btn btn-outline-light" href="javascript:;" data-bs-toggle="dropdown">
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
        </div>
      </div>
      <div class="sidebar-body group-setting">
        <div class="chat-message-grp">
          <ul>
            <li>
              <a href="javascript:;" data-bs-toggle="modal" data-bs-target="#edit-group">
                <div class="stared-group">
                  <span class="disapper-message">
                    <img src="@/assets/img/icon/edit-group.svg" alt="icon"
                  /></span>
                  <div class="edit-set-details">
                    <h6>Edit Group Settings</h6>
                    <p>All Participants</p>
                  </div>
                </div>
                <div class="count-group">
                  <i class="feather-chevron-right"></i>
                </div>
              </a>
            </li>
            <li>
              <a
                href="javascript:;"
                data-bs-toggle="modal"
                data-bs-target="#send-message"
              >
                <div class="stared-group">
                  <span class="group-send-msg">
                    <img src="@/assets/img/icon/send-message.svg" alt="icon"
                  /></span>
                  <div class="edit-set-details">
                    <h6>Send Messages</h6>
                    <p>All Participants</p>
                  </div>
                </div>
                <div class="count-group">
                  <i class="feather-chevron-right"></i>
                </div>
              </a>
            </li>
            <li>
              <a href="javascript:;" data-bs-toggle="modal" data-bs-target="#edit-admin">
                <div class="stared-group">
                  <span class="mute-message">
                    <img src="@/assets/img/icon/users-group.svg" alt="icon"
                  /></span>
                  <div class="edit-set-details">
                    <h6>Edit Group Admins</h6>
                  </div>
                </div>
                <div class="count-group">
                  <i class="feather-chevron-right"></i>
                </div>
              </a>
            </li>
            <li>
              <a
                href="javascript:;"
                data-bs-toggle="modal"
                data-bs-target="#approve-participant"
              >
                <div class="stared-group">
                  <span class="report-message">
                    <img src="@/assets/img/icon/group-checked.svg" alt="icon"
                  /></span>
                  <div class="edit-set-details">
                    <h6>Approve New Participants</h6>
                    <p>Off</p>
                  </div>
                </div>
                <div class="count-group">
                  <i class="feather-chevron-right"></i>
                </div>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
  <!-- Group Setting -->
</template>

<script>
export default {
  data() {
    return {};
  },
  mounted() {
    var removeGroupMessages = document.getElementsByClassName("remove-group-message");

    for (var i = 0; i < removeGroupMessages.length; i++) {
      removeGroupMessages[i].addEventListener("click", function () {
        var rightSideGroup = document.getElementsByClassName("right_side_group")[0];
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

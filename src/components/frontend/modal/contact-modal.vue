<template>
  <!-- Password Authentication -->
  <div class="modal fade" id="add-contact">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Add Contact</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body contact-group">
          <form action="javascript:;">
            <div class="row">
              <div class="col-sm-6">
                <div class="pass-login">
                  <label class="form-label">First Name <span>*</span></label>
                  <input type="text" class="form-control" />
                </div>
              </div>
              <div class="col-sm-6">
                <div class="pass-login">
                  <label class="form-label">Last Name <span>*</span></label>
                  <input type="text" class="form-control" />
                </div>
              </div>
              <div class="col-sm-12">
                <div class="pass-login">
                  <label class="form-label">Email Address <span>*</span></label>
                  <input type="email" class="form-control" />
                </div>
              </div>
              <div class="col-sm-12">
                <div class="pass-login">
                  <label class="form-label">Phone Number <span>*</span></label>
                  <input
                    class="form-control form-control-lg group_formcontrol"
                    id="phone"
                    name="phone"
                    type="text"
                  />
                </div>
              </div>
              <div class="col-sm-12">
                <div class="form-group">
                  <label class="form-control-label">Date of Birth <span>*</span></label>
                  <div class="cal-icon">
                    <span><img src="@/assets/img/icon/calendar.svg" alt="Icon" /></span>
                    <datepicker
                      v-model="startdate"
                      placeholder="Date"
                      class="form-control datetimepicker"
                      :editable="true"
                      :clearable="false"
                      :input-format="dateFormat"
                    />
                  </div>
                </div>
              </div>
              <div class="col-sm-12">
                <div class="pass-login">
                  <label class="form-label">Website Address <span>*</span></label>
                  <input type="email" class="form-control" />
                </div>
              </div>
            </div>
          </form>
          <!-- Card -->
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-plus me-1"></i>Add Contact
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Password Authentication -->

  <!-- Password Authentication -->
  <div class="modal fade" id="edit-contact">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Edit Contact</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body contact-group">
          <form action="javascript:;">
            <div class="row">
              <div class="col-sm-6">
                <div class="pass-login">
                  <label class="form-label">First Name <span>*</span></label>
                  <input type="text" class="form-control" value="Mark" />
                </div>
              </div>
              <div class="col-sm-6">
                <div class="pass-login">
                  <label class="form-label">Last Name <span>*</span></label>
                  <input type="text" class="form-control" value="Villiams" />
                </div>
              </div>
              <div class="col-sm-12">
                <div class="pass-login">
                  <label class="form-label">Email Address <span>*</span></label>
                  <input type="email" class="form-control" value="admin@example.com" />
                </div>
              </div>
              <div class="col-sm-12">
                <div class="pass-login">
                  <label class="form-label">Phone Number <span>*</span></label>
                  <input
                    class="form-control form-control-lg group_formcontrol"
                    id="phone-one"
                    name="phone"
                    type="text"
                  />
                </div>
              </div>
              <div class="col-sm-12">
                <div class="form-group">
                  <label class="form-control-label">Date of Birth <span>*</span></label>
                  <div class="cal-icon">
                    <span><img src="@/assets/img/icon/calendar.svg" alt="Icon" /></span>
                    <datepicker
                      v-model="startdate"
                      placeholder="Date"
                      class="form-control datetimepicker"
                      :editable="true"
                      :clearable="false"
                      :input-format="dateFormat"
                    />
                  </div>
                </div>
              </div>
              <div class="col-sm-12">
                <div class="pass-login">
                  <label class="form-label">Website Address <span>*</span></label>
                  <input type="email" class="form-control" />
                </div>
              </div>
            </div>
          </form>
          <!-- Card -->
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              Save
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Password Authentication -->

  <!-- New Chat -->
  <div class="modal fade" id="new-chat">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">New Chat</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="user-block-group mb-4">
            <div class="search_chat has-search">
              <span class="fas fa-search form-control-feedback"></span>
              <input
                class="form-control chat_input"
                id="search-contact"
                type="text"
                placeholder="Search"
              />
            </div>
            <h5>Contacts</h5>
            <div class="sidebar">
              <div class="d-flex justify-content-between align-items-center ps-0 pe-0">
                <div class="fav-title contact-title">
                  <h6>A</h6>
                </div>
              </div>
              <ul class="user-list">
                <li class="user-list-item">
                  <a href="javascript:;">
                    <div class="avatar">
                      <img
                        src="@/assets/img/avatar/avatar-4.jpg"
                        class="rounded-circle"
                        alt="image"
                      />
                    </div>
                    <div class="users-list-body">
                      <div>
                        <h5>Alexander Manuel</h5>
                        <p>Active 4Min Ago</p>
                      </div>
                    </div>
                  </a>
                </li>
                <li class="user-list-item">
                  <a href="javascript:;">
                    <div class="avatar">
                      <img
                        src="@/assets/img/avatar/avatar-5.jpg"
                        class="rounded-circle"
                        alt="image"
                      />
                    </div>
                    <div class="users-list-body">
                      <div>
                        <h5>Annette Theriot</h5>
                        <p>Online</p>
                      </div>
                    </div>
                  </a>
                </li>
              </ul>
              <div class="d-flex justify-content-between align-items-center ps-0 pe-0">
                <div class="fav-title contact-title">
                  <h6>B</h6>
                </div>
              </div>
              <ul class="user-list">
                <li class="user-list-item">
                  <a href="javascript:;">
                    <div class="avatar">
                      <img
                        src="@/assets/img/avatar/avatar-4.jpg"
                        class="rounded-circle"
                        alt="image"
                      />
                    </div>
                    <div class="users-list-body">
                      <div>
                        <h5>Bacon Mark</h5>
                        <p>Active 8Min Ago</p>
                      </div>
                    </div>
                  </a>
                </li>
                <li class="user-list-item">
                  <a href="javascript:;" class="mb-0">
                    <div class="avatar">
                      <img
                        src="@/assets/img/avatar/avatar-5.jpg"
                        class="rounded-circle"
                        alt="image"
                      />
                    </div>
                    <div class="users-list-body">
                      <div>
                        <h5>Bennett Gerard</h5>
                        <p>Last Seen Today at 12:35 AM</p>
                      </div>
                    </div>
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <img src="@/assets/img/icon/send.svg" class="me-1" alt="image" />Send
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /New Chat -->

  <!-- New Group -->
  <chat-group-modal></chat-group-modal>
  <!-- /New Group -->

  <!-- New Chat -->
  <div class="modal fade" id="Success-group">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content success-group-wrap-list">
        <div class="modal-header">
          <div class="success-pass mx-auto">
            <img
              src="@/assets/img/avatar/avatar-16.png"
              alt="Success"
              class="img-fluid"
            />
          </div>
        </div>
        <div class="modal-body">
          <div class="success-header">
            <h4>Success</h4>
            <p>Group Created Successfully</p>
          </div>
          <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close"> OK </a>
        </div>
      </div>
    </div>
  </div>
  <!-- /New Chat -->

  <!-- New Group -->
  <div class="modal fade" id="invite-other">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Invite Friends</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="user-profiles-group mb-4">
            <form>
              <div class="pass-login">
                <label class="form-label">Email Address or Phone Number</label>
                <input type="password" class="form-control pass-input" />
              </div>
              <div class="pass-login">
                <label class="form-label">Invitation Message </label>
                <textarea class="form-control"></textarea>
              </div>
            </form>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <img src="@/assets/img/icon/send.svg" class="me-1" alt="image" />Send
              Invitation
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /New Group -->

  <!-- Block -->
  <div class="modal fade" id="block-user">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Block Mark Villiams</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="block-user-blk text-center">
            <img src="@/assets/img/icon/block.svg" alt="icon" />
            <p>
              Blocked contacts will no longer be able to call you or send you messages.
            </p>
          </div>
          <div class="mute-chat-btn justify-content-center">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              Block
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Block -->

  <!-- Deleting a Chat -->
  <div class="modal fade" id="change-chat">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Delete Chat</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="block-user-blk text-center">
            <i class="bx bx-trash change-color"></i>
            <p>
              Clearing or deleting entire chats will only remove messages from this device
              and your devices on the newer versions of DreamsChat.
            </p>
          </div>
          <div class="mute-chat-btn justify-content-center">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              Delete
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Deleting a Chat -->

  <!-- Video Call -->
  <div class="modal fade" id="video_call" role="document">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content voice_content">
        <div class="modal-body voice_body">
          <div class="call-box incoming-box">
            <div class="call-wrapper">
              <div class="call-inner">
                <div class="call-user">
                  <img
                    alt="User Image"
                    src="@/assets/img/avatar/avatar-2.jpg"
                    class="call-avatar"
                  />
                  <h4>Mark Villiams <span>Video Calling</span></h4>
                </div>
                <div class="call-items">
                  <a href="javascript:;" class="btn call-item call-end" data-bs-dismiss="modal">
                    <i class="bx bx-x"></i>
                  </a>
                  <router-link
                    @click="redirectReload"
                    to="video-call"
                    class="btn call-item call-start"
                  >
                    <i class="feather-video"></i>
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Video Call -->

  <!-- Voice Call -->
  <div class="modal fade" id="voice_call" role="document">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content voice_content">
        <div class="modal-body voice_body">
          <div class="call-box incoming-box">
            <div class="call-wrapper">
              <div class="call-inner">
                <div class="call-user">
                  <img
                    alt="User Image"
                    src="@/assets/img/avatar/avatar-2.jpg"
                    class="call-avatar"
                  />
                  <h4>Mark Villiams <span>Voice Calling</span></h4>
                </div>
                <div class="call-items">
                  <a href="javascript:;" class="btn call-item call-end" data-bs-dismiss="modal">
                    <i class="bx bx-x"></i>
                  </a>
                  <router-link
                    @click="redirectReloadOne"
                    to="audio-call"
                    class="btn call-item call-start"
                  >
                    <i class="bx bx-phone-call"></i>
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Voice Call -->

  
</template>

<script>
import { ref } from "vue";
const currentDate = ref(new Date());
export default {
  data() {
    return {
      startdate: currentDate,
      dateFormat: "dd-MM-yyyy",
    };
  },
  methods: {
    redirectReload() {
      this.$router.push({ path: "/video-call" }).then(() => {
        this.$router.go();
      });
    },
    redirectReloadOne() {
      this.$router.push({ path: "/audio-call" }).then(() => {
        this.$router.go();
      });
    },
  },
};
</script>

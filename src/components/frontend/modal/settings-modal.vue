<template>
  <!-- Social Profile -->
  <div class="modal fade" id="social-profile">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Social Profiles</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="social-profile-blk">
            <form action="#">
              <div class="pass-login">
                <input type="text" class="form-control" value="www.facebook.com" />
                <span class="social-medias"><i class="fa-brands fa-facebook-f"></i></span>
              </div>
              <div class="pass-login">
                <input type="text" class="form-control" value="www.google.com   " />
                <span class="social-medias"><i class="fa-brands fa-google"></i></span>
              </div>
              <div class="pass-login">
                <input type="text" class="form-control" value="www.twitter.com " />
                <span class="social-medias"><i class="fa-brands fa-twitter"></i></span>
              </div>
              <div class="pass-login">
                <input type="text" class="form-control" value="www.linkedin.com " />
                <span class="social-medias"><i class="fa-brands fa-linkedin"></i></span>
              </div>
              <div class="pass-login">
                <input type="text" class="form-control" value="www.youtube.com" />
                <span class="social-medias"><i class="fa-brands fa-youtube"></i></span>
              </div>
            </form>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-check me-1"></i>Save Changes
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Social Profile -->

  <!-- Password Authentication -->
  <div class="modal fade" id="password-security">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Password & Security</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body login-security">
          <!-- Card -->
          <div class="settings-switch">
            <h6>Security</h6>
            <ul>
              <li class="d-flex align-items-center">
                <div>
                  <span>Use two-factor authentication</span>
                </div>
                <label class="switch ms-auto">
                  <input type="checkbox" />
                  <span class="slider round"></span>
                </label>
              </li>
            </ul>
          </div>
          <form @submit.prevent="submitForm">
            <h6>Change Password</h6>
            <div class="pass-login">
              <label class="form-label">Current Password </label>
              <div class="pass-group">
                <input
                  v-if="showPassword"
                  type="text"
                  class="form-control pass-input"
                  v-model="password"
                />
                <input
                  v-else
                  type="password"
                  class="form-control pass-input"
                  v-model="password"
                />
                <span
                  class="toggle-password"
                  @click="toggleShow"
                  :class="{
                    'feather-eye': showPassword,
                    'feather-eye-off': !showPassword,
                  }"
                ></span>
              </div>
            </div>
            <div class="pass-login">
              <label class="form-label">New Password </label>
              <div class="pass-group">
                <input
                  v-if="showPassword1"
                  type="text"
                  class="form-control pass-input"
                  v-model="password1"
                />
                <input
                  v-else
                  type="password"
                  class="form-control pass-input"
                  v-model="password1"
                />
                <span
                  class="toggle-password"
                  @click="toggleShow1"
                  :class="{
                    'feather-eye': showPassword1,
                    'feather-eye-off': !showPassword1,
                  }"
                ></span>
              </div>
            </div>
            <div class="pass-login">
              <label class="form-label">Confirm Password </label>
              <div class="pass-group">
                <input
                  v-if="showPassword2"
                  type="text"
                  class="form-control pass-input"
                  v-model="password2"
                />
                <input
                  v-else
                  type="password"
                  class="form-control pass-input"
                  v-model="password2"
                />
                <span
                  class="toggle-password"
                  @click="toggleShow2"
                  :class="{
                    'feather-eye': showPassword2,
                    'feather-eye-off': !showPassword2,
                  }"
                ></span>
              </div>
            </div>
          </form>
          <!-- Card -->
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-check me-1"></i>Save Changes
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Password Authentication -->

  <!-- Privacy -->
  <div class="modal fade" id="privacy">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Privacy</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="privacy-group">
            <div class="privacy-detail-blk">
              <div class="privacy-content">
                <h6>Profile Picture</h6>
                <p>Select who can see my profile picture</p>
              </div>
              <div>
                <vue-select :options="Everyone" id="everyone" placeholder="Everyone" />
              </div>
            </div>
            <div class="privacy-detail-blk">
              <div class="privacy-content">
                <h6>Last Seen</h6>
                <p>Select who can see my last seen</p>
              </div>
              <div>
                <vue-select :options="Contacts" id="contacts" placeholder="My Contacts" />
              </div>
            </div>
            <div class="privacy-detail-blk">
              <div class="privacy-content">
                <h6>Groups</h6>
                <p>Select who can add you in groups</p>
              </div>
              <div>
                <vue-select :options="Everyone" id="every" placeholder="Everyone" />
              </div>
            </div>
            <div class="privacy-detail-blk">
              <div class="privacy-content">
                <h6>Status</h6>
                <p>Select who can see my status updates</p>
              </div>
              <div>
                <vue-select :options="Only" id="only" placeholder="Only Share With" />
              </div>
            </div>
            <div class="privacy-detail-blk">
              <div class="privacy-content">
                <h6>Read receipts</h6>
                <p>If turn off this option you won't be able to see read recipts</p>
              </div>
              <div class="settings-switch d-flex align-items-center">
                <label class="switch ms-auto">
                  <input type="checkbox" />
                  <span class="slider round"></span>
                </label>
              </div>
            </div>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-check me-1"></i>Save Changes
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Privacy -->

  <!-- Chat -->
  <div class="modal fade" id="setting-chat">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Chat</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="privacy-group">
            <div class="privacy-detail-blk">
              <div class="privacy-content chat-content">
                <h6>Background Images</h6>
              </div>
              <div>
                <span>
                  <a
                    href="javascript:;"
                    data-bs-toggle="modal"
                    data-bs-target="#gallery-image"
                  >
                    <i class="feather-chevron-right"></i>
                  </a>
                </span>
              </div>
            </div>
            <div class="privacy-detail-blk">
              <div class="privacy-content chat-content">
                <h6>Clear All Chat</h6>
              </div>
              <div class="settings-switch d-flex align-items-center">
                <label class="switch ms-auto">
                  <input type="checkbox" />
                  <span class="slider round"></span>
                </label>
              </div>
            </div>
            <div class="privacy-detail-blk">
              <div class="privacy-content chat-content">
                <h6>Delete All Chat</h6>
              </div>
              <div class="settings-switch d-flex align-items-center">
                <label class="switch ms-auto">
                  <input type="checkbox" checked />
                  <span class="slider round"></span>
                </label>
              </div>
            </div>
            <div class="privacy-detail-blk">
              <div class="privacy-content chat-content">
                <h6>Chat Backup</h6>
              </div>
              <div class="settings-switch d-flex align-items-center">
                <label class="switch ms-auto">
                  <input type="checkbox" checked />
                  <span class="slider round"></span>
                </label>
              </div>
            </div>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-check me-1"></i>Save Changes
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Chat -->

  <!-- Notifications -->
  <div class="modal fade" id="setting-notification">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Notifications</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="notification-group">
            <div class="privacy-detail-blk">
              <div class="privacy-content notify-content">
                <h6>Message Notifications</h6>
                <p>Show notifications for new messages</p>
              </div>
              <div class="notify-check mb-0">
                <div
                  class="form-check d-flex align-items-center justify-content-start ps-0"
                >
                  <label class="custom-check mt-0 mb-0">
                    <input type="checkbox" name="remeber" />
                    <span class="checkmark"></span>
                  </label>
                </div>
              </div>
            </div>
            <div class="privacy-detail-blk">
              <div class="privacy-content notify-content">
                <h6>Show Previews</h6>
              </div>
              <div class="notify-check mb-0">
                <div
                  class="form-check d-flex align-items-center justify-content-start ps-0"
                >
                  <label class="custom-check mt-0 mb-0">
                    <input type="checkbox" name="remeber" />
                    <span class="checkmark"></span>
                  </label>
                </div>
              </div>
            </div>
            <div class="privacy-detail-blk border-group">
              <div class="privacy-content notify-content">
                <h6>Show Reaction Notifications</h6>
              </div>
              <div class="notify-check mb-0">
                <div
                  class="form-check d-flex align-items-center justify-content-start ps-0"
                >
                  <label class="custom-check mt-0 mb-0">
                    <input type="checkbox" name="remeber" />
                    <span class="checkmark"></span>
                  </label>
                </div>
              </div>
            </div>
            <div class="privacy-detail-blk">
              <div class="privacy-content notify-content">
                <h6>Sounds</h6>
                <p>Play sounds for incoming messages</p>
              </div>
              <div class="notify-check mb-0">
                <div
                  class="form-check d-flex align-items-center justify-content-start ps-0"
                >
                  <label class="custom-check mt-0 mb-0">
                    <input type="checkbox" name="remeber" />
                    <span class="checkmark"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-check me-1"></i>Save Changes
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Notifications -->

  <!-- Blocked Users -->
  <div class="modal fade" id="blocked-user">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Blocked Users</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="user-block-group">
            <div class="search_chat has-search">
              <span class="fas fa-search form-control-feedback"></span>
              <input
                class="form-control chat_input"
                id="search-contacted"
                type="text"
                placeholder="Search"
              />
            </div>
            <h5>Recent chats</h5>
            <div class="recent-block-group">
              <div class="user-block-profile">
                <div class="avatar">
                  <img
                    src="@/assets/img/avatar/avatar-1.jpg"
                    class="rounded-circle"
                    alt="image"
                  />
                </div>
                <div class="block-user-name">
                  <h6>Horace Keene</h6>
                  <span>Sleeping</span>
                </div>
              </div>
              <div class="user-blocked">
                <a href="javascript" class="btn btn-primary">Block</a>
              </div>
            </div>
            <div class="recent-block-group">
              <div class="user-block-profile">
                <div class="avatar">
                  <img
                    src="@/assets/img/avatar/avatar-2.jpg"
                    class="rounded-circle"
                    alt="image"
                  />
                </div>
                <div class="block-user-name">
                  <h6>Bacon Mark</h6>
                  <span>Available</span>
                </div>
              </div>
              <div class="user-blocked">
                <a href="javascript" class="btn btn-primary">Block</a>
              </div>
            </div>
            <div class="recent-block-group">
              <div class="user-block-profile">
                <div class="avatar">
                  <img
                    src="@/assets/img/avatar/avatar-3.jpg"
                    class="rounded-circle"
                    alt="image"
                  />
                </div>
                <div class="block-user-name">
                  <h6>Debra Jones</h6>
                  <span>At Work</span>
                </div>
              </div>
              <div class="user-blocked">
                <a href="javascript" class="btn btn-primary">Block</a>
              </div>
            </div>
            <div class="recent-block-group mb-0">
              <div class="user-block-profile">
                <div class="avatar">
                  <img
                    src="@/assets/img/avatar/avatar-4.jpg"
                    class="rounded-circle"
                    alt="image"
                  />
                </div>
                <div class="block-user-name">
                  <h6>Dina Brown</h6>
                  <span>Can’t Talk, WhatsApp only</span>
                </div>
              </div>
              <div class="user-blocked">
                <a href="javascript" class="btn btn-primary">Block</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Blocked Users -->

  <!-- Mute Users -->
  <div class="modal fade" id="mute-user">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Muted Users</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="user-block-group">
            <div class="search_chat has-search">
              <span class="fas fa-search form-control-feedback"></span>
              <input
                class="form-control chat_input"
                id="search-new-contacted"
                type="text"
                placeholder="Search"
              />
            </div>
            <h5>Recent User</h5>
            <div class="recent-block-group">
              <div class="user-block-profile">
                <div class="avatar">
                  <img
                    src="@/assets/img/avatar/avatar-1.jpg"
                    class="rounded-circle"
                    alt="image"
                  />
                </div>
                <div class="block-user-name">
                  <h6>Horace Keene</h6>
                  <span>Sleeping</span>
                </div>
              </div>
              <div class="user-blocked">
                <a href="javascript" class="btn btn-primary">Mute</a>
              </div>
            </div>
            <div class="recent-block-group">
              <div class="user-block-profile">
                <div class="avatar">
                  <img
                    src="@/assets/img/avatar/avatar-2.jpg"
                    class="rounded-circle"
                    alt="image"
                  />
                </div>
                <div class="block-user-name">
                  <h6>Bacon Mark</h6>
                  <span>Available</span>
                </div>
              </div>
              <div class="user-blocked">
                <a href="javascript" class="btn btn-primary">Mute</a>
              </div>
            </div>
            <div class="recent-block-group">
              <div class="user-block-profile">
                <div class="avatar">
                  <img
                    src="@/assets/img/avatar/avatar-3.jpg"
                    class="rounded-circle"
                    alt="image"
                  />
                </div>
                <div class="block-user-name">
                  <h6>Debra Jones</h6>
                  <span>At Work</span>
                </div>
              </div>
              <div class="user-blocked">
                <a href="javascript" class="btn btn-primary">Mute</a>
              </div>
            </div>
            <div class="recent-block-group mb-0">
              <div class="user-block-profile">
                <div class="avatar">
                  <img
                    src="@/assets/img/avatar/avatar-4.jpg"
                    class="rounded-circle"
                    alt="image"
                  />
                </div>
                <div class="block-user-name">
                  <h6>Dina Brown</h6>
                  <span>Can’t Talk, WhatsApp only</span>
                </div>
              </div>
              <div class="user-blocked">
                <a href="javascript" class="btn btn-primary">Mute</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Mute Users -->

  <!-- Languages -->
  <div class="modal fade" id="setting-languages">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Languages</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="languages-group mb-4">
            <div>
              <vue-select
                :options="Language"
                id="language"
                placeholder="Choose Language"
              />
            </div>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-check me-1"></i>Save Changes
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Languages -->

  <!-- Logout -->
  <div class="modal fade" id="setting-logout">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Log Out</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="logout-group mb-4">
            <p>Are you sure you want to log out?</p>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-check me-1"></i>Save Changes
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Logout -->

  <!-- Device History -->
  <div class="modal fade device-modal" id="setting-device">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-body pt-4">
          <div class="device-group mb-4">
            <div class="manage-device-detail setting-device-details">
              <div class="manage-histry manage-wrapper-histry flkex-grow-1">
                <h6>Device History</h6>
                <p>
                  If you see a device here that you believe wasn’t you, please contact our
                  account fraud department immediately.
                </p>
              </div>
              <a
                href="javascript:;"
                class="btn btn-primary set-manage-pri flex-shrink-0 d-flex align-items-center"
                ><img src="@/assets/img/icon/logout.svg" class="me-1" alt="Icon" />Log out
                all Devices</a
              >
            </div>
            <div class="connectetapps setting-connect">
              <div class="connectetappsimg setting-connect-img">
                <div class="connectet-img">
                  <i class="fa-solid fa-laptop"></i>
                </div>
                <div class="connectet-content">
                  <p>16 Feb 2023 at 06:25PM</p>
                  <h6>Mac OS Safari 15.1</h6>
                </div>
              </div>
              <div class="connectetappscontent">
                <a href="javascript:;" class="btn btn-primary">Current Session</a>
                <span class="device-remove"
                  ><a href="javascript:;"><i class="feather-trash-2"></i></a
                ></span>
              </div>
            </div>
            <div class="connectetapps">
              <div class="connectetappsimg">
                <div class="connectet-img">
                  <i class="fa-solid fa-laptop"></i>
                </div>
                <div class="connectet-content">
                  <p>22 Jan 2023 at 04:32AM</p>
                  <h6>Windows 11 Mozilla Firefox</h6>
                </div>
              </div>
              <div class="connectetappscontent">
                <span class="device-remove"
                  ><a href="javascript:;"><i class="feather-trash-2"></i></a
                ></span>
              </div>
            </div>
            <div class="connectetapps">
              <div class="connectetappsimg">
                <div class="connectet-img">
                  <i class="feather-tablet"></i>
                </div>
                <div class="connectet-content">
                  <p>06 Dec 2023 at 06:30AM</p>
                  <h6>iOS Safari 15.1</h6>
                </div>
              </div>
              <div class="connectetappscontent">
                <span class="device-remove"
                  ><a href="javascript:;"><i class="feather-trash-2"></i></a
                ></span>
              </div>
            </div>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-check me-1"></i>Save Changes
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Device History -->

  <!-- Logout -->
  <div class="modal fade" id="delete-account">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Delete My Account</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="logout-group mb-4">
            <p>Delete your account info and profile photo</p>
            <p>Delete you from all dreamschat groups</p>
            <p>Delete your message history on this phone and your icloud backup</p>
            <div class="form-group">
              <label class="form-label">Phone Number <span>*</span></label>
              <vue-tel-input
                mode="international"
                class="form-control form-control-lg group_formcontrol"
                id="phone"
                name="phone"
                type="text"
                value="(256) 789-6253"
                :defaultCountry="'US'"
              ></vue-tel-input>
            </div>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              Delete My Account
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Logout -->

  <!-- Forward Message To -->
  <div class="modal fade" id="forward-message">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Forward Message To</h5>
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
            <h5>Recent Chats</h5>
            <div class="recent-block-group">
              <div class="user-block-profile">
                <div class="avatar">
                  <img
                    src="@/assets/img/avatar/avatar-1.jpg"
                    class="rounded-circle"
                    alt="image"
                  />
                </div>
                <div class="block-user-name">
                  <h6>Horace Keene</h6>
                  <span>Sleeping</span>
                </div>
              </div>
              <div class="notify-check mb-0">
                <div
                  class="form-check d-flex align-items-center justify-content-start ps-0"
                >
                  <label class="custom-check mt-0 mb-0">
                    <input type="checkbox" name="remeber" />
                    <span class="checkmark"></span>
                  </label>
                </div>
              </div>
            </div>
            <div class="recent-block-group">
              <div class="user-block-profile">
                <div class="avatar">
                  <img
                    src="@/assets/img/avatar/avatar-2.jpg"
                    class="rounded-circle"
                    alt="image"
                  />
                </div>
                <div class="block-user-name">
                  <h6>Bacon Mark</h6>
                  <span>Available</span>
                </div>
              </div>
              <div class="notify-check mb-0">
                <div
                  class="form-check d-flex align-items-center justify-content-start ps-0"
                >
                  <label class="custom-check mt-0 mb-0">
                    <input type="checkbox" name="remeber" />
                    <span class="checkmark"></span>
                  </label>
                </div>
              </div>
            </div>
            <div class="recent-block-group">
              <div class="user-block-profile">
                <div class="avatar">
                  <img
                    src="@/assets/img/avatar/avatar-3.jpg"
                    class="rounded-circle"
                    alt="image"
                  />
                </div>
                <div class="block-user-name">
                  <h6>Debra Jones</h6>
                  <span>At Work</span>
                </div>
              </div>
              <div class="notify-check mb-0">
                <div
                  class="form-check d-flex align-items-center justify-content-start ps-0"
                >
                  <label class="custom-check mt-0 mb-0">
                    <input type="checkbox" name="remeber" />
                    <span class="checkmark"></span>
                  </label>
                </div>
              </div>
            </div>
            <div class="recent-block-group mb-0">
              <div class="user-block-profile">
                <div class="avatar">
                  <img
                    src="@/assets/img/avatar/avatar-4.jpg"
                    class="rounded-circle"
                    alt="image"
                  />
                </div>
                <div class="block-user-name">
                  <h6>Dina Brown</h6>
                  <span>Can’t Talk, WhatsApp only</span>
                </div>
              </div>
              <div class="notify-check">
                <div
                  class="form-check d-flex align-items-center justify-content-start ps-0"
                >
                  <label class="custom-check mt-0 mb-0">
                    <input type="checkbox" name="remeber" />
                    <span class="checkmark"></span>
                  </label>
                </div>
              </div>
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
  <!-- /Forward Message To -->

  <!-- Delete Message To -->
  <div class="modal fade" id="delete-message">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content delete-model-head">
        <div class="modal-header">
          <h5 class="modal-title">Delete Message</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="notify-check delete-chat-notify">
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="custom-check mt-0 mb-0">
                <span class="remember-me">Delete for Me</span>
                <input type="checkbox" name="remeber" checked />
                <span class="checkmark"></span>
              </label>
            </div>
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="custom-check mt-0 mb-0">
                <span class="remember-me">Delete for Everyone</span>
                <input type="checkbox" name="remeber" />
                <span class="checkmark"></span>
              </label>
            </div>
          </div>
          <div class="mute-chat-btn delete-pop-btn justify-content-end">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <img src="@/assets/img/icon/send.svg" class="me-1" alt="image" />Delete
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Delete Message To -->

  <!-- Report -->
  <div class="modal fade" id="report-user">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Report Mark Villiams</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="block-user-blk text-center">
            <img src="@/assets/img/icon/report-01.svg" alt="icon" />
            <p>
              If you block this contact and clear the chat, messages will only be removed
              from this device and your devices on the newer versions of DreamsChat
            </p>
            <div class="notify-check">
              <div
                class="form-check d-flex align-items-center justify-content-center ps-0"
              >
                <label class="custom-check mt-0 mb-0">
                  <span class="remember-me">Block contact and clear chat</span>
                  <input type="checkbox" name="remeber" />
                  <span class="checkmark"></span>
                </label>
              </div>
            </div>
          </div>
          <div class="mute-chat-btn justify-content-center">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              Report
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Report -->

  <!-- Mute -->
  <div class="modal fade mute-notify" id="mute-notification">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Mute Notifications</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="notify-check">
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="group-type-radio"
                >30 Minutes
                <input type="radio" name="radio" />
                <span class="checkmark"></span>
              </label>
            </div>
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="group-type-radio"
                >1 Hour
                <input type="radio" name="radio" />
                <span class="checkmark"></span>
              </label>
            </div>
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="group-type-radio"
                >Public
                <input type="radio" name="radio" />
                <span class="checkmark"></span>
              </label>
            </div>
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="group-type-radio"
                >1 Day
                <input type="radio" name="radio" />
                <span class="checkmark"></span>
              </label>
            </div>
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="group-type-radio"
                >1 Week
                <input type="radio" name="radio" />
                <span class="checkmark"></span>
              </label>
            </div>
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="group-type-radio"
                >1 Month
                <input type="radio" name="radio" />
                <span class="checkmark"></span>
              </label>
            </div>
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="group-type-radio"
                >1 Year
                <input type="radio" name="radio" />
                <span class="checkmark"></span>
              </label>
            </div>
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="group-type-radio"
                >Always
                <input type="radio" name="radio" />
                <span class="checkmark"></span>
              </label>
            </div>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              Mute
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Mute -->

  <!-- Disappearing Messages -->
  <div class="modal fade" id="disappearing-messages">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Disappearing messages</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="block-user-blk">
            <p>
              For more privacy and storage, all new messages will disappear from this chat
              for everyone after the selected duration, except when kept. Anyone in the
              chat can change this setting.
            </p>
            <div class="notify-check">
              <div
                class="form-check d-flex align-items-center justify-content-start ps-0"
              >
                <label class="custom-check mt-0 mb-0">
                  <span class="remember-me">24 Hours</span>
                  <input type="checkbox" name="remeber" />
                  <span class="checkmark"></span>
                </label>
              </div>
              <div
                class="form-check d-flex align-items-center justify-content-start ps-0"
              >
                <label class="custom-check mt-0 mb-0">
                  <span class="remember-me">7 Days</span>
                  <input type="checkbox" name="remeber" />
                  <span class="checkmark"></span>
                </label>
              </div>
              <div
                class="form-check d-flex align-items-center justify-content-start ps-0"
              >
                <label class="custom-check mt-0 mb-0">
                  <span class="remember-me">90 Days</span>
                  <input type="checkbox" name="remeber" />
                  <span class="checkmark"></span>
                </label>
              </div>
              <div
                class="form-check d-flex align-items-center justify-content-start ps-0"
              >
                <label class="custom-check mt-0 mb-0">
                  <span class="remember-me">Off</span>
                  <input type="checkbox" name="remeber" />
                  <span class="checkmark"></span>
                </label>
              </div>
            </div>
          </div>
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
  <!-- /Disappearing Messages -->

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

  <!-- Clear Chat -->
  <div class="modal fade" id="clear-chat">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Clear Chat</h5>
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
              Clear
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Clear a Chat -->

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
            <i class="bx bx-block change-color"></i>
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

  <!-- Account -->
  <div class="modal fade" id="setting-condition">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Account Setting</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="user-profiles-group mb-4">
            <div class="profile-cover text-center">
              <label class="profile-cover-avatar">
                <img
                  class="avatar-img"
                  src="@/assets/img/avatar/avatar-2.jpg"
                  alt="Profile Image"
                />
                <input type="file" id="avatar_upload_three" />
                <span class="avatar-edit">
                  <img src="@/assets/img/icon/camera.svg" alt="Image" />
                </span>
              </label>
            </div>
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
                    <label class="form-label">Gender </label>
                    <vue-select :options="Gender" id="gender" placeholder="Male" />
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
                    <label class="form-label">Country </label>
                    <vue-select :options="Country" id="country" placeholder="India" />
                  </div>
                </div>
                <div class="col-sm-12">
                  <div class="pass-login">
                    <label class="form-label">About</label>
                    <textarea class="form-control"></textarea>
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-check me-1"></i>Save Changes
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Account -->

  <!-- Account -->
  <div class="modal fade" id="edit-setting-condition">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Account Setting</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="user-profiles-group mb-4">
            <div class="profile-cover text-center">
              <label class="profile-cover-avatar">
                <img
                  class="avatar-img"
                  src="@/assets/img/avatar/avatar-2.jpg"
                  alt="Profile Image"
                />
                <input type="file" id="avatar_upload_img" />
                <span class="avatar-edit">
                  <img src="@/assets/img/icon/camera.svg" alt="Image" />
                </span>
              </label>
            </div>
            <form action="javascript:;">
              <div class="row">
                <div class="col-sm-6">
                  <div class="pass-login">
                    <label class="form-label">First Name <span>*</span></label>
                    <input type="text" class="form-control" value="Alexander" />
                  </div>
                </div>
                <div class="col-sm-6">
                  <div class="pass-login">
                    <label class="form-label">Last Name <span>*</span></label>
                    <input type="text" class="form-control" value="Manuel" />
                  </div>
                </div>
                <div class="col-sm-12">
                  <div class="pass-login">
                    <label class="form-label">Gender </label>
                    <vue-select :options="Gender" id="male" placeholder="Male" />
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
                    <label class="form-label">Country </label>
                    <vue-select :options="Country" id="usa" placeholder="India" />
                  </div>
                </div>
                <div class="col-sm-12">
                  <div class="pass-login">
                    <label class="form-label">About</label>
                    <textarea class="form-control"></textarea>
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-check me-1"></i>Save Changes
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Account -->

  <settings-gallery-modal></settings-gallery-modal>
</template>

<script>
import { ref } from "vue";
const currentDate = ref(new Date());
export default {
  data() {
    return {
      select2: null,
      startdate: currentDate,
      dateFormat: "dd-MM-yyyy",
      Everyone: ["Everyone", "Friends", "Selected Friends"],
      Contacts: ["My Contacts", "Friends", "Selected Friends"],
      Only: ["Only Share With", "Friends", "Selected Friends"],
      Language: ["Choose Language", "English"],
      Gender: ["Male", "Female", "Trans-Gender"],
      Country: ["India", "USA", "China"],
      showPassword: false,
      password: null,
      showPassword1: false,
      password1: null,
      showPassword2: false,
      password2: null,
    };
  },
  computed: {
    buttonLabel() {
      return this.showPassword ? "Hide" : "Show";
    },
    buttonLabel1() {
      return this.showPassword1 ? "Hide" : "Show";
    },
    buttonLabel2() {
      return this.showPassword2 ? "Hide" : "Show";
    },
  },
  methods: {
    toggleShow() {
      this.showPassword = !this.showPassword;
    },
    toggleShow1() {
      this.showPassword1 = !this.showPassword1;
    },
    toggleShow2() {
      this.showPassword2 = !this.showPassword2;
    },
    submitForm() {
      this.$router.push("/settings");
    },
  },
};
</script>

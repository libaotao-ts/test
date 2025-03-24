<template>
  <!-- Edit Group Settings -->
  <div class="modal fade" id="edit-group">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Edit Group Settings</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="notify-check">
            <p>
              Choose who can change this group's subject, icon, and description. They can
              also edit the disappearing message timer and keep or unkeep messages.
            </p>
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="custom-check mt-0 mb-0">
                <span class="remember-me">All Participants</span>
                <input type="checkbox" name="remeber" checked />
                <span class="checkmark"></span>
              </label>
            </div>
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="custom-check mt-0 mb-0">
                <span class="remember-me">Only admins</span>
                <input type="checkbox" name="remeber" />
                <span class="checkmark"></span>
              </label>
            </div>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              Confirm
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Edit Group Settings -->

  <!-- Send Messages -->
  <div class="modal fade mute-notify" id="send-message">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Send Messages</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="notify-check">
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="custom-check mt-0 mb-0">
                <span class="remember-me">All Participants</span>
                <input type="checkbox" name="remeber" checked />
                <span class="checkmark"></span>
              </label>
            </div>
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="custom-check mt-0 mb-0">
                <span class="remember-me">Only admins</span>
                <input type="checkbox" name="remeber" />
                <span class="checkmark"></span>
              </label>
            </div>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              Confirm
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Send Messages -->

  <!-- Edit Group Admins -->
  <div class="modal fade" id="edit-admin">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Edit Group Admins</h5>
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
                id="search-contacted"
                type="text"
                placeholder="Search"
              />
            </div>
            <h5>Contacts</h5>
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
              <i class="feather-plus me-1"></i>Send
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Edit Group Admins -->

  <!-- Approve New Participants -->
  <div class="modal fade" id="approve-participant">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Approve New Participants</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="notify-check parcipant-check">
            <p>
              When turned on, admins must approve anyone who wants to join this group.
              <span><a href="javascript:;">Learn more</a></span>
            </p>
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="group-type-radio"
                >On
                <input type="radio" checked="checked" name="radio" />
                <span class="checkmark"></span>
              </label>
            </div>
            <div class="form-check d-flex align-items-center justify-content-start ps-0">
              <label class="group-type-radio"
                >Off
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
              Confirm
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Approve New Participants -->

  <!-- Exit UI UX Designer Group? -->
  <div class="modal fade" id="exit-group">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Exit UI UX Designer Group?</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="notify-check parcipant-check">
            <p>Only group admins will be notified that you left the group.</p>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              Exit group
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Approve New Participants -->

  <!-- New Chat -->
  <div class="modal fade" id="new-chat">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">New Group</h5>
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
                id="search-contacts"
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

  <!-- Deleting a Chat -->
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
export default {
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

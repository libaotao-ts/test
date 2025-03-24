<template>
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

  <!-- Add Call -->
  <div class="modal fade" id="add-call">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Add Call</h5>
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
                    <div class="call-video d-flex align-items-center">
                      <span><i class="bx bx-phone"></i></span>
                      <span><i class="bx bx-video"></i></span>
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
                    <div class="call-video d-flex align-items-center">
                      <span><i class="bx bx-phone"></i></span>
                      <span><i class="bx bx-video"></i></span>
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
                    <div class="call-video d-flex align-items-center">
                      <span><i class="bx bx-phone"></i></span>
                      <span><i class="bx bx-video"></i></span>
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
                    <div class="call-video d-flex align-items-center">
                      <span><i class="bx bx-phone"></i></span>
                      <span><i class="bx bx-video"></i></span>
                    </div>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /ADD Call -->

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
                id="search-contacted"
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

  <!-- New Group -->
  <div class="modal fade" id="new-group">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">New Group</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <form>
            <div class="new-group-add show-group-add">
              <div class="user-profiles-group mb-4">
                <div class="profile-cover text-center">
                  <label class="profile-cover-avatar" for="avatar_upload">
                    <img
                      class="avatar-img"
                      src="@/assets/img/avatar/avatar-2.jpg"
                      alt="Profile Image"
                    />
                    <input type="file" id="avatar_upload" />
                    <span class="avatar-edit">
                      <img src="@/assets/img/icon/camera.svg" alt="Image" />
                    </span>
                  </label>
                </div>
                <div class="pass-login">
                  <label class="form-label">Group Name </label>
                  <input type="password" class="form-control pass-input" />
                </div>
                <div class="pass-login">
                  <label class="form-label">Description </label>
                  <textarea class="form-control"></textarea>
                </div>
                <div class="pass-login">
                  <h4>Group Type</h4>
                  <div class="d-flex align-items-center">
                    <label class="group-type-radio"
                      >Public
                      <input type="radio" checked="checked" name="radio" />
                      <span class="checkmark"></span>
                    </label>
                    <label class="group-type-radio"
                      >Private
                      <input type="radio" name="radio" />
                      <span class="checkmark"></span>
                    </label>
                  </div>
                </div>
              </div>
              <div class="mute-chat-btn">
                <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
                  <i class="feather-x me-1"></i>Cancel
                </a>
                <a class="btn btn-primary" id="next-parti">
                  <i class="feather-arrow-right me-1"></i>Next
                </a>
              </div>
            </div>
            <div class="parti-group hash-participant">
              <div class="user-block-group mb-4">
                <div class="search_chat has-search group-name-search">
                  <span class="fas fa-search form-control-feedback"></span>
                  <input
                    class="form-control chat_input"
                    id="search-contact-one"
                    type="text"
                    placeholder="Search"
                  />
                </div>
                <div class="parti-wrapper">
                  <img
                    src="@/assets/img/avatar/group-01.png"
                    alt="Img"
                    class="img-fluid me-2"
                  />
                  <img
                    src="@/assets/img/avatar/group-02.png"
                    alt="Img"
                    class="img-fluid"
                  />
                </div>
                <h5>Contacts</h5>
                <div class="sidebar">
                  <div
                    class="d-flex justify-content-between align-items-center ps-0 pe-0"
                  >
                    <div class="fav-title contact-title">
                      <h6>A</h6>
                    </div>
                  </div>
                  <ul class="user-list">
                    <li class="user-list-item">
                      <div class="list-user-blk">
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
                        <div class="notify-check parti-notify-check">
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
                    </li>
                    <li class="user-list-item">
                      <div class="list-user-blk">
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
                        <div class="notify-check parti-notify-check">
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
                    </li>
                  </ul>
                  <div
                    class="d-flex justify-content-between align-items-center ps-0 pe-0"
                  >
                    <div class="fav-title contact-title">
                      <h6>B</h6>
                    </div>
                  </div>
                  <ul class="user-list">
                    <li class="user-list-item">
                      <div class="list-user-blk">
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
                        <div class="notify-check parti-notify-check">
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
                    </li>
                    <li class="user-list-item">
                      <div class="list-user-blk mb-0">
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
                        <div class="notify-check parti-notify-check">
                          <div
                            class="form-check d-flex align-items-center justify-content-start ps-0"
                          >
                            <label class="custom-check mt-0 mb-0">
                              <input type="checkbox" name="remeber" checked />
                              <span class="checkmark"></span>
                            </label>
                          </div>
                        </div>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
              <div class="mute-chat-btn">
                <a class="btn btn-secondary" id="previous-group">
                  <i class="feather-x me-1"></i>Previous
                </a>
                <a
                  class="btn btn-primary"
                  data-bs-dismiss="modal"
                  aria-label="Close"
                  data-bs-toggle="modal"
                  data-bs-target="#Success-group"
                >
                  <i class="bx bx-send me-1"></i>Create
                </a>
              </div>
            </div>
          </form>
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

  <!-- Deleting a Chat -->
  <div class="modal fade" id="clear-call">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Delete Call Log</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="block-user-blk text-center">
            <i class="bx bx-trash change-color"></i>
            <p>
              Clearing or deleting entire call will only remove call log from this device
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
          <div class="mute-chat-btn justify-content-center">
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
          <h5 class="modal-title">Changes to Clearing or Deleting a Chat</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="block-user-blk text-center">
            <img src="@/assets/img/icon/delete-chat-01.svg" alt="icon" />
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
              Continue
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Deleting a Chat -->

  <!-- Forward Message To -->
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
  <!-- /Forward Message To -->
</template>

<script>
export default {
  data() {
    return {};
  },
};
</script>

<template>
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
          <form action="#">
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
              <div class="sidebar sroll-side-view">
                <div class="d-flex justify-content-between align-items-center ps-0 pe-0">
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
                      <div class="notify-check parti-notify-radio">
                        <div
                          class="form-check d-flex align-items-center justify-content-start ps-0"
                        >
                          <label class="group-type-radio">
                            <input type="radio" name="radio" />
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
                      <div class="notify-check parti-notify-radio">
                        <div
                          class="form-check d-flex align-items-center justify-content-start ps-0"
                        >
                          <label class="group-type-radio">
                            <input type="radio" name="radio" />
                            <span class="checkmark"></span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </li>
                </ul>
                <div class="d-flex justify-content-between align-items-center ps-0 pe-0">
                  <div class="fav-title contact-title">
                    <h6>B</h6>
                  </div>
                </div>
                <ul class="user-list">
                  <li class="user-list-item">
                    <div class="list-user-blk">
                      <div class="avatar">
                        <img
                          src="@/assets/img/avatar/avatar-10.jpg"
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
                      <div class="notify-check parti-notify-radio">
                        <div
                          class="form-check d-flex align-items-center justify-content-start ps-0"
                        >
                          <label class="group-type-radio">
                            <input type="radio" name="radio" />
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
                          src="@/assets/img/avatar/avatar-12.jpg"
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
                      <div class="notify-check parti-notify-radio">
                        <div
                          class="form-check d-flex align-items-center justify-content-start ps-0"
                        >
                          <label class="group-type-radio">
                            <input type="radio" name="radio" />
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
              <button
                type="submit"
                class="btn btn-secondary"
                data-bs-dismiss="modal"
                aria-label="Close"
              >
                <i class="feather-x me-1"></i>Cancel
              </button>
              <button
                type="submit"
                class="btn btn-primary"
                data-bs-dismiss="modal"
                aria-label="Close"
              >
                <img src="@/assets/img/icon/send.svg" class="me-1" alt="image" />Chat
              </button>
            </div>
          </form>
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
            <div class="pass-login">
              <label class="form-label">Email Address or Phone Number</label>
              <input type="password" class="form-control pass-input" />
            </div>
            <div class="pass-login">
              <label class="form-label">Invitation Message </label>
              <textarea class="form-control"></textarea>
            </div>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <i class="bx bx-send me-1"></i>Send Invitation
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /New Group -->
</template>

<script>
export default {
  data() {
    return {};
  },
};
</script>

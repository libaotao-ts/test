<template>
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

  <!-- Viewed By -->
  <div class="modal fade" id="view-user-status">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Viewed By</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="user-block-group mb-0">
            <div class="search_chat has-search">
              <span class="fas fa-search form-control-feedback"></span>
              <input
                class="form-control chat_input"
                id="search-contacts-one"
                type="text"
                placeholder="Search"
              />
            </div>
            <h5>Recent View</h5>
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
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Viewed By -->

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
                id="search-contacted"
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
                        <p><i class="feather-map-pin me-1"></i>San Fransisco, CA</p>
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
                        <p><i class="feather-map-pin me-1"></i>Brentwood, NY</p>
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
                        <h5>Alexander Manuel</h5>
                        <p><i class="feather-map-pin me-1"></i>San Fransisco, CA</p>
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
                        <h5>Annette Theriot</h5>
                        <p><i class="feather-map-pin me-1"></i>Brentwood, NY</p>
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

  <!-- Drag and Drop -->
  <div class="modal fade" id="upload-file">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Drag and Drop or Upload Files</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="file-drop mb-4">
            <form action="javascript:;" class="dropzone dz-clickable">
              <img src="@/assets/img/icon/drag-file.svg" class="img-fluid" alt="upload" />
              <p>Drag & drop your files here or choose file</p>
              <span>Maximum size: 50MB</span>
              <div class="dz-default dz-message">
                <span>Drop files here to upload</span>
              </div>
            </form>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
            <a
              class="btn btn-primary"
              data-bs-toggle="modal"
              data-bs-target="#upload-file-image"
            >
              <i class="feather-arrow-right me-1"></i>Next
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Drag and Drop -->

  <!-- Upload File -->
  <div class="modal fade upload-img-file" id="upload-file-image">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <ul class="upload-image-list">
            <li>
              <a href="javascript:;"
                ><img src="@/assets/img/icon/crop_rotate.svg" alt="icon"
              /></a>
            </li>
            <li>
              <a href="javascript:;"
                ><img src="@/assets/img/icon/sticky_note.svg" alt="icon"
              /></a>
            </li>
            <li>
              <a href="javascript:;"
                ><img src="@/assets/img/icon/text-01.svg" alt="icon"
              /></a>
            </li>
            <li>
              <a href="javascript:;"
                ><img src="@/assets/img/icon/edit-02.svg" alt="icon"
              /></a>
            </li>
          </ul>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="uplaod-image">
            <img src="@/assets/img/status.jpg" class="img-fluid" alt="upload" />
            <div class="chat status-chat-footer">
              <div class="chat-footer">
                <form @submit.prevent="submitForm">
                  <div class="smile-foot">
                    <div class="chat-action-btns">
                      <div class="chat-action-col">
                        <a
                          class="action-circle"
                          href="javascript:;"
                          data-bs-toggle="dropdown"
                        >
                          <i class="bx bx-dots-vertical-rounded"></i>
                        </a>
                        <div class="dropdown-menu dropdown-menu-end">
                          <a href="javascript:;" class="dropdown-item"
                            ><span><i class="bx bx-file"></i></span>Document</a
                          >
                          <a href="javascript:;" class="dropdown-item"
                            ><span><i class="bx bx-camera"></i></span>Camera</a
                          >
                          <a href="javascript:;" class="dropdown-item"
                            ><span><i class="bx bx-image"></i></span>Gallery</a
                          >
                          <a href="javascript:;" class="dropdown-item"
                            ><span><i class="bx bx-volume-full"></i></span>Audio</a
                          >
                          <a href="javascript:;" class="dropdown-item"
                            ><span><i class="bx bx-map"></i></span>Location</a
                          >
                          <a href="javascript:;" class="dropdown-item"
                            ><span><i class="bx bx-user-pin"></i></span>Contact</a
                          >
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="smile-foot emoj-action-foot">
                    <a href="javascript:;" class="action-circle"
                      ><i class="bx bx-smile"></i
                    ></a>
                    <div class="emoj-group-list-foot down-emoji-circle">
                      <ul>
                        <li>
                          <a href="javascript:;"
                            ><img src="@/assets/img/icon/emoj-icon-01.svg" alt="Icon"
                          /></a>
                        </li>
                        <li>
                          <a href="javascript:;"
                            ><img src="@/assets/img/icon/emoj-icon-02.svg" alt="Icon"
                          /></a>
                        </li>
                        <li>
                          <a href="javascript:;"
                            ><img src="@/assets/img/icon/emoj-icon-03.svg" alt="Icon"
                          /></a>
                        </li>
                        <li>
                          <a href="javascript:;"
                            ><img src="@/assets/img/icon/emoj-icon-04.svg" alt="Icon"
                          /></a>
                        </li>
                        <li>
                          <a href="javascript:;"
                            ><img src="@/assets/img/icon/emoj-icon-05.svg" alt="Icon"
                          /></a>
                        </li>
                        <li class="add-emoj">
                          <a href="javascript:;"><i class="feather-plus"></i></a>
                        </li>
                      </ul>
                    </div>
                  </div>
                  <div class="smile-foot">
                    <a href="javascript:;" class="action-circle"
                      ><i class="bx bx-microphone-off"></i
                    ></a>
                  </div>
                  <input
                    type="text"
                    class="form-control chat_form"
                    placeholder="Type your message here..."
                  />
                  <div class="form-buttons">
                    <button class="btn send-btn" type="submit">
                      <i class="bx bx-paper-plane"></i>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Upload File -->

  <!-- Deleting a Chat -->
  <div class="modal fade" id="change-status">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Delete Status</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="block-user-blk text-center">
            <i class="bx bx-trash change-color"></i>
            <p>
              Clearing or deleting entire status will only remove status from this device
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

  <!-- Report -->
  <div class="modal fade" id="report-user">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Report Michael</h5>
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
            <a class="btn btn-primary me-2" data-bs-dismiss="modal" aria-label="Close">
              Report
            </a>
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              Cancel
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Report -->
</template>

<script>
export default {
  data() {
    return {};
  },
  methods: {
    submitForm() {
      this.$router.push("/status-other");
    },
  },
};
</script>

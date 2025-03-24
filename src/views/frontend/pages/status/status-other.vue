<template>
  <div class="main-wrapper">
    <div class="content main_content">
      <side-menu></side-menu>

      <status-sidebar></status-sidebar>

      <div class="user-status-group">
        <!-- Status-->
        <div class="user-stories-box">
          <div class="inner-popup">
            <div
              id="carouselIndicators"
              class="carousel slide slider"
              data-bs-ride="carousel"
            >
              <div class="chat status-chat-footer">
                <div class="chat-footer status-other">
                  <form>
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
                    <div class="smile-foot">
                      <a href="javascript:;" class="action-circle"
                        ><i class="bx bx-smile"></i
                      ></a>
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
              <div class="status-user-blk">
                <div class="user-details">
                  <figure class="avatar ms-1">
                    <img
                      src="@/assets/img/avatar/avatar-10.jpg"
                      class="rounded-circle"
                      alt="image"
                    />
                  </figure>
                  <div class="user-online">
                    <h5>Michael</h5>
                    <span>Today at 7:15 AM</span>
                  </div>
                </div>
                <div class="status-voice-group">
                  <ul>
                    <li>
                      <a href="javascript:;"><i class="feather-pause"></i></a>
                    </li>
                    <li>
                      <a href="javascript:;"><i class="feather-volume-2"></i></a>
                    </li>
                    <li class="chat-user-time no-bg">
                      <span class="chats-dot" data-bs-toggle="dropdown">
                        <a href="javascript:;"
                          ><i class="bx bx-dots-vertical-rounded"></i
                        ></a>
                      </span>
                      <div class="dropdown-menu dropdown-menu-end status-drop-list">
                        <span class="dropdown-item"
                          ><a
                            href="javascript:;"
                            class="d-flex align-items-center"
                            data-bs-toggle="modal"
                            data-bs-target="#status-mute"
                            ><i class="bx bx-volume-mute"></i>Mute</a
                          >
                        </span>
                        <span class="dropdown-item"
                          ><a href="javascript:;" class="d-flex align-items-center"
                            ><i class="bx bx-message-square-dots"></i>Message
                          </a></span
                        >
                        <span class="dropdown-item"
                          ><router-link to="audio-call" class="d-flex align-items-center"
                            ><i class="bx bx-phone"></i>Voice Call
                          </router-link></span
                        >
                        <span class="dropdown-item"
                          ><router-link to="video-call" class="d-flex align-items-center"
                            ><i class="bx bx-video"></i>Video Call</router-link
                          >
                        </span>
                        <span class="dropdown-item"
                          ><router-link to="contact" class="d-flex align-items-center"
                            ><i class="bx bx-user-pin"></i>View Contact</router-link
                          >
                        </span>
                        <span class="dropdown-item"
                          ><a
                            href="javascript:;"
                            class="d-flex align-items-center"
                            data-bs-toggle="modal"
                            data-bs-target="#report-user"
                            ><i class="bx bx-dislike"></i>Report</a
                          >
                        </span>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
              <ol class="carousel-indicators">
                <li
                  data-bs-target="#carouselIndicators"
                  data-bs-slide-to="0"
                  class="active"
                ></li>
                <li data-bs-target="#carouselIndicators" data-bs-slide-to="1"></li>
                <li data-bs-target="#carouselIndicators" data-bs-slide-to="2"></li>
                <li data-bs-target="#carouselIndicators" data-bs-slide-to="3"></li>
                <li data-bs-target="#carouselIndicators" data-bs-slide-to="4"></li>
              </ol>
              <div class="carousel-inner status_slider" role="listbox">
                <div class="carousel-item active">
                  <img src="@/assets/img/status.jpg" alt="" />
                </div>
                <div id="target" class="carousel-item">
                  <img src="@/assets/img/status-01.jpg" alt="" />
                </div>
                <div class="carousel-item">
                  <img src="@/assets/img/status-02.jpg" alt="" />
                </div>
                <div class="carousel-item">
                  <img src="@/assets/img/status-03.jpg" alt="" />
                </div>
                <div class="carousel-item">
                  <img src="@/assets/img/status-04.jpg" alt="" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- /Status -->
      </div>
    </div>
  </div>

  <status-modal></status-modal>
</template>

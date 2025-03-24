<template>
  <!-- Chat -->
  <div class="chat" id="middle">
    <div>
      <div class="chat-header">
        <div class="user-details">
          <div class="d-lg-none">
            <ul class="list-inline mt-2 me-2">
              <li class="list-inline-item">
                <a
                  class="text-muted px-0 left_side"
                  href="javascript:;"
                  data-chat="open"
                  @click="handleLeftSidesClick"
                >
                  <i class="fas fa-arrow-left"></i>
                </a>
              </li>
            </ul>
          </div>
          <figure class="avatar ms-1">
            <img
              src="@/assets/img/group/group-01.jpg"
              class="rounded-circle"
              alt="image"
            />
          </figure>
          <div class="mt-1">
            <h5>UI UX Designer</h5>
            <small class="last-seen">
              35 Members, <span class="active-online">15 Online</span>
            </small>
          </div>
        </div>
        <div class="avatar-group">
          <div class="avatar avatar-xs group_img group_header">
            <img
              class="avatar-img rounded-circle"
              alt="User Image"
              src="@/assets/img/avatar/avatar-6.jpg"
            />
          </div>
          <div class="avatar avatar-xs group_img group_header">
            <img
              class="avatar-img rounded-circle"
              alt="User Image"
              src="@/assets/img/avatar/avatar-4.jpg"
            />
          </div>
          <div class="avatar avatar-xs group_img group_header">
            <img
              class="avatar-img rounded-circle"
              alt="User Image"
              src="@/assets/img/avatar/avatar-1.jpg"
            />
          </div>
          <div class="avatar avatar-xs group_img group_header">
            <img
              class="avatar-img rounded-circle"
              alt="User Image"
              src="@/assets/img/avatar/avatar-2.jpg"
            />
          </div>
          <div class="avatar avatar-xs group_img group_header">
            <span class="avatar-title rounded-circle">+25</span>
          </div>
        </div>
        <div class="chat-options">
          <ul class="list-inline">
            <li class="list-inline-item">
              <a
                href="javascript:void(0)"
                class="btn btn-outline-light chat-search-btn"
                data-bs-toggle="tooltip"
                data-bs-placement="bottom"
                title=""
                @click="showChat"
              >
                <a-tooltip title="Search" placement="bottom">
                  <i class="bx bx-search"></i>
                </a-tooltip>
              </a>
            </li>
            <li class="list-inline-item">
              <router-link
                to="video-call"
                class="btn btn-outline-light"
                data-bs-toggle="modal"
                data-bs-target="#video_call"
              >
                <a-tooltip title="Video Call" placement="bottom">
                  <i class="bx bx-video"></i>
                </a-tooltip>
              </router-link>
            </li>
            <li class="list-inline-item">
              <router-link
                to="audio-call"
                class="btn btn-outline-light"
                data-bs-toggle="modal"
                data-bs-target="#voice_call"
              >
                <a-tooltip title="Voice Call" placement="bottom">
                  <i class="bx bx-phone"></i>
                </a-tooltip>
              </router-link>
            </li>
            <li class="list-inline-item dream_profile_menu" @click="toggleSidebar">
              <a
                href="javascript:void(0)"
                class="btn btn-outline-light not-chat-user"
                data-bs-toggle="tooltip"
                data-bs-placement="bottom"
                title=""
              >
                <a-tooltip title="Contact Info" placement="bottom">
                  <i class="bx bx-info-circle"></i>
                </a-tooltip>
              </a>
            </li>
            <li class="list-inline-item">
              <a
                class="btn btn-outline-light no-bg"
                href="javascript:;"
                data-bs-toggle="dropdown"
              >
                <i class="bx bx-dots-vertical-rounded"></i>
              </a>
              <div class="dropdown-menu dropdown-menu-end">
                <a href="javascript:;" class="dropdown-item"
                  ><span><i class="bx bx-x"></i></span>Close Group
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
                  ><span><i class="bx bx-trash-alt"></i></span>Delete Group</a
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
            </li>
          </ul>
        </div>
        <!-- Chat Search -->
        <div class="chat-search" :class="{ 'visible-chat': chatVisible }">
          <form>
            <span class="form-control-feedback"><i class="bx bx-search"></i></span>
            <input
              type="text"
              name="chat-search"
              placeholder="Search Chats"
              class="form-control"
            />
            <div class="close-btn-chat" @click="hideChat">
              <span class="material-icons">close</span>
            </div>
          </form>
        </div>
        <!-- /Chat Search -->
      </div>
    </div>
    <div class="chat-body chat-page-group slimscroll">
      <perfect-scrollbar
        class="scroll-area-one"
        :settings="settings"
        @ps-scroll-y="scrollHanle"
      >
        <div class="messages">
          <div class="chats">
            <div class="chat-avatar">
              <img
                src="@/assets/img/avatar/avatar-2.jpg"
                class="rounded-circle dreams_chat"
                alt="image"
              />
            </div>
            <div class="chat-content">
              <div class="chat-profile-name">
                <h6>Mark Villiams<span>8:16 PM</span></h6>
                <div class="chat-action-btns ms-3">
                  <div class="chat-action-col">
                    <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                      <i class="bx bx-dots-horizontal-rounded"></i>
                    </a>
                    <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                      <a href="javascript:;" class="dropdown-item message-info-left"
                        ><span><i class="bx bx-info-circle"></i></span>Message Info
                      </a>
                      <a href="javascript:;" class="dropdown-item reply-button"
                        ><span><i class="bx bx-share"></i></span>Reply</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-smile"></i></span>React</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#forward-message"
                        ><span><i class="bx bx-reply"></i></span>Forward</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-star"></i></span>Star Message</a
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
                        data-bs-target="#delete-message"
                        ><span><i class="bx bx-trash"></i></span>Delete</a
                      >
                    </div>
                  </div>
                </div>
              </div>
              <div class="message-content">
                Hello <a href="javascript:;">@Alex</a> Thank you for the beautiful web
                design ahead schedule.
                <div class="emoj-group">
                  <chat-emoji></chat-emoji>
                </div>
              </div>
            </div>
          </div>
          <div class="chat-line">
            <span class="chat-date">Today, July 24</span>
          </div>
          <div class="chats chats-right">
            <div class="chat-content">
              <div class="chat-profile-name text-end">
                <h6>Alex Smith<span>8:16 PM</span></h6>
                <div class="chat-action-btns ms-3">
                  <div class="chat-action-col">
                    <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                      <i class="bx bx-dots-horizontal-rounded"></i>
                    </a>
                    <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                      <a href="javascript:;" class="dropdown-item message-info-left"
                        ><span><i class="bx bx-info-circle"></i></span>Message Info
                      </a>
                      <a href="javascript:;" class="dropdown-item reply-button"
                        ><span><i class="bx bx-share"></i></span>Reply</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-smile"></i></span>React</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#forward-message"
                        ><span><i class="bx bx-reply"></i></span>Forward</a
                      >
                      <a href="javascript:;" class="dropdown-item click-star-one"
                        ><span><i class="bx bx-star"></i></span
                        ><span class="star-msg-one">Star Message</span></a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#edit-message"
                        ><span><i class="bx bx-edit-alt"></i></span>Edit</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#delete-message"
                        ><span><i class="bx bx-trash"></i></span>Delete</a
                      >
                    </div>
                  </div>
                </div>
              </div>
              <div class="message-content">
                <div class="emoj-group rig-emoji-group">
                  <chat-emoji></chat-emoji>
                </div>
                <div class="chat-voice-group">
                  <ul>
                    <li>
                      <a href="javascript:;"
                        ><span
                          ><img src="@/assets/img/icon/play-01.svg" alt="image" /></span
                      ></a>
                    </li>
                    <li><img src="@/assets/img/voice.svg" alt="image" /></li>
                    <li>0:05</li>
                  </ul>
                </div>
              </div>
            </div>
            <div class="chat-avatar">
              <img
                src="@/assets/img/avatar/avatar-10.jpg"
                class="rounded-circle dreams_chat"
                alt="image"
              />
            </div>
          </div>
          <div class="chats">
            <div class="chat-avatar">
              <img
                src="@/assets/img/avatar/avatar-1.jpg"
                class="rounded-circle dreams_chat"
                alt="image"
              />
            </div>
            <div class="chat-content">
              <div class="chat-profile-name">
                <h6>Elizabeth Sosa<span>8:16 PM</span></h6>
                <div class="chat-action-btns ms-3">
                  <div class="chat-action-col">
                    <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                      <i class="bx bx-dots-horizontal-rounded"></i>
                    </a>
                    <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                      <a href="javascript:;" class="dropdown-item message-info-left"
                        ><span><i class="bx bx-info-circle"></i></span>Message Info
                      </a>
                      <a href="javascript:;" class="dropdown-item reply-button"
                        ><span><i class="bx bx-share"></i></span>Reply</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-smile"></i></span>React</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#forward-message"
                        ><span><i class="bx bx-reply"></i></span>Forward</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-star"></i></span>Star Message</a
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
                        data-bs-target="#delete-message"
                        ><span><i class="bx bx-trash"></i></span>Delete</a
                      >
                    </div>
                  </div>
                </div>
              </div>
              <div class="message-content award-link chat-award-link">
                <a href="javascript:;">https://www.youtube.com/watch?v=GCmL3mS0Psk</a>
                <img src="@/assets/img/award.jpg" alt="img" />
                <div class="emoj-group">
                  <chat-emoji></chat-emoji>
                </div>
              </div>
            </div>
          </div>
          <div class="chats chats-right">
            <div class="chat-content">
              <div class="chat-profile-name justify-content-end">
                <h6>Alex Smith<span>8:16 PM</span></h6>
                <div class="chat-action-btns ms-3">
                  <div class="chat-action-col">
                    <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                      <i class="bx bx-dots-horizontal-rounded"></i>
                    </a>
                    <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                      <a href="javascript:;" class="dropdown-item message-info-left"
                        ><span><i class="bx bx-info-circle"></i></span>Message Info
                      </a>
                      <a href="javascript:;" class="dropdown-item reply-button"
                        ><span><i class="bx bx-share"></i></span>Reply</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-smile"></i></span>React</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#forward-message"
                        ><span><i class="bx bx-reply"></i></span>Forward</a
                      >
                      <a href="javascript:;" class="dropdown-item click-star-one"
                        ><span><i class="bx bx-star"></i></span
                        ><span class="star-msg-one">Star Message</span></a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#edit-message"
                        ><span><i class="bx bx-edit-alt"></i></span>Edit</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#delete-message"
                        ><span><i class="bx bx-trash"></i></span>Delete</a
                      >
                    </div>
                  </div>
                </div>
              </div>
              <div class="message-content fancy-msg-box">
                <div class="emoj-group wrap-emoji-group">
                  <chat-emoji></chat-emoji>
                </div>
                <div class="download-col">
                  <group-image></group-image>
                </div>
              </div>
            </div>
            <div class="chat-avatar">
              <img
                src="@/assets/img/avatar/avatar-10.jpg"
                class="rounded-circle dreams_chat"
                alt="image"
              />
            </div>
          </div>

          <div class="chats">
            <div class="chat-avatar">
              <img
                src="@/assets/img/avatar/avatar-4.jpg"
                class="rounded-circle dreams_chat"
                alt="image"
              />
            </div>
            <div class="chat-content">
              <div class="chat-profile-name">
                <h6>James Albert<span>8:16 PM</span></h6>
                <div class="chat-action-btns ms-3">
                  <div class="chat-action-col">
                    <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                      <i class="bx bx-dots-horizontal-rounded"></i>
                    </a>
                    <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                      <a href="javascript:;" class="dropdown-item message-info-left"
                        ><span><i class="bx bx-info-circle"></i></span>Message Info
                      </a>
                      <a href="javascript:;" class="dropdown-item reply-button"
                        ><span><i class="bx bx-share"></i></span>Reply</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-smile"></i></span>React</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#forward-message"
                        ><span><i class="bx bx-reply"></i></span>Forward</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-star"></i></span>Star Message</a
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
                        data-bs-target="#delete-message"
                        ><span><i class="bx bx-trash"></i></span>Delete</a
                      >
                    </div>
                  </div>
                </div>
              </div>
              <div class="message-content review-files">
                <p>Please check and review the files</p>
                <div class="file-download d-flex align-items-center mb-0">
                  <div
                    class="file-type d-flex align-items-center justify-content-center me-2"
                  >
                    <i class="bx bxs-file-doc"></i>
                  </div>
                  <div class="file-details">
                    <span class="file-name">Landing_page_V1.doc</span>
                    <ul>
                      <li>80 Bytes</li>
                      <li><a href="javascript:;">Download</a></li>
                    </ul>
                  </div>
                </div>
                <div class="emoj-group">
                  <chat-emoji></chat-emoji>
                </div>
              </div>
              <div class="like-chat-grp">
                <ul>
                  <li class="like-chat">
                    <a href="javascript:;"
                      >2<img src="@/assets/img/icon/like.svg" alt="Icon"
                    /></a>
                  </li>
                  <li class="comment-chat">
                    <a href="javascript:;"
                      >2<img src="@/assets/img/icon/heart.svg" alt="Icon"
                    /></a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div class="chats">
            <div class="chat-avatar">
              <img
                src="@/assets/img/avatar/avatar-5.jpg"
                class="rounded-circle dreams_chat"
                alt="image"
              />
            </div>
            <div class="chat-content">
              <div class="chat-profile-name">
                <h6>Richard Ohare<span>8:16 PM</span></h6>
                <div class="chat-action-btns ms-3">
                  <div class="chat-action-col">
                    <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                      <i class="bx bx-dots-horizontal-rounded"></i>
                    </a>
                    <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                      <a href="javascript:;" class="dropdown-item message-info-left"
                        ><span><i class="bx bx-info-circle"></i></span>Message Info
                      </a>
                      <a href="javascript:;" class="dropdown-item reply-button"
                        ><span><i class="bx bx-share"></i></span>Reply</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-smile"></i></span>React</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#forward-message"
                        ><span><i class="bx bx-reply"></i></span>Forward</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-star"></i></span>Star Message</a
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
                        data-bs-target="#delete-message"
                        ><span><i class="bx bx-trash"></i></span>Delete</a
                      >
                    </div>
                  </div>
                </div>
              </div>
              <div class="message-content reply-getcontent">
                <div class="forward-msg"><i class="bx bx-share me-1"></i>Forwarded</div>
                Thank you for your support
                <div class="emoj-group">
                  <chat-emoji></chat-emoji>
                </div>
              </div>
            </div>
          </div>

          <div class="chats chats-right">
            <div class="chat-content">
              <div class="chat-profile-name justify-content-end">
                <h6>
                  <i class="bx bx-check-double me-1 inactive-check"></i>Alex Smith<span
                    >8:16 PM</span
                  ><span class="check-star msg-star-three d-none"
                    ><i class="bx bxs-star"></i
                  ></span>
                </h6>
                <div class="chat-action-btns ms-2">
                  <div class="chat-action-col">
                    <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                      <i class="bx bx-dots-horizontal-rounded"></i>
                    </a>
                    <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                      <a href="javascript:;" class="dropdown-item message-info-left"
                        ><span><i class="bx bx-info-circle"></i></span>Message Info
                      </a>
                      <a href="javascript:;" class="dropdown-item reply-button"
                        ><span><i class="bx bx-share"></i></span>Reply</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-smile"></i></span>React</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#forward-message"
                        ><span><i class="bx bx-reply"></i></span>Forward</a
                      >
                      <a href="javascript:;" class="dropdown-item click-star-three"
                        ><span><i class="bx bx-star"></i></span
                        ><span class="star-msg-three">Star Message</span></a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#edit-message"
                        ><span><i class="bx bx-edit-alt"></i></span>Edit</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#delete-message"
                        ><span><i class="bx bx-trash"></i></span>Delete</a
                      >
                    </div>
                  </div>
                </div>
              </div>
              <div class="message-content reply-getcontent">
                <div class="replay-msg mb-1">Thank you for your support</div>
                Welcome
                <div class="emoj-group">
                  <chat-emoji></chat-emoji>
                </div>
              </div>
            </div>
            <div class="chat-avatar">
              <img
                src="@/assets/img/avatar/avatar-10.jpg"
                class="rounded-circle dreams_chat"
                alt="image"
              />
            </div>
          </div>
          <div class="chats">
            <div class="chat-avatar">
              <img
                src="@/assets/img/avatar/avatar-8.jpg"
                class="rounded-circle dreams_chat"
                alt="image"
              />
            </div>
            <div class="chat-content">
              <div class="chat-profile-name">
                <h6>Judy Mercer<span>8:16 PM</span></h6>
                <div class="chat-action-btns ms-2">
                  <div class="chat-action-col">
                    <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                      <i class="bx bx-dots-horizontal-rounded"></i>
                    </a>
                    <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                      <a href="javascript:;" class="dropdown-item message-info-left"
                        ><span><i class="bx bx-info-circle"></i></span>Message Info
                      </a>
                      <a href="javascript:;" class="dropdown-item reply-button"
                        ><span><i class="bx bx-share"></i></span>Reply</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-smile"></i></span>React</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#forward-message"
                        ><span><i class="bx bx-reply"></i></span>Forward</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-star"></i></span>Star Message</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#report-user"
                        ><span><i class="bx bx-edit-alt"></i></span>Report</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#delete-message"
                        ><span><i class="bx bx-trash"></i></span>Delete</a
                      >
                    </div>
                  </div>
                </div>
              </div>
              <div class="message-content reply-getcontent">
                Hey, have you heard about the importance pf user research in our design
                process?
                <div class="emoj-group">
                  <chat-emoji></chat-emoji>
                </div>
              </div>
            </div>
          </div>
        </div>
      </perfect-scrollbar>
    </div>
    <div class="chat-footer">
      <form>
        <div class="smile-foot">
          <div class="chat-action-btns">
            <div class="chat-action-col">
              <a class="action-circle" href="javascript:;" data-bs-toggle="dropdown">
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
        <div class="smile-foot emoj-action-foot" @click="toggleEmojGroupList">
          <a href="javascript:;" class="action-circle"><i class="bx bx-smile"></i></a>
          <div
            class="emoj-group-list-foot down-emoji-circle"
            :style="{ display: emojGroupListVisible ? 'block' : 'none' }"
          >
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
        <div class="replay-forms">
          <div class="chats forward-chat-msg reply-div d-none">
            <div class="contact-close_call text-end">
              <a href="javascript:;" class="close-replay">
                <i class="bx bx-x"></i>
              </a>
            </div>
            <div class="chat-avatar">
              <img
                src="@/assets/img/avatar/avatar-2.jpg"
                class="rounded-circle dreams_chat"
                alt="image"
              />
            </div>
            <div class="chat-content">
              <div class="chat-profile-name">
                <h6>Mark Villiams<span>8:16 PM</span></h6>
                <div class="chat-action-btns ms-2">
                  <div class="chat-action-col">
                    <a class="#" href="javascript:;" data-bs-toggle="dropdown">
                      <i class="bx bx-dots-horizontal-rounded"></i>
                    </a>
                    <div class="dropdown-menu chat-drop-menu dropdown-menu-end">
                      <a href="javascript:;" class="dropdown-item message-info-left"
                        ><span><i class="bx bx-info-circle"></i></span>Message Info
                      </a>
                      <a href="javascript:;" class="dropdown-item reply-button"
                        ><span><i class="bx bx-share"></i></span>Reply</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-smile"></i></span>React</a
                      >
                      <a
                        href="javascript:;"
                        class="dropdown-item"
                        data-bs-toggle="modal"
                        data-bs-target="#forward-message"
                        ><span><i class="bx bx-reply"></i></span>Forward</a
                      >
                      <a href="javascript:;" class="dropdown-item"
                        ><span><i class="bx bx-star"></i></span>Star Message</a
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
                        data-bs-target="#delete-message"
                        ><span><i class="bx bx-trash"></i></span>Delete</a
                      >
                    </div>
                  </div>
                </div>
              </div>
              <div class="message-content reply-content"></div>
            </div>
          </div>
          <input
            type="text"
            class="form-control chat_form"
            placeholder="Type your message here..."
          />
        </div>
        <div class="form-buttons">
          <button class="btn send-btn" type="submit">
            <i class="bx bx-paper-plane"></i>
          </button>
        </div>
      </form>
    </div>
  </div>
  <!-- /Chat -->

  <!-- Right sidebar -->
  <div
    class="right-sidebar right_sidebar_profile right-side-contact"
    id="middle1"
    :class="{ 'show-right-sidebar': showSidebar, 'hide-right-sidebar': !showSidebar }"
  >
    <div class="right-sidebar-wrap active">
      <div class="slimscroll">
        <perfect-scrollbar
          class="scroll-area"
          :settings="settings"
          @ps-scroll-y="scrollHanle"
        >
          <div
            class="left-chat-title d-flex justify-content-between align-items-center border-bottom-0"
          >
            <div class="fav-title mb-0">
              <h6>Group Info</h6>
            </div>
            <div class="contact-close_call text-end">
              <a
                href="javascript:;"
                class="close_profile close_profile4"
                @click="handleClick"
              >
                <span class="material-icons">close</span>
              </a>
            </div>
          </div>
          <group-right-sidetop></group-right-sidetop>
          <group-right-sidebar></group-right-sidebar>
          <div class="chat-message-grp chat-encrypt">
            <ul>
              <li>
                <a
                  href="javascript:;"
                  class="star-message-left"
                  @click="toggleSidebarTwo"
                >
                  <div class="stared-group">
                    <span class="star-message"> <i class="bx bxs-star"></i></span>
                    <h6>Starred Messages</h6>
                  </div>
                  <div class="count-group">
                    <span>10</span>
                    <i class="feather-chevron-right"></i>
                  </div>
                </a>
              </li>
              <li>
                <a
                  href="javascript:;"
                  data-bs-toggle="modal"
                  data-bs-target="#mute-notification"
                >
                  <div class="stared-group">
                    <span class="mute-message">
                      <i class="bx bx-microphone-off"></i
                    ></span>
                    <h6>Mute Notifications</h6>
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
                  data-bs-target="#disappearing-messages"
                >
                  <div class="stared-group">
                    <span class="disapper-message"> <i class="bx bx-time"></i></span>
                    <h6>Disappearing messages</h6>
                  </div>
                  <div class="count-group">
                    <i class="feather-chevron-right"></i>
                  </div>
                </a>
              </li>
              <li>
                <a href="javascript:;">
                  <div class="stared-group align-items-start">
                    <span class="block-message flex-shrink-0">
                      <i class="bx bx-lock-alt"></i
                    ></span>
                    <div class="encrypted-message">
                      <h6>Encryption</h6>
                      <p>Messages are end-to-end encrypted. Click to learnmore</p>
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
                  class="group-left-setting"
                  @click="toggleSidebarOne"
                >
                  <div class="stared-group">
                    <span class="group-setting-msg"> <i class="bx bx-cog"></i></span>
                    <h6>Group Setting</h6>
                  </div>
                  <div class="count-group">
                    <i class="feather-chevron-right"></i>
                  </div>
                </a>
              </li>
            </ul>
          </div>
          <group-participants></group-participants>
        </perfect-scrollbar>
      </div>
    </div>
  </div>
  <!-- Right sidebar -->

  <div
    class="right-sidebar right_side_star"
    :class="{
      'show-right-sidebar': showSidebarTwo,
      'hide-right-sidebar': !showSidebarTwo,
    }"
    id="middle2"
  >
    <group-star-message-right></group-star-message-right>
  </div>

  <div
    class="right-sidebar right_side_group"
    id="middle2"
    :class="{
      'show-right-sidebar': showSidebarOne,
      'hide-right-sidebar': !showSidebarOne,
    }"
  >
    <group-settings></group-settings>
  </div>
</template>

<script>
import { PerfectScrollbar } from "vue3-perfect-scrollbar";
import "vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css";
import { myClickHandler } from "./myFunctions.js";
import { Tooltip, Button } from "ant-design-vue";

export default {
  components: {
    PerfectScrollbar,
    "a-tooltip": Tooltip,
    "a-button": Button,
  },
  data() {
    return {
      settings: {
        suppressScrollX: true,
      },
      showSidebar: false,
      showSidebarOne: false,
      showSidebarTwo: false,
      emojGroupListVisible: false,
      chatVisible: false,
    };
  },
  methods: {
    scrollHanle(evt) {},
    handleClick() {
      myClickHandler();
    },
    toggleSidebar() {
      this.showSidebar = !this.showSidebar;
    },
    toggleSidebarOne() {
      this.showSidebarOne = !this.showSidebarOne;
      if (this.showSidebar && this.showSidebarOne) {
        this.showSidebar = false;
      }
    },
    toggleSidebarTwo() {
      this.showSidebarTwo = !this.showSidebarTwo;
      if (this.showSidebar && this.showSidebarTwo) {
        this.showSidebar = false;
      }
    },
    toggleEmojGroupList() {
      this.emojGroupListVisible = !this.emojGroupListVisible;
    },
    showChat() {
      this.chatVisible = true;
    },
    hideChat() {
      this.chatVisible = false;
    },
    handleLeftSidesClick() {
      if (window.innerWidth <= 767) {
        const sidebarGroup = document.getElementsByClassName("sidebar-group");
        const sidebarMenu = document.getElementsByClassName("sidebar-menu");

        for (let i = 0; i < sidebarGroup.length; i++) {
          sidebarGroup[i].classList.remove("hide-left-sidebar");
        }

        for (let i = 0; i < sidebarMenu.length; i++) {
          sidebarMenu[i].classList.remove("d-none");
        }
      }
    },
  },
  mounted() {
    var dreamProfileMenus = document.getElementsByClassName("dream_profile_menu");
    var chats = document.getElementsByClassName("chat");

    for (var i = 0; i < dreamProfileMenus.length; i++) {
      dreamProfileMenus[i].addEventListener("click", function () {
        if (window.innerWidth > 991 && window.innerWidth < 1201) {
          for (var j = 0; j < chats.length; j++) {
            if (
              !hasClass(chats[j], "right-side-contact") &&
              !hasClass(chats[j], "right_side_star")
            ) {
              chats[j].style.marginLeft = -chatBar + "px";
            }
          }
        }
        if (window.innerWidth < 992) {
          for (var k = 0; k < chats.length; k++) {
            if (
              !hasClass(chats[k], "right-side-contact") &&
              !hasClass(chats[k], "right_side_star")
            ) {
              chats[k].classList.add("hide-chatbar");
            }
          }
        }
      });
    }
    function hasClass(element, className) {
      return (" " + element.className + " ").indexOf(" " + className + " ") > -1;
    }

    if (document.getElementsByClassName("chat-page-group").length > 0) {
      var replyButtons = document.getElementsByClassName("reply-button");
      var replyContent = document.getElementsByClassName("reply-content")[0];
      var replyDiv = document.getElementsByClassName("reply-div")[0];
      var closeReplay = document.getElementsByClassName("close-replay")[0];

      closeReplay.onclick = function () {
        replyDiv.classList.remove("d-flex");
        replyDiv.classList.add("d-none");
      };

      for (var i = 0; i < replyButtons.length; i++) {
        replyButtons[i].addEventListener("click", handleButtonClick);
      }

      function handleButtonClick(event) {
        replyDiv.classList.add("d-flex");
        replyDiv.classList.remove("d-none");
        replyContent.innerHTML = "Thank you for your support";
      }
    }
  },
};
</script>

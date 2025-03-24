<template>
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
                      ><span><img src="@/assets/img/icon/play-01.svg" alt="image" /></span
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
                  <group-select-menu></group-select-menu>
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
                  <group-select-menu></group-select-menu>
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
                  <group-select-menu></group-select-menu>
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
</template>

<script>
import { PerfectScrollbar } from "vue3-perfect-scrollbar";
import "vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css";
export default {
  components: {
    PerfectScrollbar,
  },
  data() {
    return {
      settings: {
        suppressScrollX: true,
      },
    };
  },
  methods: {
    scrollHanle(evt) {},
  },
  mounted() {
    // Selecting elements using JavaScript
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
  },
};
</script>

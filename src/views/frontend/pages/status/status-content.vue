<template>
  <div class="user-status-group">
    <!-- Status-->
    <div class="user-stories-box">
      <div class="inner-popup">
        <div
          id="carouselIndicators"
          class="carousel slide slider"
          data-bs-ride="carousel"
        >
          <div class="view-status-list">
            <a
              href="javascript:;"
              data-bs-toggle="modal"
              data-bs-target="#view-user-status"
              ><i class="feather-eye"></i>25</a
            >
          </div>
          <div class="status-user-blk">
            <div class="user-details">
              <figure class="avatar ms-1">
                <img
                  src="@/assets/img/avatar/avatar-2.jpg"
                  class="rounded-circle"
                  alt="image"
                />
              </figure>
              <div class="user-online">
                <h5>My Status</h5>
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
</template>

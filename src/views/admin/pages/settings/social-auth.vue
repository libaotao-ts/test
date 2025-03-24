<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>
    <div class="page-wrapper profile-set-wrapper">
      <div class="content container-fluid system-set-wrapper">
        <settingsbreadcrumb :title="title" />
        <div class="row">
          <div class="col-md-4">
            <div class="system-set-wrrapper">
              <div class="system-load-time">
                <div class="system-set-logo d-flex align-items-center">
                  <span
                    ><img
                      src="@/assets/admin_img/icon/facebook.svg"
                      alt="Logo"
                      class="img-fluid"
                  /></span>
                  <h6>
                    <a href="javascript:;"> Facebook </a>
                  </h6>
                </div>
                <div class="social-connect">
                  <p>Connected</p>
                </div>
              </div>
              <p>
                Lorem ipsum dolor sit amet, consectetur elit, sed do eiusmod tempor
                incididunt
              </p>
              <div class="set-view d-flex align-items-center justify-content-between">
                <a
                  href="javascript:;"
                  class="btn btn-secondary"
                  data-bs-toggle="modal"
                  data-bs-target="#fac-cap"
                >
                  <i class="bx bx-wrench"></i> Connect Now</a
                >
                <div class="active-switch">
                  <label class="switch">
                    <input type="checkbox" checked="" />
                    <span class="sliders round"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="system-set-wrrapper">
              <div class="system-load-time">
                <div class="system-set-logo d-flex align-items-center">
                  <span
                    ><img src="@/assets/admin_img/icon/google.svg" alt="Logo" class="img-fluid"
                  /></span>
                  <h6>
                    <a href="javascript:;"> Google </a>
                  </h6>
                </div>
                <div class="social-connect dis-conect">
                  <p>Disconnect</p>
                </div>
              </div>
              <p>
                Lorem ipsum dolor sit amet, consectetur elit, sed do eiusmod tempor
                incididunt
              </p>
              <div class="set-view d-flex align-items-center justify-content-between">
                <a
                  href="javascript:;"
                  class="btn btn-secondary"
                  data-bs-toggle="modal"
                  data-bs-target="#goo-cap"
                >
                  <i class="bx bx-wrench"></i> Connect Now</a
                >
                <div class="active-switch">
                  <label class="switch">
                    <input type="checkbox" />
                    <span class="sliders round"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="system-set-wrrapper">
              <div class="system-load-time">
                <div class="system-set-logo d-flex align-items-center">
                  <span
                    ><img src="@/assets/admin_img/icon/apple.svg" alt="Logo" class="img-fluid"
                  /></span>
                  <h6>
                    <a href="javascript:;"> Apple </a>
                  </h6>
                </div>
                <div class="social-connect">
                  <p>Connected</p>
                </div>
              </div>
              <p>
                Lorem ipsum dolor sit amet, consectetur elit, sed do eiusmod tempor
                incididunt
              </p>
              <div class="set-view d-flex align-items-center justify-content-between">
                <a
                  href="javascript:;"
                  class="btn btn-secondary"
                  data-bs-toggle="modal"
                  data-bs-target="#goo-cap"
                >
                  <i class="bx bx-wrench"></i> Connect Now</a
                >
                <div class="active-switch">
                  <label class="switch">
                    <input type="checkbox" checked="" />
                    <span class="sliders round"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <social-model></social-model>
</template>
<script>
export default {
  data() {
    return {
      title: "Social Authentication",
    };
  },
};
</script>

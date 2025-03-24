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
                      src="@/assets/admin_img/icon/system-logo-01.svg"
                      alt="Logo"
                      class="img-fluid"
                  /></span>
                  <h6>
                    <a href="javascript:;"> Google Captcha </a>
                  </h6>
                </div>
                <div class="active-switch">
                  <label class="switch">
                    <input type="checkbox" checked="" />
                    <span class="sliders round"></span>
                  </label>
                </div>
              </div>
              <p>
                Lorem ipsum dolor sit amet, consectetur elit, sed do eiusmod tempor
                incididunt
              </p>
              <div class="set-view">
                <a
                  href="javascript:;"
                  class="btn btn-secondary"
                  data-bs-toggle="modal"
                  data-bs-target="#goog-cap"
                >
                  <i class="bx bx-wrench"></i> View Integration</a
                >
              </div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="system-set-wrrapper">
              <div class="system-load-time">
                <div class="system-set-logo d-flex align-items-center">
                  <span
                    ><img
                      src="@/assets/admin_img/icon/system-logo-02.svg"
                      alt="Logo"
                      class="img-fluid"
                  /></span>
                  <h6>
                    <a href="javascript:;"> Agora Settings </a>
                  </h6>
                </div>
                <div class="active-switch">
                  <label class="switch">
                    <input type="checkbox" checked="" />
                    <span class="sliders round"></span>
                  </label>
                </div>
              </div>
              <p>
                Lorem ipsum dolor sit amet, consectetur elit, sed do eiusmod tempor
                incididunt
              </p>
              <div class="set-view">
                <a
                  href="javascript:;"
                  class="btn btn-secondary"
                  data-bs-toggle="modal"
                  data-bs-target="#agora-cap"
                >
                  <i class="bx bx-wrench"></i> View Integration</a
                >
              </div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="system-set-wrrapper">
              <div class="system-load-time">
                <div class="system-set-logo d-flex align-items-center">
                  <span class="system-three"
                    ><img
                      src="@/assets/admin_img/icon/system-logo-03.svg"
                      alt="Logo"
                      class="img-fluid"
                  /></span>
                  <h6>
                    <a href="javascript:;"> Firebase Settings </a>
                  </h6>
                </div>
                <div class="active-switch">
                  <label class="switch">
                    <input type="checkbox" />
                    <span class="sliders round"></span>
                  </label>
                </div>
              </div>
              <p>
                Lorem ipsum dolor sit amet, consectetur elit, sed do eiusmod tempor
                incididunt
              </p>
              <div class="set-view">
                <a
                  href="javascript:;"
                  class="btn btn-secondary"
                  data-bs-toggle="modal"
                  data-bs-target="#fire-cap"
                >
                  <i class="bx bx-wrench"></i> View Integration</a
                >
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <system-model></system-model>
</template>
<script>
export default {
  data() {
    return {
      title: "System Setting",
    };
  },
};
</script>

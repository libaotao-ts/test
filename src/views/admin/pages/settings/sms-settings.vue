<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>
    <div class="page-wrapper profile-set-wrapper">
      <div class="content container-fluid system-set-wrapper">
        <settingsbreadcrumb :title="title" />
        <div class="row location-set">
          <div class="col-lg-4 col-sm-6 col-12 d-flex mb-3">
            <div class="nav-menus">
              <a href="javascript:;"><img src="@/assets/admin_img/nexmo.png" alt="img" /></a>
              <div class="settings-view">
                <a
                  href="javascript:;"
                  class="me-3 d-flex"
                  data-bs-toggle="modal"
                  data-bs-target="#nexmo"
                  ><i class="bx bx-cog"></i
                ></a>
                <div class="active-switch">
                  <label class="switch">
                    <input type="checkbox" checked="" />
                    <span class="sliders round"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
          <div class="col-lg-4 col-sm-6 col-12 d-flex mb-3">
            <div class="nav-menus">
              <img src="@/assets/admin_img/2-factor.png" alt="img" />
              <div class="settings-view">
                <a href="javascript:;" class="me-3 d-flex"><i class="bx bx-cog"></i></a>
                <div class="active-switch">
                  <label class="switch">
                    <input type="checkbox" checked="" />
                    <span class="sliders round"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
          <div class="col-lg-4 col-sm-6 col-12 d-flex mb-3">
            <div class="nav-menus">
              <img src="@/assets/admin_img/twilio.png" alt="img" />
              <div class="settings-view">
                <a href="javascript:;" class="me-3 d-flex"><i class="bx bx-cog"></i></a>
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
  <sms-model></sms-model>
</template>
<script>
export default {
  data() {
    return {
      title: "SMS Setting",
    };
  },
};
</script>

<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>
    <div class="page-wrapper profile-set-wrapper">
      <div class="content container-fluid system-set-wrapper">
        <settingsbreadcrumb :title="title" />
        <div class="row location-set">
          <div class="col-md-6 col-12 d-flex">
            <div class="nav-menus nav-store">
              <div class="system-set-logo store-logo d-flex align-items-center">
                <span
                  ><img src="@/assets/admin_img/icon/local.svg" alt="Logo" class="img-fluid"
                /></span>
                <h6>
                  <a href="javascript:;">
                    Local Storage
                  </a>
                </h6>
              </div>
              <div class="settings-view">
                <a href="javascript:;" class="me-3 d-flex store-set"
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
          <div class="col-md-6 col-12 d-flex">
            <div class="nav-menus nav-store mb-0">
              <div class="system-set-logo store-logo d-flex align-items-center">
                <span
                  ><img src="@/assets/admin_img/icon/aws.svg" alt="Logo" class="img-fluid"
                /></span>
                <h6>
                  <a href="javascript:;"> AWS </a>
                </h6>
              </div>
              <div class="settings-view">
                <a
                  href="javascript:;"
                  class="me-3 d-flex store-set"
                  data-bs-toggle="modal"
                  data-bs-target="#aws-cap"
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
        </div>
      </div>
    </div>
  </div>
  <storage-model></storage-model>
</template>
<script>
export default {
  data() {
    return {
      title: "Storage",
    };
  },
};
</script>

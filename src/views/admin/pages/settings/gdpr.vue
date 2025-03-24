<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>
    <div class="page-wrapper profile-set-wrapper">
      <div class="content container-fluid profile-set-content">
        <settingsbreadcrumb :title="title" />
        <div class="row">
          <div class="col-12">
            <div class="noti-header card">
              <div
                class="auth-set-content local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Cookies Position</h6>
                </div>
                <div class="drop-eng otp-custom customize-select">
                  <vue-select :options="Timegdrp" id="timegdpr" placeholder="Right" />
                </div>
              </div>
              <div
                class="auth-set-content local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Agree Button Text</h6>
                </div>
                <div class="drop-eng otp-custom customize-select">
                  <vue-select
                    :options="Buttongdrp"
                    id="buttongdpr"
                    placeholder="Select Button text"
                  />
                </div>
              </div>
              <div
                class="auth-set-content local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Decline Button Text</h6>
                </div>
                <div class="drop-eng otp-custom customize-select">
                  <vue-select
                    :options="Buttontextgdrp"
                    id="buttontextgdpr"
                    placeholder="Select Button text"
                  />
                </div>
              </div>
              <div
                class="auth-set-content local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Show Decline Button</h6>
                </div>
                <div class="active-switch">
                  <label class="switch">
                    <input type="checkbox" checked />
                    <span class="sliders round"></span>
                  </label>
                </div>
              </div>
              <div
                class="auth-set-content local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Link for Cookies Page</h6>
                </div>
                <div class="pass-login">
                  <input type="text" class="form-control" />
                </div>
              </div>
              <div class="auth-set-content local-wrapper d-flex justify-content-between">
                <div class="local-set-head">
                  <h6>Cookies Consent Text</h6>
                </div>
                <div>
                  <editor v-model="content" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import Editor from "@tinymce/tinymce-vue";
export default {
  components: {
    editor: Editor,
  },
  data() {
    return {
      content: "Description",
      title: "GDPR (Cookies)",
      Timegdrp: ["Right", "Left"],
      Buttongdrp: ["Select Button text", "Agree", "Ok"],
      Buttontextgdrp: ["Select Button text", "Decline", "Ok"],
    };
  },
};
</script>

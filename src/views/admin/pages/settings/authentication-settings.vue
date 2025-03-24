<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>
    <div class="page-wrapper profile-set-wrapper">
      <div class="content container-fluid profile-set-content">
        <div class="page-header">
          <div class="page-title">
            <h4>Authentication Setting</h4>
          </div>
        </div>
        <div class="row">
          <div class="col-12">
            <div class="noti-header card">
              <div
                class="auth-set-content local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Allow Registration</h6>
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
                  <h6>Verification Required</h6>
                </div>
                <div class="active-switch">
                  <label class="switch">
                    <input type="checkbox" />
                    <span class="sliders round"></span>
                  </label>
                </div>
              </div>
              <div
                class="auth-set-content local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Verification Expired</h6>
                </div>
                <div class="drop-eng otp-custom customize-select">
                  <vue-select :options="Minauth" id="minauth" placeholder="60 Mins" />
                </div>
              </div>
              <div
                class="auth-set-content local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Referral System</h6>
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
                  <h6>Login Type</h6>
                </div>
                <div class="drop-eng otp-custom customize-select">
                  <vue-select
                    :options="Mobileauth"
                    id="mobileauth"
                    placeholder="Mobile"
                  />
                </div>
              </div>
              <div
                class="auth-set-content local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Password</h6>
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
                  <h6>OTP System</h6>
                </div>
                <div class="active-switch">
                  <label class="switch">
                    <input type="checkbox" />
                    <span class="sliders round"></span>
                  </label>
                </div>
              </div>
              <div
                class="auth-set-content local-wrapper d-flex align-items-center justify-content-between mb-0"
              >
                <div class="local-set-head">
                  <h6>OTP Type</h6>
                </div>
                <div class="drop-eng otp-custom customize-select">
                  <vue-select :options="Timeauth" id="timeauth" placeholder="SMS OTP" />
                </div>
              </div>
            </div>

            <div class="acc-submit wrapp-set-system">
              <a href="javascript:;" class="btn btn-secondary">Cancel</a>
              <a href="javascript:;" class="btn btn-primary">Save Changes</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  data() {
    return {
      title: "Authentication Setting",
      Timeauth: ["SMS OTP", "Email OTP"],
      Minauth: ["60 Mins", "30 Mins", "15 Mins"],
      Mobileauth: ["Mobile", "Email"],
    };
  },
};
</script>

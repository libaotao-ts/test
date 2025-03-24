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
                class="noti-wrapper local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>OTP Type</h6>
                  <p>Your can configure the type</p>
                </div>
                <div class="drop-eng otp-custom customize-select">
                  <vue-select :options="Smsotp" id="smsotp" placeholder="SMS" />
                </div>
              </div>
              <div
                class="noti-wrapper local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>OTP Digit Limit</h6>
                  <p>Select size of the format</p>
                </div>
                <div class="drop-eng otp-custom customize-select">
                  <vue-select :options="Otpnumber" id="otpnumber" placeholder="4" />
                </div>
              </div>
              <div
                class="noti-wrapper local-wrapper mb-0 d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>OTP Expire Time</h6>
                  <p>Select expire time of OTP</p>
                </div>
                <div class="drop-eng otp-custom customize-select">
                  <vue-select :options="Timeopt" id="timeotp" placeholder="5 Mins" />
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
      title: "OTP Setting",
      Otpnumber: ["4", "5", "6"],
      Timeopt: ["5 Mins", "10 Mins", "15 Mins"],
      Smsotp: ["SMS", "Mail"],
    };
  },
};
</script>

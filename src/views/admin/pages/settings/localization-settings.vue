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
                  <h6>Language</h6>
                  <p>Select Language of the Website</p>
                </div>
                <div class="drop-eng customize-select">
                  <vue-select
                    :options="Languagesettings"
                    id="languagesettings"
                    placeholder="English"
                  />
                </div>
              </div>
              <div
                class="noti-wrapper local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Language Switcher</h6>
                  <p>To Display in all the pages</p>
                </div>
                <div class="active-switch">
                  <label class="switch">
                    <input type="checkbox" checked />
                    <span class="sliders round"></span>
                  </label>
                </div>
              </div>
              <div
                class="noti-wrapper local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Time Zone</h6>
                  <p>Select Time zone in website</p>
                </div>
                <div class="drop-eng customize-select">
                  <vue-select
                    :options="Timesettings"
                    id="timesettings"
                    placeholder="Calcutta (+5:30)"
                  />
                </div>
              </div>
              <div
                class="noti-wrapper local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Date Format</h6>
                  <p>Select date format to display in website</p>
                </div>
                <div class="drop-eng customize-select">
                  <vue-select
                    :options="Monthsettings"
                    id="monthsettings"
                    placeholder="09 Aug 2023"
                  />
                </div>
              </div>
              <div
                class="noti-wrapper local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Time Format</h6>
                  <p>Select time format to display in website</p>
                </div>
                <div class="drop-eng customize-select">
                  <vue-select
                    :options="Hoursettings"
                    id="hoursettings"
                    placeholder="12 Hours"
                  />
                </div>
              </div>
              <div
                class="noti-wrapper local-wrapper d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Financial Year</h6>
                  <p>Select year for finance</p>
                </div>
                <div class="drop-eng customize-select">
                  <vue-select
                    :options="Yearsettings"
                    id="yearsettings"
                    placeholder="2024"
                  />
                </div>
              </div>
              <div
                class="noti-wrapper local-wrapper mb-0 d-flex align-items-center justify-content-between"
              >
                <div class="local-set-head">
                  <h6>Starting Month</h6>
                  <p>Select year for finance</p>
                </div>
                <div class="drop-eng customize-select">
                  <vue-select
                    :options="Month1settings"
                    id="month1settings"
                    placeholder="January"
                  />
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
      title: "Localization Setting",
      Languagesettings: ["English", "Arabic", "Chinese"],
      Timesettings: ["Calcutta (+5:30)", "Beirut (+2:00)"],
      Monthsettings: ["09 Aug 2023", "May 10 2023"],
      Hoursettings: ["12 Hours", "24 Hours"],
      Yearsettings: ["2024", "2023", "2022"],
      Month1settings: ["January", "February", "March"],
    };
  },
};
</script>

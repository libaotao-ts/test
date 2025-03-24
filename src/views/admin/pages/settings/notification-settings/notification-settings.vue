<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>
    <div class="page-wrapper profile-set-wrapper">
      <div class="content container-fluid profile-set-content">
        <settingsbreadcrumb :title="title" />
        <div class="row">
          <div class="col-12">
            <notification-top></notification-top>

            <general-notification></general-notification>

            <div class="acc-submit">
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
      title: "Notification Setting",
    };
  },
};
</script>

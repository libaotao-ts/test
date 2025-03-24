<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>
    <div class="page-wrapper profile-set-wrapper">
      <div class="content container-fluid profile-set-content">
        <settingsbreadcrumb :title="title" />
        <div class="row">
          <div class="col-md-12 d-flex profile-card">
            <!-- Company Information -->
            <company-information></company-information>
            <!-- /Company Information -->
          </div>

          <company-image></company-image>

          <company-address></company-address>

          <div class="acc-submit">
            <a href="javascript:;" class="btn btn-secondary">Cancel</a>
            <a href="javascript:;" class="btn btn-primary">Save Changes</a>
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
      title: "Website Setting",
    };
  },
};
</script>

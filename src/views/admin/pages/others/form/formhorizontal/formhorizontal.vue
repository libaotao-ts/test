<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>

    <!-- Page Wrapper -->
    <div class="page-wrapper profile-set-wrapper">
      <div class="content container-fluid profile-set-content">
        <div class="page-header">
          <div class="content-page-header">
            <h4>Horizontal Form</h4>
          </div>
        </div>
        <div class="row">
          <div class="col-xl-6 d-flex">
            <div class="card flex-fill">
              <div class="card-header">
                <h4 class="card-title">Basic Form</h4>
              </div>
              <basicform />
            </div>
          </div>
          <div class="col-xl-6 d-flex">
            <div class="card flex-fill">
              <div class="card-header">
                <h4 class="card-title">Address Form</h4>
              </div>
              <addressform />
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col-md-12">
            <div class="card">
              <div class="card-header">
                <h4 class="card-title">Two Column Horizontal Form</h4>
              </div>

              <personalinformation />
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col-md-12">
            <div class="card">
              <div class="card-header">
                <h4 class="card-title">Two Column Horizontal Form</h4>
              </div>
              <personaldetail />
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- /Main Wrapper -->
  </div>
  <!-- /Main Wrapper -->
</template>

<script>
export default {
  data() {
    return {
      title: "Horizontal Form",
    };
  },
  mounted() {},
};
</script>

<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>

    <!-- Page Wrapper -->
    <div class="page-wrapper profile-set-wrapper">
      <div class="content container-fluid profile-set-content">
        <div class="page-header">
          <div class="page-title">
            <h4>Basic Inputs</h4>
          </div>
        </div>
        <div class="row">
          <div class="col-sm-12">
            <inputsize />
            <div class="card">
              <div class="card-header">
                <h5 class="card-title">Input Sizes</h5>
              </div>
              <div class="card-body">
                <b-form action="javascript:;">
                  <div class="form-group row">
                    <label class="col-form-label col-md-2">Large Input</label>
                    <div class="col-md-10">
                      <b-form-input
                        type="text"
                        class="form-control form-control-lg mb-3"
                        placeholder=".form-control-lg"
                      ></b-form-input>
                    </div>
                  </div>
                  <div class="form-group row">
                    <label class="col-form-label col-md-2">Default Input</label>
                    <div class="col-md-10">
                      <b-form-input
                        type="text"
                        class="form-control mb-3"
                        placeholder=".form-control"
                      ></b-form-input>
                    </div>
                  </div>
                  <div class="form-group mb-0 row">
                    <label class="col-form-label col-md-2">Small Input</label>
                    <div class="col-md-10">
                      <input
                        type="text"
                        class="form-control form-control-sm-bd"
                        placeholder=".form-control-sm"
                      />
                    </div>
                  </div>
                </b-form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- /Page Wrapper -->
  </div>
  <!-- /Main Wrapper -->
</template>
<script>
export default {
  data() {
    return {
      title: "Basic Inputs",
    };
  },
  mounted() {},
};
</script>

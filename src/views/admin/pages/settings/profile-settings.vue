<template>
  <div class="main-wrapper">
    <admin-header></admin-header>
    <admin-sidebar></admin-sidebar>
    <div class="page-wrapper profile-set-wrapper">
      <div class="content container-fluid profile-set-content">
        <settingsbreadcrumb :title="title" />
        <div class="row">
          <div class="col-md-12 d-flex profile-card">
            <!-- Profile Pic -->
            <div class="card card-table flex-fill card-details">
              <div class="profile-photo-wrapper d-flex align-items-center">
                <div class="profile-photo">
                  <p>Profile Photo</p>
                </div>
                <div class="profile-content">
                  <div class="profile-upload">
                    <span
                      ><img
                        src="@/assets/admin_img/icon/upload.svg"
                        class="img-fluid"
                        alt="Upload"
                    /></span>
                    Upload Photo
                    <input type="file" />
                  </div>
                  <p>
                    For better preview recommended size is 450px x 450px. Max size 5mb.
                  </p>
                </div>
              </div>
            </div>
            <!-- /Profile Pic -->
          </div>

          <div class="col-md-12 d-flex profile-card">
            <!-- Personal Information -->
            <div class="card card-table flex-fill card-details person-info">
              <div class="person-profile">
                <h4>Personal Information</h4>
              </div>
              <div class="row">
                <div class="col-md-4 col-sm-6">
                  <div class="inform-content">
                    <label>First Name</label>
                    <input type="text" class="form-control" />
                  </div>
                </div>
                <div class="col-md-4 col-sm-6">
                  <div class="inform-content">
                    <label>Last Name</label>
                    <input type="text" class="form-control" />
                  </div>
                </div>
                <div class="col-md-4 col-sm-6">
                  <div class="inform-content">
                    <label>User Name</label>
                    <input type="text" class="form-control" />
                  </div>
                </div>
                <div class="col-md-4 col-sm-6">
                  <div class="inform-content">
                    <label>Email Address</label>
                    <input type="email" class="form-control" />
                  </div>
                </div>
                <div class="col-md-4 col-sm-6">
                  <div class="inform-content">
                    <label>Phone Number</label>
                    <input type="text" class="form-control" />
                  </div>
                </div>
              </div>
            </div>
            <!-- /Personal Information -->
          </div>

          <div class="col-md-12 d-flex profile-card">
            <!-- Address Details -->
            <div class="card card-table flex-fill card-details person-info add-details">
              <div class="person-profile">
                <h4>Address Details</h4>
              </div>
              <div class="row">
                <div class="col-md-12">
                  <div class="inform-content">
                    <label>Address</label>
                    <input type="text" class="form-control" />
                  </div>
                </div>
                <div class="col-md-3 col-sm-6">
                  <div class="inform-content">
                    <label>Country</label>
                    <input type="text" class="form-control" />
                  </div>
                </div>
                <div class="col-md-3 col-sm-6">
                  <div class="inform-content">
                    <label>State / Province</label>
                    <input type="text" class="form-control" />
                  </div>
                </div>
                <div class="col-md-3 col-sm-6">
                  <div class="inform-content">
                    <label>City</label>
                    <input type="text" class="form-control" />
                  </div>
                </div>
                <div class="col-md-3 col-sm-6">
                  <div class="inform-content">
                    <label>Postal Code</label>
                    <input type="text" class="form-control" />
                  </div>
                </div>
              </div>
            </div>
            <!-- /Address Details -->
          </div>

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
      title: "Profile Setting",
    };
  },
};
</script>

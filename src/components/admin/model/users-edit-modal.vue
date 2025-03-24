<template>
  <!-- Edit Users   -->
  <div class="modal fade" id="edit-users">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Edit Users</h5>
          <button type="button" class="close" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <div class="user-profiles-group mb-4">
            <div class="profile-cover text-center">
              <label class="profile-cover-avatar" for="edit_avatar_upload">
                <img
                  class="avatar-img"
                  src="@/assets/admin_img/profiles/avatar-02.jpg"
                  alt="Profile Image"
                />
                <input type="file" id="edit_avatar_upload" />
                <span class="avatar-edit">
                  <i class="bx bx-camera"></i>
                </span>
              </label>
            </div>
            <form>
              <div class="row">
                <div class="col-md-6">
                  <div class="pass-login">
                    <label class="form-label"
                      >First Name <span class="dark-red">*</span></label
                    >
                    <input type="text" class="form-control" value="Alexandar" />
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="pass-login">
                    <label class="form-label"
                      >Last Name <span class="dark-red">*</span></label
                    >
                    <input type="text" class="form-control" value=" Manuel" />
                  </div>
                </div>
                <div class="col-md-12">
                  <div class="pass-login">
                    <label class="form-label"
                      >Email Addess <span class="dark-red">*</span></label
                    >
                    <input
                      type="email"
                      class="form-control"
                      value=" alexander@example.com"
                    />
                  </div>
                </div>
                <div class="col-md-12">
                  <div class="pass-login">
                    <label class="form-label"
                      >Phone Number <span class="dark-red">*</span></label
                    >
                    <vue-tel-input
                      :defaultCountry="'US'"
                      mode="international"
                      class="form-control form-control-lg group_formcontrol"
                      value="602-555-0119"
                      type="text"
                    />
                  </div>
                </div>
                <div class="col-md-12">
                  <div class="pass-login">
                    <label class="form-label">Country</label>
                    <vue-select
                      :options="Usercounty1"
                      id="usercountry1"
                      placeholder="Select Country"
                    />
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div class="mute-chat-btn">
            <a class="btn btn-primary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-check me-1"></i>Add User
            </a>
            <a class="btn btn-secondary" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x me-1"></i>Cancel
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Edit Users   -->
</template>

<script>
export default {
  data() {
    return {
      Usercounty1: ["Select Country", "America"],
    };
  },
};
</script>

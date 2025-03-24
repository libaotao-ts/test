<template>
  <!-- Google Captcha  -->
  <div class="modal fade custom-modal verify-modal" id="php-mail">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content Set-google-capt">
        <div class="captcha-header d-flex align-items-center justify-content-between">
          <div class="email-group">
            <h4>PHP EMail</h4>
            <div class="active-switch me-2">
              <label class="switch">
                <input type="checkbox" checked="" />
                <span class="sliders round"></span>
              </label>
            </div>
          </div>
          <span>
            <a href="javascript:;" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x"></i>
            </a>
          </span>
        </div>
        <div class="modaled-body">
          <form action="#">
            <label>From Email Address <span> * </span></label>
            <input type="text" class="form-control" />
            <label>Email Password <span> * </span></label>
            <input type="text" class="form-control" />
            <label>From Name <span> * </span></label>
            <input type="text" class="form-control" />
          </form>
        </div>
        <div class="acc-submited">
          <a href="javascript:;" class="btn btn-primary">Submit</a>
          <a href="javascript:;" class="btn btn-secondary">Cancel</a>
        </div>
      </div>
    </div>
  </div>
  <!-- /Google Captcha  -->

  <!-- Agora Captcha  -->
  <div class="modal fade custom-modal verify-modal" id="smtp">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content Set-google-capt">
        <div class="captcha-header d-flex align-items-center justify-content-between">
          <div class="email-group">
            <h4>SMTP</h4>
            <div class="active-switch me-2">
              <label class="switch">
                <input type="checkbox" checked="" />
                <span class="sliders round"></span>
              </label>
            </div>
          </div>
          <span>
            <a href="javascript:;" data-bs-dismiss="modal" aria-label="Close">
              <i class="feather-x"></i>
            </a>
          </span>
        </div>
        <div class="modaled-body">
          <form action="#">
            <label>From Email Address <span> * </span></label>
            <input type="text" class="form-control" />
            <label>Email Password <span> * </span></label>
            <input type="text" class="form-control" />
            <label>Host <span> * </span></label>
            <input type="text" class="form-control" />
            <label>Port <span> * </span></label>
            <input type="text" class="form-control" />
          </form>
        </div>
        <div class="acc-submited">
          <a href="" class="btn btn-primary">Save Changes</a>
          <a href="" class="btn btn-secondary">Cancel</a>
        </div>
      </div>
    </div>
  </div>
  <!-- /Agora Captcha  -->

  <!-- Agora Captcha  -->
  <div class="modal fade custom-modal verify-modal" id="app-cap">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content Set-google-capt">
        <div class="captcha-header d-flex align-items-center justify-content-between">
          <h4>Apple Login Settings</h4>
          <span>
            <a href="">
              <i class="feather-x"></i>
            </a>
          </span>
        </div>
        <div class="modaled-body">
          <form action="#">
            <label>Client ID <span> * </span></label>
            <input type="text" class="form-control" />
            <label>Consumer Secret (Secret Key) <span> * </span></label>
            <input type="text" class="form-control" />
            <label>Login Redirect URL <span> * </span></label>
            <input type="text" class="form-control" />
          </form>
        </div>
        <div class="acc-submited">
          <a href="" class="btn btn-primary">Save Changes</a>
          <a href="" class="btn btn-secondary">Cancel</a>
        </div>
      </div>
    </div>
  </div>
  <!-- /Agora Captcha  -->
</template>

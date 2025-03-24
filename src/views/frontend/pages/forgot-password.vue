<template>
  <!-- Main Wrapper -->
  <div class="main-wrapper register-surv">
    <div class="container-fluid">
      <div class="login-wrapper">
        <header class="logo-header">
          <router-link to="/" class="logo-brand">
            <img
              src="@/assets/img/login-logo.png"
              alt="Logo"
              class="img-fluid logo-dark"
            />
            <h5>DREAMSCHAT</h5>
          </router-link>
        </header>
        <div class="login-inbox">
          <div class="log-auth">
            <div class="login-auth-wrap">
              <div class="login-content-head">
                <h3>Forgot Password</h3>
                <p>
                  Enter your email or phone number and we will send you a otp to reset
                  your password.
                </p>
              </div>
            </div>
            <form @submit.prevent="submitForm">
              <div class="form-group">
                <label class="form-label">Email or Phone Number <span>*</span></label>
                <vue-tel-input
                  mode="international"
                  class="form-control form-control-lg group_formcontrol"
                  id="phone"
                  name="phone"
                  type="text"
                  placeholder="(256) 789-6253"
                  :defaultCountry="'US'"
                ></vue-tel-input>
              </div>
              <button
                to="reset-password"
                class="btn btn-primary w-100 btn-size justify-content-center"
              >
                Reset Password
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Main Wrapper -->
</template>

<script>
export default {
  methods: {
    submitForm() {
      this.$router.push("/reset-password");
    },
  },
};
</script>

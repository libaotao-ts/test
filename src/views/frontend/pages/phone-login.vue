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
                <h3>Login</h3>
                <p>Hi Welcome Back</p>
              </div>
              <div class="phone-login">
                <span>
                  Sign in with
                  <router-link to="/"> Email Address </router-link>
                </span>
              </div>
            </div>
            <form @submit.prevent="submitForm">
              <div class="form-group">
                <label class="form-label">Phone Number <span>*</span></label>
                <vue-tel-input
                  :defaultCountry="'US'"
                  mode="international"
                  class="form-control form-control-lg group_formcontrol"
                  value="602-555-0119"
                  type="text"
                  id="phone"
                  name="phone"
                />
              </div>
              <div class="form-group">
                <label class="form-label">Password <span>*</span></label>
                <div class="pass-group">
                  <input
                    v-if="showPassword"
                    type="text"
                    class="form-control pass-input"
                    v-model="password"
                    placeholder="**********"
                  />
                  <input
                    v-else
                    type="password"
                    class="form-control pass-input"
                    placeholder="**********"
                    v-model="password"
                  />
                  <span
                    class="toggle-password"
                    @click="toggleShow"
                    :class="{
                      'fas fa-eye': showPassword,
                      'fas fa-eye-slash': !showPassword,
                    }"
                  ></span>
                </div>
              </div>
              <div
                class="form-group form-remember d-flex align-items-center justify-content-between"
              >
                <div
                  class="form-check d-flex align-items-center justify-content-start ps-0"
                >
                  <label class="custom-check mt-0 mb-0">
                    <span class="remember-me">Remember Me</span>
                    <input type="checkbox" name="remeber" />
                    <span class="checkmark"></span>
                  </label>
                </div>
                <span class="forget-pass">
                  <router-link to="forgot-password"> Forgot Password </router-link>
                </span>
              </div>
              <button
                type="submit"
                class="btn btn-primary w-100 btn-size justify-content-center"
              >
                Login
              </button>
              <div class="login-or">
                <span class="span-or-log">or Login With</span>
              </div>
              <div class="form-group mb-0">
                <ul class="social-login d-flex align-items-center">
                  <li class="text-center">
                    <a
                      href="javascript:void(0)"
                      class="d-flex align-items-center justify-content-center"
                    >
                      <img
                        src="@/assets/img/icons/google.svg"
                        class="img-fluid"
                        alt="Google"
                      />
                      <span>Google</span>
                    </a>
                  </li>
                  <li class="text-center">
                    <a
                      href="javascript:void(0)"
                      class="d-flex align-items-center justify-content-center"
                    >
                      <img
                        src="@/assets/img/icons/facebook.svg"
                        class="img-fluid"
                        alt="Facebook"
                      />
                      <span>Facebook</span>
                    </a>
                  </li>
                  <li class="text-center">
                    <a
                      href="javascript:void(0)"
                      class="d-flex align-items-center justify-content-center"
                    >
                      <img
                        src="@/assets/img/icons/apple.svg"
                        class="img-fluid"
                        alt="Apple"
                      />
                      <span>Apple</span>
                    </a>
                  </li>
                </ul>
              </div>
              <div class="bottom-text text-center">
                <p>
                  Don’t have account? <router-link to="register">Sign up!</router-link>
                </p>
              </div>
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
  data() {
    return {
      showPassword: false,
      password: null,
    };
  },
  computed: {
    buttonLabel() {
      return this.showPassword ? "Hide" : "Show";
    },
  },
  methods: {
    toggleShow() {
      this.showPassword = !this.showPassword;
    },
    submitForm() {
      this.$router.push("/");
    },
  },
};
</script>

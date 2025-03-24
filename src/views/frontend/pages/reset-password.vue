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
                <h3>Reset Password</h3>
                <p>Your new password must be different from previous used passwords.</p>
              </div>
            </div>
            <form @submit.prevent="submitForm">
              <div class="form-group">
                <label class="form-label"> New Password <span>*</span></label>
                <div class="pass-group" id="passwordInput">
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
                      'feather-eye': showPassword,
                      'feather-eye-off': !showPassword,
                    }"
                  ></span>
                </div>
                <div class="password-strength" id="passwordStrength">
                  <span id="poor"></span>
                  <span id="weak"></span>
                  <span id="strong"></span>
                  <span id="heavy"></span>
                </div>
                <div id="passwordInfo"></div>
              </div>
              <div class="form-group reset-group">
                <label class="form-label">Confirm Password <span>*</span></label>
                <div class="pass-group">
                  <input
                    v-if="showPassword1"
                    type="text"
                    class="form-control pass-input"
                    v-model="password1"
                    placeholder="**********"
                  />
                  <input
                    v-else
                    type="password"
                    class="form-control pass-input"
                    placeholder="**********"
                    v-model="password1"
                  />
                  <span
                    class="toggle-password"
                    @click="toggleShow1"
                    :class="{
                      'feather-eye': showPassword1,
                      'feather-eye-off': !showPassword1,
                    }"
                  ></span>
                </div>
              </div>
              <router-link
                to="reset-password-success"
                class="btn btn-primary w-100 btn-size justify-content-center"
                >Save Changes</router-link
              >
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
      showPassword1: false,
      password1: null,
    };
  },
  computed: {
    buttonLabel() {
      return this.showPassword ? "Hide" : "Show";
    },
    buttonLabel1() {
      return this.showPassword1 ? "Hide" : "Show";
    },
  },
  methods: {
    toggleShow() {
      this.showPassword = !this.showPassword;
    },
    toggleShow1() {
      this.showPassword1 = !this.showPassword1;
    },
    submitForm() {
      this.$router.push("/");
    },
  },
  mounted() {
    if (document.getElementById("passwordInput")) {
      let passwordInput = document
        .getElementById("passwordInput")
        .getElementsByTagName("input")[0];
      let passwordStrength = document.getElementById("passwordStrength");
      let poor = document.getElementById("poor");
      let weak = document.getElementById("weak");
      let strong = document.getElementById("strong");
      let heavy = document.getElementById("heavy");
      let passwordInfo = document.getElementById("passwordInfo");
      let passcheck = document.getElementsByClassName("pass-checked")[0];

      let poorRegExp = /[a-z]/;
      let weakRegExp = /(?=.*?[0-9])/;
      let strongRegExp = /(?=.*?[#?!@$%^&*-])/;

      let whitespaceRegExp = /^$|\s+/;

      passwordInput.oninput = function () {
        let passwordValue = passwordInput.value;
        let passwordLength = passwordValue.length;
        let poorPassword = passwordValue.match(poorRegExp);
        let weakPassword = passwordValue.match(weakRegExp);
        let strongPassword = passwordValue.match(strongRegExp);
        let whitespace = passwordValue.match(whitespaceRegExp);
        if (passwordValue !== "") {
          passwordStrength.style.display = "block";
          passwordStrength.style.display = "flex";
          passwordInfo.style.display = "block";
          passwordInfo.style.color = "black";
          if (whitespace) {
            passwordInfo.textContent = "whitespaces are not allowed";
          } else {
            poorPasswordStrength(
              passwordLength,
              poorPassword,
              weakPassword,
              strongPassword
            );
            weakPasswordStrength(
              passwordLength,
              poorPassword,
              weakPassword,
              strongPassword
            );
            strongPasswordStrength(
              passwordLength,
              poorPassword,
              weakPassword,
              strongPassword
            );
            heavyPasswordStrength(
              passwordLength,
              poorPassword,
              weakPassword,
              strongPassword
            );
          }
        } else {
          passwordInfo.style.display = "none";
          passwordStrength.classList.remove("poor-active");
          passwordStrength.classList.remove("avg-active");
          passwordStrength.classList.remove("strong-active");
          passwordStrength.classList.remove("heavy-active");
        }
      };

      function poorPasswordStrength(
        passwordLength,
        poorPassword,
        weakPassword,
        strongPassword
      ) {
        if (passwordLength < 8) {
          poor.classList.add("active");
          passwordStrength.classList.add("poor-active");
          passwordStrength.classList.remove("avg-active");
          passwordStrength.classList.remove("strong-active");
          passwordStrength.classList.remove("heavy-active");
          passwordInfo.style.display = "block";
          passwordInfo.style.color = "#FF0000";
        }
      }

      function weakPasswordStrength(
        passwordLength,
        poorPassword,
        weakPassword,
        strongPassword
      ) {
        if (passwordLength >= 8 && (poorPassword || weakPassword || strongPassword)) {
          weak.classList.add("active");
          passwordStrength.classList.remove("poor-active");
          passwordStrength.classList.add("avg-active");
          passwordStrength.classList.remove("strong-active");
          passwordStrength.classList.remove("heavy-active");
          passwordInfo.style.display = "block";
          passwordInfo.style.color = "#FFB54A";
        } else {
          weak.classList.remove("active");
        }
      }

      function strongPasswordStrength(
        passwordLength,
        poorPassword,
        weakPassword,
        strongPassword
      ) {
        if (passwordLength >= 8 && poorPassword && (weakPassword || strongPassword)) {
          strong.classList.add("active");
          passwordStrength.classList.remove("avg-active");
          passwordStrength.classList.remove("poor-active");
          passwordStrength.classList.add("strong-active");
          passwordStrength.classList.remove("heavy-active");
          passwordInfo.style.color = "#1D9CFD";
        } else {
          strong.classList.remove("active");
        }
      }

      function heavyPasswordStrength(
        passwordLength,
        poorPassword,
        weakPassword,
        strongPassword
      ) {
        if (passwordLength >= 8 && poorPassword && weakPassword && strongPassword) {
          heavy.classList.add("active");
          passwordStrength.classList.remove("poor-active");
          passwordStrength.classList.remove("avg-active");
          passwordStrength.classList.remove("strong-active");
          passwordStrength.classList.add("heavy-active");
          passwordInfo.style.color = "#159F46";
        } else {
          heavy.classList.remove("active");
        }
      }
    }
  },
};
</script>

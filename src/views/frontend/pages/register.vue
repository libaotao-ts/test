<template>
  <!-- Main Wrapper -->
  <div class="main-wrapper register-surv">
    <div class="content-field d-flex align-items-center w-100 p-0">
      <div class="login-group-left">
        <div class="login-wrapper register-wrapper">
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
            <div class="log-auth register-auth">
              <div class="login-auth-wrap">
                <div class="login-content-head">
                  <h3>Sign Up</h3>
                </div>
              </div>
              <Form
                class="sign up"
                @submit="onSubmit"
                :validation-schema="schema"
                v-slot="{ errors }"
              >
                <div class="row">
                  <div class="col-sm-6">
                    <div class="form-group">
                      <label class="form-label">First Name <span>*</span></label>
                      <input type="text" class="form-control" />
                    </div>
                  </div>
                  <div class="col-sm-6">
                    <div class="form-group">
                      <label class="form-label">Last Name <span>*</span></label>
                      <input type="text" class="form-control" />
                    </div>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Email Address <span>*</span></label>
                  <Field
                    name="email"
                    type="text"
                    class="form-control mt-2"
                    :class="{ 'is-invalid': errors.email }"
                  />
                  <div class="invalid-feedback">{{ errors.email }}</div>
                  <div class="emailshow text-danger" id="email"></div>
                </div>
                <div class="form-group">
                  <label class="form-label">Phone Number <span>*</span></label>
                  <vue-tel-input
                    mode="international"
                    class="form-control form-control-lg group_formcontrol"
                    id="phone"
                    name="phone"
                    type="text"
                    :defaultCountry="'US'"
                    value="(256) 789-6253"
                  ></vue-tel-input>
                </div>
                <div class="form-group">
                  <label class="form-label">User Name <span>*</span></label>
                  <input type="text" class="form-control" />
                </div>
                <div class="form-group">
                  <label class="form-label">Password <span>*</span></label>
                  <div class="pass-group" id="passwordInput">
                    <Field
                      name="password"
                      :type="showPassword ? 'text' : 'password'"
                      class="form-control pass-input mt-2"
                      :class="{ 'is-invalid': errors.password }"
                    />
                    <span @click="toggleShow" class="toggle-password">
                      <i
                        :class="{
                          'fas fa-eye': showPassword,
                          'fas fa-eye-slash': !showPassword,
                        }"
                      ></i>
                    </span>
                    <div class="invalid-feedback">{{ errors.password }}</div>
                    <div class="emailshow text-danger" id="password"></div>
                  </div>
                  <div
                    class="password-strength"
                    :class="{ active: infoColor }"
                    id="passwordStrength"
                    :style="{ color: infoColor }"
                  >
                    <span id="poor" :class="{ active: isPoor }"></span>
                    <span id="weak" :class="{ active: isWeak }"></span>
                    <span id="strong" :class="{ active: isStrong }"></span>
                    <span id="heavy" :class="{ active: isHeavy }"></span>
                  </div>
                  <div id="passwordInfo" :style="{ color: infoColor }">
                    {{ infoText }}
                  </div>
                </div>
                <div
                  class="form-group form-remember d-flex align-items-center justify-content-between"
                >
                  <div
                    class="form-check d-flex align-items-center justify-content-start ps-0"
                  >
                    <label class="custom-check mt-0 mb-0">
                      <span class="remember-me"
                        >I Agree to Terms of Use and Privacy Policy</span
                      >
                      <input type="checkbox" name="remeber" />
                      <span class="checkmark"></span>
                    </label>
                  </div>
                </div>
                <button
                  type="submit"
                  class="btn btn-primary w-100 btn-size justify-content-center"
                >
                  Sign Up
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
                    Already Have An Account?
                    <router-link to="/">Login</router-link>
                  </p>
                </div>
              </Form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- /Main Wrapper -->
</template>

<script>
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import { router } from "@/router";
import VueRouter from "vue-router";
export default {
  data() {
    return {
      showPassword: false,
      password: null,
      infoColor: "",
      isPoor: "",
      isWeak: "",
      isStrong: "",
      isHeavy: "",
      infoText: "",
      emailError: "",
      passwordError: "",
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
  components: {
    Form,
    Field,
  },
  setup() {
    const schema = Yup.object().shape({
      email: Yup.string().required("Email is required").email("Email is invalid"),
      password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),
    });
    const onSubmit = (values) => {
      if (values.password === values.password) {
        let Rawdata = localStorage.getItem("storedData");
        let Pdata = [];
        Pdata = JSON.parse(Rawdata);
        const Eresult = Pdata.find(({ email }) => email == values.email);
        if (Eresult) {
          document.getElementById("email").innerHTML = "This email are already exist";
        } else {
          Pdata.push(values);
          const jsonData = JSON.stringify(Pdata);
          router.push("/");
          localStorage.setItem("storedData", jsonData);
        }
      } else {
        document.getElementById("password").innerHTML = "Password not matching";
      }
    };
    return {
      schema,
      onSubmit,
    };
  },
};
</script>

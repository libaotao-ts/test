<template>
  <div class="login-form">
    <div class="main-wrapper register-surv">
      <div class="container-fluid">
        <div class="login-wrapper">
          <header class="logo-header">
            <router-link to="/admin-template/admin-index" class="logo-brand">
              <img
                src="@/assets/admin_img/admin-logo.png"
                alt="Logo"
                class="img-fluid logo-dark"
              />
            </router-link>
          </header>
          <div class="login-inbox admin-login">
            <div class="log-auth">
              <div class="login-auth-wrap">
                <div class="login-content-head">
                  <h3>Login</h3>
                </div>
              </div>
              <Form @submit="onSubmit" :validation-schema="schema" v-slot="{ errors }">
                <div class="form-group">
                  <label class="form-label">Email Address <span>*</span></label>
                  <Field
                    name="email"
                    type="text"
                    value="example@dreamstechnologies.com"
                    class="form-control"
                    :class="{ 'is-invalid': errors.email }"
                  />
                  <div class="invalid-feedback">{{ errors.email }}</div>
                  <div class="emailshow text-danger" id="email"></div>
                </div>
                <div class="form-group">
                  <label class="form-label">Password <span>*</span></label>
                  <div class="pass-group">
                    <Field
                      name="password"
                      :type="showPassword ? 'text' : 'password'"
                      value="123456"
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
                    <router-link to="/admin-template/forgot-password"> Forgot Password </router-link>
                  </span>
                </div>
                <button
                  type="submit"
                  class="btn btn-primary w-100 btn-size justify-content-center"
                >
                  Login
                </button>
              </Form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import { router } from "@/router";
export default {
  components: {
    Form,
    Field,
  },
  data() {
    return {
      showPassword: false,
      password: null,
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
    onSubmit(values) {
      this.emailError = "";
      this.passwordError = "";

      let data = localStorage.getItem("storedData");
      var Pdata = JSON.parse(data);
      const Eresult = Pdata.find(({ email }) => email === values.email);
      if (Eresult) {
        if (Eresult.password === values.password) {
          this.$router.push("admin-index"); // Use this.$router instead of router
        } else {
          this.passwordError = "Incorrect password";
        }
      } else {
        this.emailError = "Email is not valid";
      }
    },
  },
  setup() {
    let users = localStorage.getItem("storedData");
    if (users === null) {
      let password = [
        {
          email: "example@dreamstechnologies.com",
          password: "123456",
        },
      ];
      const jsonData = JSON.stringify(password);
      localStorage.setItem("storedData", jsonData);
    }
    const schema = Yup.object().shape({
      email: Yup.string().required("Email is required").email("Email is invalid"),
      password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),
    });
    return {
      schema,
    };
  },
};
</script>

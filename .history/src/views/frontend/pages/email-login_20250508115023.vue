<template>
    <!-- <div class="main-wrapper register-surv">
        <div class="container-fluid">
            <div class="login-wrapper" @click="callParent">
                <div class="login-inbox" @click.stop>
                    <div class="login-inbox-tit">
                        <p>Welcome to AI chat!</p>
                        <p>create an account or sign in to continue</p>
                    </div>
                    <div class="log-auth">
                        <div class="form-group mb-0">
                            <ul class="social-login">
                                <li @click="GoogleSignIn" class="text-center">
                                    <a class="d-flex align-items-center justify-content-center">
                                        <img src="@/assets/img/icons/google.svg" class="img-fluid" alt="Google" />
                                        <span>Continue With Google</span>
                                    </a>
                                </li>
                                <li @click="AppleSignIn" class="text-center">
                                    <a class="d-flex align-items-center justify-content-center">
                                        <img src="@/assets/pic/apple.png" class="img-fluid" alt="Apple" />
                                        <span>Continue With Apple</span>
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div> -->
    <div class="login-page" @click="callParent">
        <div class="login-box" @click.stop>
            <div class="login-text">
                <p>Welcome to AI chat!</p>
                <p>create an account or sign in to continue</p>
            </div>
            <div class="login-buttom pointer" @click="GoogleSignIn">
                <div class="login-buttom-img">
                    <img src="@/assets/img/icons/google.svg" class="img-fluid" alt="Google" />
                </div>
                <div class="login-buttom-text">Continue With Google</div>
            </div>
            <div class="login-buttom pointer" @click="AppleSignIn">
                <div class="login-buttom-img">
                    <img src="@/assets/pic/apple.png" class="img-fluid" alt="Apple" />
                </div>
                <div class="login-buttom-text">Continue With Apple</div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { settingStore } from "@/store/notPresist";
import { useMainStore } from '@/store/main';
import axios from "axios";
import { storeToRefs } from "pinia";
import { inject } from "vue";
const action = inject('actionDialog') // action弹窗

const mainStore = useMainStore()
const setStore = settingStore()
const { user } = storeToRefs(mainStore);

const callParent = () => {
    setStore.showLogin = false
}

const GoogleSignIn = () => {
    window.location.href = `https://talk.aichat100.com/v1/login?query=google&userId=${user.value.user_id}`;
}

const AppleSignIn = () => {
    window.location.href = `https://talk.aichat100.com/v1/login?query=apple&userId=${user.value.user_id}`;
}
</script>

<style lang="scss" scoped>
.login-page {
    width: 100vw;
    height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: #0F0617E0;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 99;

    .login-box {
        width: 746px;
        // height: 700px;
        max-height: 800px;
        padding: 20px;
        overflow-y: auto;
        padding-top: 350px;
        background: url('@/assets/pic/loginBG.png') no-repeat;
        background-size: cover;
        border-radius: 48px;
        overflow: hidden;

        .login-text {
            text-align: center;
            color: white;

            p:first-child {
                font-size: calc(16px + 2vw);
                line-height: 60px;
                color: white;
            }

            p:last-child {
                color: #9A9B9F;
                font-size: calc(12px + 0.4vw);
            }
        }

        .login-buttom {
            width: calc(100% - 40px);
            max-width: 50%;
            display: flex;
            align-items: center;
            justify-content: space-around;
            margin-left: 50%;
            transform: translate(-50%);
            box-shadow: 0px 6px 12px 0px rgba(0, 0, 0, 0.03);
            padding: 20px 10px;
            background: #2C2C2C;
            border-radius: 12px;
            margin-top: 20px;
            margin-bottom: 20px;

            .login-buttom-img {
                width: 30px;
                height: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
                margin-right: 15px;

                img {
                    width: 30px;
                    height: 30px;
                }
            }

            .login-buttom-text{
                width: 50%;
            }
        }

        .login-buttom:hover {
            background: #3A3A3A;
        }
    }
}

.main-wrapper {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: #0F0617E0;
    z-index: 999;
}

P {
    margin: 0;
}

.login-form {
    padding-left: 0 !important;
    background: #161819;
    color: white;
}

.login-wrapper {
    padding: 0;
    width: 100%;
    height: 100%;
    margin: 0 auto;
    padding: 30px 0;
    display: flex;
    display: -webkit-flex;
    flex-wrap: wrap;
    -webkit-flex-wrap: wrap;
    justify-content: center;
    align-items: center;
}

.login-group-left {
    height: 100vh;
    overflow-y: auto;
    width: 100%;
    padding-bottom: 20px;
}

.login-wrapper .logo-header {
    width: 100%;
    margin: 0 0 40px 0;
    display: flex;
    align-items: center;
    justify-content: center;

    a.logo-brand {
        margin: 0px 12px 0 0;

        img {
            width: 48px;
            height: 48px;
            margin-right: 12px;
        }

        h5 {
            margin: 0;
            color: #ffffff;
            font-size: 30px;
            text-transform: capitalize;
        }
    }
}



.login-wrapper .login-inbox {
    margin: 0 auto;
    max-width: 800px;
    // height: 754px;
    background: url('@/assets/pic/loginBG.png') no-repeat;
    background-size: cover;
    border-radius: 48px;
    overflow: hidden;
    padding-top: 340px;

    .login-inbox-tit {
        text-align: center;

        p:first-child {
            font-size: 40px;
            line-height: 60px;
            color: white;
        }

        p:last-child {
            color: #9A9B9F;
            font-size: 18px;
        }
    }

    .log-auth {
        /* border-radius: 20px; */
        /* background: #ffffff; */
        box-shadow: 0px 6px 12px 0px rgba(0, 0, 0, 0.03);
        padding: 40px;
        margin-bottom: 30px;
    }

}

.login-wrapper .login-inbox .login-wrapper.lock-screen .login-inbox .log-auth {
    background: transparent;
    box-shadow: none;
    padding: 0;
}

.lock-screen-user h6 {
    color: #0A0A0A;
    font-size: 16px;
    font-weight: 500;
}

.lock-screen-user span {
    color: #424242;
    font-size: 16px;
    font-weight: 500;
}

.login-wrapper .login-inbox .log-auth .login-auth-wrap {
    margin: 0 0 40px 0;
}

.login-wrapper .login-inbox .log-auth .login-auth-wrap .login-content-head h3 {
    margin: 0 0 12px 0;
}

.login-wrapper .login-inbox .log-auth .login-auth-wrap .login-content-head p {
    color: #424242;
    font-size: 16px;
    font-weight: 400;
    margin: 0;
}

.login-wrapper .login-inbox .log-auth .phone-login span {
    color: #1F2937;
    font-size: 16px;
    font-weight: 400;
    margin: 0;
}

.login-wrapper .login-inbox .log-auth .phone-login span a {
    margin: 0 0 0 5px;
    color: #53BDEB;
}

.login-wrapper .login-inbox .log-auth .phone-login span a:hover {
    color: #650681;
}

.login-wrapper .login-inbox .log-auth form .form-group {
    margin: 0 0 18px 0;
}

.login-wrapper .login-inbox .log-auth form .form-group label {
    margin: 0 0 8px 0;
    color: #0A0A0A;
    font-size: 14px;
    font-weight: 500;
}

.login-wrapper .login-inbox .log-auth form .form-group label span {
    color: #DE3E44;
}

.login-wrapper .login-inbox .log-auth form .form-group .pass-group {
    position: relative;
}

.login-wrapper .login-inbox .log-auth form .form-group .pass-group .toggle-password {
    position: absolute;
    top: 10px;
    right: 12px;
    cursor: pointer;
    font-weight: 500;
}

.login-wrapper .login-inbox .log-auth form .form-group .form-control {
    min-height: 40px;
    font-size: 14px;
    border: 1px solid #E0E0E0;
    border-radius: 5px;
}

.login-wrapper .login-inbox .log-auth form .form-group .form-control:focus {
    box-shadow: none;
    outline: 0 none;
    border-color: #E0E0E0;
}

.login-wrapper .login-inbox .log-auth form .form-group .form-check .custom-check {
    margin: 20px 0 0;
    padding: 0 0 0 28px;
    color: #8A909A;
    display: inline-block;
    position: relative;
    font-size: 14px;
    cursor: pointer;
    font-weight: 400;
    user-select: none;
}

.login-wrapper .login-inbox .log-auth form .form-group .form-check .custom-check input {
    position: absolute;
    opacity: 0;
    cursor: pointer;
}

.login-wrapper .login-inbox .log-auth form .form-group .form-check .custom-check input:checked~.checkmark {
    background-color: #680A83;
}

.login-wrapper .login-inbox .log-auth form .form-group .form-check .custom-check input:checked~.checkmark::after {
    display: block;
}

.login-wrapper .login-inbox .log-auth form .form-group .form-check .custom-check .remember-me {
    color: #0A0A0A;
    font-size: 16px;
    font-weight: 400;
}

.login-wrapper .login-inbox .log-auth form .form-group .form-check .custom-check .checkmark {
    position: absolute;
    top: 3px;
    left: 0;
    font-size: 10px;
    width: 18px;
    height: 18px;
    border: 1px solid #E3E3E3;
    background-color: #FFF;
    border-radius: 2px;
    transition: all 0.3s ease-in-out;
}

.login-wrapper .login-inbox .log-auth form .form-group .form-check .custom-check .checkmark::after {
    content: "\f00c";
    font-family: "Font Awesome 5 Free";
    font-weight: 900;
    position: absolute;
    top: -1px;
    left: 3px;
    display: none;
    color: #FFF;
    font-size: 12px;
}

.login-wrapper .login-inbox .log-auth form .form-group .forget-pass a {
    color: #650681;
}

.login-wrapper .login-inbox .log-auth form .form-group .forget-pass a:hover {
    color: #53BDEB;
}

.login-wrapper .login-inbox .log-auth form .form-group:nth-child(2) {
    margin-bottom: 14px;
}

.login-wrapper .login-inbox .log-auth form .form-group:nth-child(3) {
    margin-bottom: 30px;
}

.login-wrapper .login-inbox .login-or {
    margin: 20px 0;
    text-align: center;
    position: relative;
    z-index: 1;
}

.login-wrapper .login-inbox .login-or .span-or-log {
    color: #424242;
    font-size: 15px;
    font-weight: 400;
    background-color: #ffffff;
    padding: 0 18px;
}

.login-wrapper .login-inbox .login-or .span-or-log::after {
    content: "";
    border-top: 1px solid #E0E0E0;
    position: absolute;
    width: 100%;
    height: 1px;
    left: 0;
    right: 0;
    top: 11px;
    z-index: -1;
}

.login-wrapper .login-inbox .social-login {
    margin-bottom: 50px;
}

.login-wrapper .login-inbox .social-login li {
    width: 100%;
    // width: 442px;
    height: 74px;
    border-radius: 12px;
    background: #2C2C2C;
    margin: 0 auto 30px;

    a {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        color: white;
        font-size: 24px;
        padding: 0 34px;

        img {
            width: 34px;
            height: 34px;
            margin-right: 15px;
        }
    }
}

.login-wrapper .login-inbox .social-login li:hover {
    background: #3A3A3A;
}

.login-wrapper .login-inbox .bottom-text p {
    color: #0A0A0A;
    font-size: 16px;
    font-weight: 400px;
    margin-bottom: 0px;
    margin-right: 5px;
}

.css-equal-heights,
.css-equal-content {
    display: flex;
    display: -webkit-flex;
    flex-wrap: wrap;
    -webkit-flex-wrap: wrap;
}

.css-equal-content {
    color: red;
    float: left;
}

.login-wrapper .logo-header a.logo-brand,
.align-center {
    display: flex;
    display: -webkit-flex;
    align-items: center;
    -webkit-align-items: center;
    justify-content: center;
    -webkit-justify-content: center;
}

.login-wrapper .login-inbox .log-auth .login-auth-wrap,
.btn-icon {
    display: -webkit-box;
    display: -ms-flexbox;
    display: flex;
    align-items: center;
    -webkit-box-align: center;
    -ms-flex-align: center;
}

.login-wrapper .login-inbox .log-auth .login-auth-wrap {
    -webkit-box-pack: space-between;
    -ms-flex-pack: space-between;
    justify-content: space-between;
}

.login-content-info {
    width: 100%;
}
</style>

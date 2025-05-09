<template>
    <div class="main-wrapper register-surv">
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
    width: 862px;
    height: 754px;
    background: url('@/assets/pic/loginBG.png') no-repeat;
    background-size: cover;
    border-radius: 48px;
    overflow: hidden;
    box-shadow: 0px 4px 86.9px 0px #ffffff25;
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
</style>

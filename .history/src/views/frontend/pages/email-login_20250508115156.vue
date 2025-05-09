<template>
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
            max-width: 60%;
            display: flex;
            align-items: center;
            justify-content: center;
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
                margin-right: 20px;

                img {
                    width: 30px;
                    height: 30px;
                }
            }

            .login-buttom-text{
                width: 50%;
                font-size: calc(16px + 0.2vw);
            }
        }

        .login-buttom:hover {
            background: #3A3A3A;
        }
    }
}
</style>

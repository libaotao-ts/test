<template>
  <div class="login-page" @click="callParent">
    <div class="login-box" @click.stop>
      <!-- 关闭按钮 -->
      <img class="closeImg" src="@/assets/pic/action-close.png" :alt="$t('common.close')" @click="callParent" />
      <div class="login">
        <!-- 欢迎内容 -->
        <div class="login-text">
          <p>{{ $t('login.welcome') }}</p>
          <p>{{ $t('login.subtitle') }}</p>
        </div>
        <!-- 谷歌登录按钮 -->
        <div class="login-button pointer" @click="GoogleSignIn">
          <div class="login-button-img">
            <img
              src="@/assets/img/icons/google.svg"
              class="img-fluid"
              :alt="$t('login.googleAlt')"
            />
          </div>
          <div class="login-button-text">{{ $t('login.google') }}</div>
        </div>
        <!-- 苹果登陆按钮 -->
        <div class="login-button pointer" @click="AppleSignIn">
          <div class="login-button-img">
            <img src="@/assets/pic/apple.png" class="img-fluid" :alt="$t('login.appleAlt')" />
          </div>
          <div class="login-button-text">{{ $t('login.apple') }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { settingStore } from "@/store/notPresist"
import { useMainStore } from "@/store/main"
import { storeToRefs } from "pinia"
import { inject, onMounted } from "vue"
import { logEvent } from "@/utils/logger"
import { ga4Login } from "@/utils/ga4.ts"
import { useI18n } from "vue-i18n"
const action = inject("actionDialog") // action弹窗

const mainStore = useMainStore()
const setStore = settingStore()
const { user } = storeToRefs(mainStore)
const { locale } = useI18n()

onMounted(() => {
  console.log("[i18n] login modal locale=", locale.value, "localStorage.lang=", localStorage.getItem("lang"), "systemLanguage=", localStorage.getItem("systemLanguage"), "navigator.language=", navigator.language)
})

const callParent = () => {
  setStore.showLogin = false
}

// 构建登录跳转 URL，将拦截器中的 header 信息以 query 参数形式传给后端
const buildLoginUrl = (provider) => {
  const url = new URL('https://talk.aichat100.com/v1/login')
  url.searchParams.set('query', provider)
  url.searchParams.set('userId', user.value.user_id || '')
  url.searchParams.set('x-uuid', localStorage.getItem('uuid') || '')
  url.searchParams.set('x-app-version', '1.10.5')
  url.searchParams.set('x-build-type', process.env.NODE_ENV === 'production' ? 'web-release' : 'web-debug')
  url.searchParams.set('x-timezone', String(new Date().getTimezoneOffset()))
  url.searchParams.set('x-bundle-id', 'com.aismart.webchat')
  url.searchParams.set('x-language', locale.value || 'en')
  return url.toString()
}

const GoogleSignIn = () => {
  window.location.href = buildLoginUrl('google')
  logEvent("click_google_sign_in", {})
  ga4Login('Google')
}

const AppleSignIn = () => {
  window.location.href = buildLoginUrl('apple')
  logEvent('click_apple_sign_in', {})
  ga4Login('Apple')
}
</script>

<style lang="scss" scoped>
.login-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #0f0617e0;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 999;
  .login-box {
    width: 80vw;
    height: 60vh;
    max-width: 746px;
    max-height: 800px;
    padding: 20px;
    overflow-y: auto;
    background: url("@/assets/pic/loginBG.png") no-repeat;
    background-size: cover;
    background-position: center;
    border-radius: 48px;
    overflow: hidden;
    position: relative;
    .login {
      width: 100%;
      position: absolute;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
    }
    .login-text {
      text-align: center;
      color: white;

      p:first-child {
        font-size: calc(16px + 2vw);
        line-height: 60px;
        color: white;
      }

      p:last-child {
        color: #9a9b9f;
        font-size: calc(12px + 0.4vw);
      }
    }

    .login-button {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-left: 50%;
      transform: translate(-50%);
      box-shadow: 0px 6px 12px 0px rgba(0, 0, 0, 0.03);
      padding: 20px;
      background: #2c2c2c;
      border-radius: 12px;
      margin-top: 20px;
      margin-bottom: 20px;
      min-width: 70%;

      .login-button-img {
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 20px;

        img {
          width: 30px;
          height: 30px;
          object-fit: contain;
        }
      }

      .login-button-text {
        font-size: calc(16px + 0.2vw);
      }
    }
    .login-button:hover {
      background: #3a3a3a;
    }
    .closeImg {
      width: 30px;
      height: 30px;
      position: absolute;
      right: 3%;
      top: 3%;
      z-index: 10;
      cursor: pointer;
    }
  }
}
</style>

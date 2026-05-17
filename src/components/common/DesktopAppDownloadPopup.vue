<template>
  <div
    v-if="visible"
    class="desktop-app-popup-mask"
    @click.self="closePopup"
  >
    <div class="desktop-app-popup-card">
      <button class="desktop-app-popup-close" type="button" @click="closePopup">
        x
      </button>
      <div class="desktop-app-popup-icon" aria-hidden="true">E</div>
      <h3 class="desktop-app-popup-title">{{ title }}</h3>
      <p class="desktop-app-popup-tagline">
        {{ tagline }}
      </p>
      <div class="desktop-app-popup-status">
        <span class="desktop-app-popup-dot"></span>
        <span>{{ statusText }}</span>
      </div>
      <img
        class="desktop-app-popup-qrcode"
        :src="qrCodeSrc"
        alt="App download QR code"
      />
      <button class="desktop-app-popup-open" type="button" @click="openDownloadPage">
        {{ openButtonText }}
      </button>
    </div>
  </div>
</template>

<script setup>
  import sideMenuAppQrCode from '@/assets/pic/app-qr-code.png'
  import { useMediaQuery } from '@vueuse/core'
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
  import { logEvent } from '@/utils/logger'

  const props = defineProps({
    modelValue: { type: Boolean, default: null },
    autoShowOnLoad: { type: Boolean, default: true },
    desktopOnly: { type: Boolean, default: true },
    oncePerSession: { type: Boolean, default: true },
    sessionKey: { type: String, default: 'desktopAppPopupShown' },
    title: { type: String, default: 'EmaraChat AI' },
    tagline: {
      type: String,
      default: 'Step into endless stories. Chat with AI characters that remember, feel, and evolve with you.'
    },
    statusText: { type: String, default: 'Scan QR to download on your phone' },
    openButtonText: { type: String, default: 'Open Download Page' },
    downloadPageUrl: { type: String, default: '/app.html' },
    qrCodeSrc: { type: String, default: sideMenuAppQrCode },
    showEventName: { type: String, default: 'show_download_app_popup' },
    openEventName: { type: String, default: 'click_download_app' },
    eventPlace: { type: String, default: 'web_load' }
  })

  const emit = defineEmits(['update:modelValue', 'show', 'close', 'open'])

  const isMobel = useMediaQuery('(max-width: 767px)')
  const innerVisible = ref(false)
  const isControlled = computed(() => props.modelValue !== null)

  const visible = computed({
    get() {
      if (isControlled.value) {
        return props.modelValue
      }
      return innerVisible.value
    },
    set(value) {
      if (!isControlled.value) {
        innerVisible.value = value
      }
      emit('update:modelValue', value)
    }
  })

  const canShow = () => {
    if (!props.desktopOnly) {
      return true
    }

    return !isMobel.value
  }

  const openPopup = () => {
    if (!canShow()) {
      return
    }

    visible.value = true
    emit('show')
  }

  const closePopup = () => {
    if (!visible.value) {
      return
    }

    visible.value = false
    emit('close')
  }

  const openDownloadPage = () => {
    window.open(props.downloadPageUrl, '_blank')
    logEvent(props.openEventName, {
      place: props.eventPlace,
    })
    emit('open')
    closePopup()
  }

  const tryAutoShow = () => {
    if (!canShow()) {
      return
    }

    if (props.oncePerSession && sessionStorage.getItem(props.sessionKey) === 'true') {
      return
    }

    openPopup()

    if (props.oncePerSession) {
      sessionStorage.setItem(props.sessionKey, 'true')
    }

    logEvent(props.showEventName, {
      place: props.eventPlace,
    })
  }

  const onWindowLoad = () => {
    if (!props.autoShowOnLoad) {
      return
    }

    tryAutoShow()
  }

  onMounted(() => {
    if (!props.autoShowOnLoad) {
      return
    }

    if (document.readyState === 'complete') {
      tryAutoShow()
      return
    }

    window.addEventListener('load', onWindowLoad, { once: true })
  })

  onBeforeUnmount(() => {
    window.removeEventListener('load', onWindowLoad)
  })

  defineExpose({
    openPopup,
    closePopup,
    tryAutoShow,
  })
</script>

<style lang="scss" scoped>
  .desktop-app-popup-mask {
    position: fixed;
    inset: 0;
    z-index: 120;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: rgba(0, 0, 0, 0.56);
    backdrop-filter: blur(4px);
  }

  .desktop-app-popup-card {
    position: relative;
    width: min(420px, 100%);
    padding: 28px 24px 22px;
    border-radius: 24px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    color: #ffffff;
    text-align: center;
    background:
      radial-gradient(circle at 50% -16%, rgba(155, 124, 255, 0.5), transparent 44%),
      linear-gradient(180deg, #25254a, #050507);
    box-shadow: 0 20px 70px rgba(0, 0, 0, 0.45);
    animation: popupFadeIn 0.35s ease;
  }

  .desktop-app-popup-close {
    position: absolute;
    top: 10px;
    right: 10px;
    width: 30px;
    height: 30px;
    border: 0;
    border-radius: 999px;
    cursor: pointer;
    background: rgba(255, 255, 255, 0.13);
    color: #fff;
    font-size: 17px;
    line-height: 1;
  }

  .desktop-app-popup-icon {
    width: 78px;
    height: 78px;
    margin: 0 auto 14px;
    border-radius: 22px;
    display: grid;
    place-items: center;
    font-size: 32px;
    font-weight: 800;
    background:
      radial-gradient(circle at 30% 20%, #ffffff 0%, #dcd4ff 14%, transparent 32%),
      linear-gradient(135deg, #8f6bff, #ff5b8d);
    box-shadow:
      0 14px 34px rgba(155, 124, 255, 0.34),
      inset 0 1px 0 rgba(255, 255, 255, 0.35);
  }

  .desktop-app-popup-title {
    margin: 0;
    font-size: 34px;
    line-height: 1.1;
    letter-spacing: -0.02em;
  }

  .desktop-app-popup-tagline {
    margin: 10px auto 0;
    max-width: 36ch;
    color: #b9b9c8;
    font-size: 15px;
    line-height: 1.5;
  }

  .desktop-app-popup-status {
    margin: 16px auto 12px;
    width: fit-content;
    padding: 8px 12px;
    border-radius: 999px;
    font-size: 13px;
    color: #ece9ff;
    display: flex;
    gap: 8px;
    align-items: center;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: rgba(155, 124, 255, 0.25);
  }

  .desktop-app-popup-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #ffffff;
    animation: popupPulse 1s ease-in-out infinite;
  }

  .desktop-app-popup-qrcode {
    width: min(220px, 72vw);
    max-width: 100%;
    display: block;
    margin: 0 auto;
    border-radius: 8px;
    background: #fff;
    padding: 8px;
  }

  .desktop-app-popup-open {
    margin-top: 14px;
    width: 100%;
    height: 42px;
    border: 0;
    border-radius: 10px;
    cursor: pointer;
    color: #fff;
    font-size: 15px;
    font-weight: 700;
    background: linear-gradient(135deg, #8f6bff, #ff5b8d);
  }

  @keyframes popupFadeIn {
    from {
      opacity: 0;
      transform: translateY(12px) scale(0.98);
    }

    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @keyframes popupPulse {
    0%,
    100% {
      opacity: 0.4;
    }

    50% {
      opacity: 1;
    }
  }
</style>

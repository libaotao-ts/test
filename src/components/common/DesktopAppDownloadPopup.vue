<template>
  <div class="desktop-app-popup-root">
    <div
      v-if="visible"
      class="desktop-app-popup-mask"
      @click.self="handleMaskClick"
    >
      <div class="desktop-app-popup-card">
        <div class="desktop-app-popup-glow"></div>
        <button
          v-if="showCloseButton"
          class="desktop-app-popup-close"
          type="button"
          @click="handleCloseClick"
        >
          x
        </button>
        <h3 class="desktop-app-popup-title">{{ titleValue }}</h3>
        <p class="desktop-app-popup-tagline">
          {{ taglineText }}
        </p>
        <div class="desktop-app-popup-status">
          <span class="desktop-app-popup-dot"></span>
          <span>{{ statusTextValue }}</span>
        </div>

        <div v-if="promoTextValue" class="desktop-app-popup-promo">
          {{ promoTextValue }}
        </div>

        <div class="desktop-app-popup-content">
          <img
            class="desktop-app-popup-qrcode"
            :src="qrCodeSrc"
            :alt="t(`${props.i18nKey}.qrCodeAlt`)"
          />

          <div class="desktop-app-popup-benefits">
            <div class="desktop-app-popup-benefit-title">{{ t(`${props.i18nKey}.benefitTitle`) }}</div>
            <ul>
              <li v-for="benefit in benefitItemsValue" :key="benefit.badge">
                <span class="desktop-app-popup-benefit-icon">{{ benefit.badge }}</span>
                <span>{{ benefit.text }}</span>
              </li>
            </ul>
            <div class="desktop-app-popup-platform">{{ t(`${props.i18nKey}.platform`) }}</div>
          </div>
        </div>

        <button class="desktop-app-popup-open" type="button" @click="openDownloadPage">
          {{ openButtonTextValue }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import sideMenuAppQrCode from '@/assets/pic/app-qr-code.png'
import { useMediaQuery } from '@vueuse/core'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { logEvent } from '@/utils/logger'
import { safeBackNavigate } from '@/utils/navigation-back'

const { t, te } = useI18n()
const router = useRouter()
const route = useRoute()
const isBelow = useMediaQuery('(max-width: 767px)')

const props = defineProps({
  modelValue: { type: Boolean, default: null },
  autoShowOnLoad: { type: Boolean, default: true },
  desktopOnly: { type: Boolean, default: true },
  oncePerSession: { type: Boolean, default: true },
  closeOnMask: { type: Boolean, default: true },
  showCloseButton: { type: Boolean, default: true },
  closeAfterOpen: { type: Boolean, default: true },
  sessionKey: { type: String, default: 'desktopAppPopupShown' },
  i18nKey: { type: String, default: 'downloadPopup' },
  title: { type: String, default: '' },
  tagline: { type: String, default: '' },
  statusText: { type: String, default: '' },
  promoText: { type: String, default: '' },
  benefitItems: { type: Array, default: null },
  openButtonText: { type: String, default: '' },
  downloadPageUrl: { type: String, default: '/app.html' },
  qrCodeSrc: { type: String, default: sideMenuAppQrCode },
  showEventName: { type: String, default: 'show_download_app_popup' },
  openEventName: { type: String, default: 'click_download_app' },
  eventPlace: { type: String, default: 'web_load' },
  enableSafeBack: { type: Boolean, default: false },
  safeBackDefaultPath: { type: String, default: '' }
})

const emit = defineEmits(['open', 'close', 'update:modelValue'])

const visible = ref(props.modelValue ?? false)

const taglineText = computed(() => {
  if (props.tagline) return props.tagline
  return t(`${props.i18nKey}.tagline`)
})

const openButtonTextValue = computed(() => {
  if (props.openButtonText) return props.openButtonText
  return t(`${props.i18nKey}.openButton`)
})

const statusTextValue = computed(() => {
  if (props.statusText) return props.statusText
  return t(`${props.i18nKey}.status`)
})

const titleValue = computed(() => {
  if (props.title) return props.title
  return t(`${props.i18nKey}.title`)
})

const promoTextValue = computed(() => {
  if (props.promoText) return props.promoText
  const key = `${props.i18nKey}.promoText`
  // vue-i18n v9 在找不到 key 时默认返回 key 字符串本身（不抛异常），
  // 用 te() 检查 key 是否存在，避免页面显示成 "downloadPopup.promoText"
  if (!te(key)) return ''
  return t(key)
})

const benefitItemsValue = computed(() => {
  if (props.benefitItems && props.benefitItems.length) {
    return props.benefitItems
  }

  // Try to build from i18n
  const keyPrefix = props.i18nKey
  try {
    // Check if using storeDownloadPopup structure
    if (keyPrefix === 'storeDownloadPopup') {
      return [
        {
          badge: t(`${keyPrefix}.badgeCheaper`),
          text: t(`${keyPrefix}.textCheaper`)
        },
        {
          badge: t(`${keyPrefix}.badgeBetterValue`),
          text: t(`${keyPrefix}.textBetterValue`)
        },
        {
          badge: t(`${keyPrefix}.badgeFaster`),
          text: t(`${keyPrefix}.textFaster`)
        }
      ]
    }
    // Default structure
    return [
      {
        badge: t(`${keyPrefix}.badgeFast`) || 'Fast',
        text: t(`${keyPrefix}.benefitFast`) || 'Quicker launch and smoother replies'
      },
      {
        badge: t(`${keyPrefix}.badgeSync`) || 'Sync',
        text: t(`${keyPrefix}.benefitSync`) || 'Continue your chats in one tap'
      }
    ]
  } catch {
    return []
  }
})

const canShow = () => {
  if (props.desktopOnly && isBelow.value) {
    return false
  }
  return true
}

const openPopup = () => {
  if (!canShow()) {
    return
  }
  visible.value = true
  emit('update:modelValue', true)
}

const closePopup = () => {
  if (!visible.value) {
    return
  }
  visible.value = false
  emit('update:modelValue', false)
  emit('close')
}

const handleCloseClick = () => {
  if (props.enableSafeBack) {
    safeBackNavigate({
      router,
      route,
      defaultBasePath: props.safeBackDefaultPath || '/'
    })
  } else {
    closePopup()
  }
}

const openDownloadPage = () => {
  window.open(props.downloadPageUrl, '_blank')
  logEvent(props.openEventName, {
    place: props.eventPlace
  })
  emit('open')
  if (props.closeAfterOpen) {
    closePopup()
  }
}

const handleMaskClick = () => {
  if (!props.closeOnMask) {
    return
  }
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
    place: props.eventPlace
  })
}

const onWindowLoad = () => {
  if (!props.autoShowOnLoad) {
    return
  }

  tryAutoShow()
}

watch(() => props.modelValue, (newVal) => {
  if (newVal !== null) {
    visible.value = newVal
  }
})

onMounted(() => {
  if (props.autoShowOnLoad) {
    tryAutoShow()
  }

  window.addEventListener('load', onWindowLoad, { once: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('load', onWindowLoad)
})

defineExpose({
  openPopup,
  closePopup,
  tryAutoShow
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
    max-height: min(92dvh, 760px);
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
    overflow: hidden;
    overflow-y: auto;
  }

  .desktop-app-popup-glow {
    position: absolute;
    top: -64px;
    left: 50%;
    transform: translateX(-50%);
    width: 240px;
    height: 130px;
    background: radial-gradient(circle, rgba(255, 91, 141, 0.36), transparent 68%);
    pointer-events: none;
  }

  .desktop-app-popup-close {
    position: absolute;
    top: 10px;
    right: 10px;
    z-index: 2;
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

  .desktop-app-popup-promo {
    margin: 0 auto 12px;
    padding: 10px 12px;
    border-radius: 14px;
    text-align: left;
    font-size: 13px;
    line-height: 1.45;
    color: #fff7e6;
    border: 1px solid rgba(255, 216, 170, 0.22);
    background: linear-gradient(135deg, rgba(255, 180, 87, 0.18), rgba(255, 91, 141, 0.12));
  }

  .desktop-app-popup-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #ffffff;
    animation: popupPulse 1s ease-in-out infinite;
  }

  .desktop-app-popup-content {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
    align-items: stretch;
    min-width: 0;
  }

  .desktop-app-popup-qrcode {
    width: min(220px, 72vw);
    aspect-ratio: 1 / 1;
    max-width: 100%;
    height: auto;
    display: block;
    margin: 0 auto;
    border-radius: 8px;
    background: #fff;
    padding: 8px;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.28);
    box-sizing: border-box;
    object-fit: contain;
  }

  .desktop-app-popup-benefits {
    min-width: 0;
    text-align: left;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 14px;
    padding: 12px 12px 10px;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);

    .desktop-app-popup-benefit-title {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #ffd995;
      margin-bottom: 9px;
    }

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
      display: grid;
      gap: 7px;

      li {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        color: #f0edff;
        font-size: 12px;
        line-height: 1.35;
      }

      li span:last-child {
        min-width: 0;
        flex: 1;
        overflow-wrap: anywhere;
        word-break: break-word;
      }
    }

    .desktop-app-popup-benefit-icon {
      min-width: 38px;
      max-width: 85px;
      min-height: 18px;
      height: auto;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 1px 6px;
      font-size: 8px;
      font-weight: 700;
      line-height: 1.3;
      color: #ffffff;
      white-space: normal;
      overflow-wrap: break-word;
      word-break: break-word;
      border: 1px solid rgba(255, 255, 255, 0.28);
      background: linear-gradient(135deg, rgba(143, 107, 255, 0.85), rgba(255, 91, 141, 0.75));
    }

    .desktop-app-popup-platform {
      margin-top: 10px;
      font-size: 11px;
      color: #ffdcad;
      letter-spacing: 0.02em;
      padding-top: 8px;
      border-top: 1px dashed rgba(255, 255, 255, 0.18);
    }
  }

  .desktop-app-popup-open {
    margin-top: 16px;
    width: 100%;
    height: 46px;
    border: 0;
    border-radius: 10px;
    cursor: pointer;
    color: #fff;
    font-size: 15px;
    font-weight: 700;
    background: linear-gradient(135deg, #8f6bff, #ff5b8d);
    box-shadow: 0 12px 28px rgba(143, 107, 255, 0.4);
    transition: transform 0.2s ease, filter 0.2s ease;

    &:hover {
      transform: translateY(-1px);
      filter: brightness(1.06);
    }
  }

  @media (min-width: 560px) {
    .desktop-app-popup-card {
      width: min(500px, 100%);
    }

    .desktop-app-popup-content {
      grid-template-columns: 220px 1fr;
      gap: 14px;
    }

    .desktop-app-popup-qrcode {
      width: 220px;
      margin: 0;
    }
  }

  @media (max-width: 767px) {
    .desktop-app-popup-mask {
      align-items: flex-start;
      padding: calc(env(safe-area-inset-top, 0px) + 10px) 12px calc(env(safe-area-inset-bottom, 0px) + 12px);
    }

    .desktop-app-popup-card {
      width: 100%;
      max-height: calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 22px);
      padding: 18px 14px 14px;
      border-radius: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .desktop-app-popup-title {
      font-size: 24px;
    }

    .desktop-app-popup-tagline {
      margin-top: 8px;
      font-size: 13px;
      line-height: 1.4;
    }

    .desktop-app-popup-status {
      margin: 10px auto;
      font-size: 12px;
      padding: 6px 10px;
    }

    .desktop-app-popup-promo {
      margin-bottom: 10px;
      padding: 9px 10px;
      font-size: 12px;
    }

    .desktop-app-popup-content {
      gap: 8px;
      min-height: 0;
      flex: 1;
      overflow: auto;
      padding-bottom: 2px;
    }

    .desktop-app-popup-qrcode {
      width: min(180px, 58vw);
      aspect-ratio: 1 / 1;
      padding: 6px;
    }

    .desktop-app-popup-benefits {
      padding: 10px;
    }

    .desktop-app-popup-open {
      height: 42px;
      margin-top: 4px;
      font-size: 14px;
      flex-shrink: 0;
      position: sticky;
      bottom: 0;
      z-index: 1;
    }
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

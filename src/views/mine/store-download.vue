<template>
  <div class="store-landing-page">
    <div class="store-landing-copy">
      <p class="store-landing-eyebrow">Web checkout is not the best path right now</p>
      <h1>Save more in the app</h1>
      <p class="store-landing-description">
        The app gives you a smoother purchase flow, better pricing, and a more flexible way to
        manage subscriptions.
      </p>

      <div class="store-landing-points">
        <div class="store-landing-point">
          <span class="store-landing-point-badge">Cheaper</span>
          <span>App pricing is often more favorable than web checkout.</span>
        </div>
        <div class="store-landing-point">
          <span class="store-landing-point-badge">Better value</span>
          <span>Subscriptions are easier to manage and usually feel more worth it in-app.</span>
        </div>
        <div class="store-landing-point">
          <span class="store-landing-point-badge">Faster</span>
          <span>Get back to chatting with fewer steps and a cleaner flow.</span>
        </div>
      </div>

      <div class="store-landing-actions">
        <button class="store-landing-primary-btn" type="button" @click="openPopup">
          Open download guide
        </button>
        <button class="store-landing-secondary-btn" type="button" @click="goBack">
          Go back
        </button>
      </div>
    </div>

    <DesktopAppDownloadPopup
      ref="desktopAppPopupRef"
      :auto-show-on-load="false"
      :desktop-only="false"
      :once-per-session="false"
      session-key="storeDownloadPrompt"
      title="Save more in the app"
      tagline="App subscriptions are easier to manage and usually cost less than paying on the web."
      status-text="Better pricing and a smoother purchase flow"
      promo-text="Using the app can be cheaper, and subscriptions are often more cost-effective than web checkout."
      open-button-text="Get the app and continue"
      event-place="store_page"
      :benefit-items="benefitItems"
      @close="goBack"
    />
  </div>
</template>

<script setup>
  import DesktopAppDownloadPopup from '@/components/common/DesktopAppDownloadPopup.vue'
  import { useSetFontSize } from '@/hook/useSetFontSize'
  import { onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'

  useSetFontSize()

  const router = useRouter()
  const desktopAppPopupRef = ref(null)

  const benefitItems = [
    {
      badge: 'Cheaper',
      text: 'App pricing is usually more favorable than web checkout.'
    },
    {
      badge: 'Better value',
      text: 'Subscriptions are easier to manage and often feel more cost-effective in-app.'
    },
    {
      badge: 'Faster',
      text: 'Get back to chatting with fewer steps and a cleaner flow.'
    }
  ]

  onMounted(() => {
    desktopAppPopupRef.value?.openPopup?.()
  })

  const openPopup = () => {
    desktopAppPopupRef.value?.openPopup?.()
  }

  const goBack = () => {
    if (window.history.length > 1) {
      router.back()
      return
    }

    router.replace('/home')
  }
</script>

<style lang="scss" scoped>
  .store-landing-page {
    position: relative;
    min-height: 100%;
    padding: calc(env(safe-area-inset-top, 0px) + 24px) 20px calc(env(safe-area-inset-bottom, 0px) + 24px);
    display: grid;
    place-items: center;
    overflow: hidden;
    background:
      radial-gradient(circle at top, rgba(138, 111, 255, 0.24), transparent 38%),
      radial-gradient(circle at right bottom, rgba(255, 91, 141, 0.18), transparent 30%),
      linear-gradient(180deg, #0d0d16, #07070d 68%, #050509);
  }

  .store-landing-page::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
    background-size: 48px 48px;
    mask-image: radial-gradient(circle at center, black 48%, transparent 92%);
    pointer-events: none;
  }

  .store-landing-copy {
    position: relative;
    z-index: 1;
    width: min(640px, 100%);
    padding: 28px 24px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 28px;
    background: rgba(12, 12, 20, 0.66);
    box-shadow: 0 28px 80px rgba(0, 0, 0, 0.42);
    backdrop-filter: blur(10px);
  }

  .store-landing-eyebrow {
    margin: 0 0 10px;
    font-size: 12px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #ffcf86;
  }

  .store-landing-copy h1 {
    margin: 0;
    color: #ffffff;
    font-size: clamp(30px, 4vw, 52px);
    line-height: 1.05;
    letter-spacing: -0.03em;
  }

  .store-landing-description {
    margin: 16px 0 0;
    max-width: 52ch;
    color: #c8cadb;
    font-size: 16px;
    line-height: 1.65;
  }

  .store-landing-points {
    display: grid;
    gap: 12px;
    margin-top: 22px;
  }

  .store-landing-point {
    padding: 14px 16px;
    border-radius: 16px;
    display: flex;
    gap: 12px;
    align-items: flex-start;
    color: #f4f4f7;
    border: 1px solid rgba(255, 255, 255, 0.08);
    background: rgba(255, 255, 255, 0.04);
  }

  .store-landing-point-badge {
    flex: 0 0 auto;
    min-width: 82px;
    padding: 5px 10px;
    border-radius: 999px;
    text-align: center;
    font-size: 12px;
    font-weight: 700;
    color: #fff;
    background: linear-gradient(135deg, rgba(143, 107, 255, 0.92), rgba(255, 91, 141, 0.86));
  }

  .store-landing-actions {
    margin-top: 24px;
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  .store-landing-primary-btn,
  .store-landing-secondary-btn {
    height: 46px;
    padding: 0 18px;
    border: 0;
    border-radius: 12px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 700;
    transition: transform 0.2s ease, filter 0.2s ease;
  }

  .store-landing-primary-btn {
    color: #fff;
    background: linear-gradient(135deg, #8f6bff, #ff5b8d);
    box-shadow: 0 12px 28px rgba(143, 107, 255, 0.34);
  }

  .store-landing-secondary-btn {
    color: #ececf6;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .store-landing-primary-btn:hover,
  .store-landing-secondary-btn:hover {
    transform: translateY(-1px);
    filter: brightness(1.06);
  }

  @media (max-width: 767px) {
    .store-landing-page {
      padding: calc(env(safe-area-inset-top, 0px) + 16px) 12px calc(env(safe-area-inset-bottom, 0px) + 16px);
    }

    .store-landing-copy {
      padding: 22px 16px;
      border-radius: 20px;
    }

    .store-landing-description {
      font-size: 14px;
      line-height: 1.55;
    }

    .store-landing-point {
      padding: 12px;
      gap: 10px;
      font-size: 13px;
    }

    .store-landing-point-badge {
      min-width: 74px;
      padding: 4px 8px;
      font-size: 11px;
    }

    .store-landing-primary-btn,
    .store-landing-secondary-btn {
      width: 100%;
    }
  }
</style>

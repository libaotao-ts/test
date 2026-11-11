<template>
  <div class="banner" role="region" :aria-label="t('downloadBanner.regionLabel')">
    <div class="brand-glow" aria-hidden="true"></div>

    <div class="icon-wrapper" aria-hidden="true">
      <img src="@/assets/images/app-icon.webp" class="icon" :alt="t('downloadBanner.appIconAlt')" />
      <div class="icon-ring"></div>
    </div>

    <div class="content">
      <div class="eyebrow">{{ t('downloadBanner.eyebrow') }}</div>
      <div class="title">{{ t('downloadBanner.title') }}</div>
      <div class="subtitle">{{ t('downloadBanner.subtitle') }}</div>
    </div>

    <button class="download-btn" @click="onDownload">
      <span>{{ t('menu.downloadApp') }}</span>
    </button>

    <button class="close-btn" type="button" :aria-label="t('downloadBanner.closeBanner')" @click="onClose">×</button>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const emit = defineEmits(['download', 'close'])
const { t } = useI18n()

function onDownload() {
  emit('download')
}

function onClose() {
  emit('close')
}
</script>

<style lang="scss" scoped>
  .banner {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 12px;

    width: 100%;
    min-width: 0;
    padding: 10px 10px 10px 12px;
    border: 1px solid rgba(193, 143, 255, 0.32);
    border-radius: 14px;
    position: relative;
    overflow: hidden;

    background:
      radial-gradient(circle at 4% 10%, rgba(120, 214, 255, 0.28), transparent 26%),
      radial-gradient(circle at 104% -30%, rgba(255, 115, 218, 0.28), transparent 44%),
      linear-gradient(135deg, rgba(35, 28, 52, 0.97), rgba(16, 16, 30, 0.98));
    backdrop-filter: blur(10px);
    box-shadow: 0 12px 34px rgba(0, 0, 0, 0.3);
  }

  .brand-glow {
    position: absolute;
    right: -44px;
    top: -44px;
    width: 130px;
    height: 130px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(153, 123, 255, 0.34), transparent 65%);
    pointer-events: none;
  }

  .icon-wrapper {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.18);
    position: relative;
    box-shadow: 0 8px 18px rgba(130, 117, 255, 0.35);
  }

  .icon-ring {
    position: absolute;
    inset: 0;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.22);
    pointer-events: none;
  }

  .icon {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .content {
    min-width: 0;
    flex: 1 1 0;
    overflow: hidden;

    .title {
      color: #f8f5ff;
      font-size: 14px;
      font-weight: 700;
      line-height: 1.1;
      letter-spacing: 0.01em;
    }

    .eyebrow {
      display: inline-block;
      margin-bottom: 4px;
      padding: 2px 7px;
      border-radius: 999px;
      background: linear-gradient(90deg, rgba(126, 214, 255, 0.22), rgba(245, 111, 217, 0.22));
      border: 1px solid rgba(255, 255, 255, 0.22);
      color: #d8f6ff;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.08em;
    }

    .subtitle {
      margin-top: 3px;
      color: rgba(240, 232, 255, 0.8);
      font-size: 12px;
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .download-btn {
    flex: 0 0 auto;
    height: 34px;
    padding: 0 14px;
    border: none;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.02em;
    white-space: nowrap;
    color: white;
    cursor: pointer;
    background: linear-gradient(105deg, #6de2ff 0%, #9181ff 38%, #f56fd9 78%, #ff9f7b 100%);
    box-shadow: 0 6px 16px rgba(125, 108, 255, 0.38);
    transition: transform 0.18s ease, filter 0.18s ease;

    &:hover {
      transform: translateY(-1px);
      filter: brightness(1.05);
    }
  }

  .close-btn {
    width: 28px;
    height: 28px;
    border: 0;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.12);
    font-size: 18px;
    color: rgba(255, 255, 255, 0.86);
    cursor: pointer;
    user-select: none;
    line-height: 28px;
    text-align: center;
    flex-shrink: 0;

    &:hover {
      background: rgba(255, 255, 255, 0.18);
    }
  }

  @media (max-width: 767px) {
    .banner {
      padding: 10px;
      gap: 10px;
    }

    .content {
      .subtitle {
        white-space: normal;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }
    }

    .brand-glow {
      width: 100px;
      height: 100px;
      right: -34px;
      top: -34px;
    }

    .icon-wrapper {
      width: 38px;
      height: 38px;
    }

    .content {
      .eyebrow {
        margin-bottom: 3px;
        font-size: 8px;
      }

      .title {
        font-size: 12px;
      }

      .subtitle {
        font-size: 10px;
      }
    }

    .download-btn {
      height: 32px;
      padding: 0 12px;
      font-size: 11px;
    }

    .close-btn {
      width: 24px;
      height: 24px;
      line-height: 24px;
      font-size: 16px;
    }
  }
</style>

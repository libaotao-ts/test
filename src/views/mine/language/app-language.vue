<template>
  <el-dialog
    v-model="visible"
    :title="t('appLanguage.title')"
    class="custom-app-lang-dialog"
    :close-on-click-modal="false"
    append-to-body
    destroy-on-close
  >
    <div class="language-grid">
      <div
        v-for="lang in languages"
        :key="lang.code"
        class="lang-item"
        :class="{ active: currentLanguage === lang.code }"
        @click="selectLanguage(lang.code)"
      >
        <div class="lang-text">
          <span class="native-name">{{ lang.native }}</span>
          <span class="english-name">{{ lang.name }}</span>
        </div>
        <div class="radio-indicator">
          <div v-if="currentLanguage === lang.code" class="inner-dot"></div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">{{ t('common.cancel') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { setUserLanguage } from '@/i18n'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const router = useRouter()
const { t, locale } = useI18n()
const visible = ref(true)

const currentLanguage = computed(() => locale.value || 'en')

const languages = computed(() => [
  { name: 'English', native: 'English', code: 'en' },
  { name: '日本語', native: '日本語', code: 'ja' }
])

const selectLanguage = (language) => {
  setUserLanguage(language)
}

const handleClose = () => {
  visible.value = false
  router.back()
}
</script>

<style lang="scss">
$bg-dark: #181820;
$bg-card: #21212b;
$bg-hover: #2a2a35;
$text-main: #ffffff;
$text-sub: #8a8a9a;
$accent-color: #a855f7;
$border-color: #33333e;

// 透明化遮罩层
:deep(.el-overlay) {
  background-color: rgba(0, 0, 0, 0.3) !important;
}

.custom-app-lang-dialog {
  background-color: $bg-dark !important;
  border-radius: 12px !important;
  border: 1px solid $border-color;

  width: 600px !important;
  max-width: 95vw !important;

  @media (max-width: 768px) {
    width: 90% !important;
    margin-top: 20vh !important;
  }

  @media (max-width: 480px) {
    width: 100% !important;
    border-radius: 12px 12px 0 0 !important;
    margin-bottom: 0;
    margin-top: auto;
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
  }

  .el-dialog__header {
    border-bottom: 1px solid $border-color;
    padding: 20px;
    margin-right: 0;

    .el-dialog__title {
      color: $text-main;
      font-weight: 600;
    }
  }

  .el-dialog__body {
    padding: 20px;
    color: $text-main;
  }

  .language-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 12px;
    max-height: 52vh;
    overflow-y: auto;
    padding-right: 5px;

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-thumb {
      background: #3f3f4b;
      border-radius: 3px;
    }

    .lang-item {
      position: relative;
      border: 1px solid $border-color;
      border-radius: 8px;
      padding: 12px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background-color: $bg-hover;
      }

      &.active {
        border-color: $accent-color;
        background-color: rgba($accent-color, 0.1);

        .radio-indicator {
          border-color: $accent-color;
        }
      }

      .lang-text {
        display: flex;
        flex-direction: column;

        .native-name {
          font-size: 14px;
          color: $text-main;
          font-weight: 500;
        }

        .english-name {
          font-size: 12px;
          color: $text-sub;
        }
      }

      .radio-indicator {
        width: 20px;
        height: 20px;
        border: 2px solid $border-color;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
        flex-shrink: 0;

        .inner-dot {
          width: 8px;
          height: 8px;
          background: $accent-color;
          border-radius: 50%;
        }
      }
    }
  }

  .el-dialog__footer {
    border-top: 1px solid $border-color;
    padding: 16px 20px;
    text-align: right;
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;

    .el-button {
      &:not(.is-primary) {
        background-color: #f5f7fa;
        color: #333;

        &:hover {
          background-color: #e4e7eb;
        }
      }

      &.is-primary {
        background-color: $accent-color;
        border-color: $accent-color;

        &:hover {
          background-color: #9333ea;
        }
      }
    }
  }
}
</style>

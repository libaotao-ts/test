<template>
  <el-dialog
    v-model="visible"
    :title="t('appLanguage.title')"
    class="custom-app-lang-dialog"
    :close-on-click-modal="true"
    append-to-body
    destroy-on-close
  >
    <div class="language-grid">
      <div
        v-for="lang in languages"
        :key="lang.code"
        class="lang-item"
        :class="{ active: tempLanguage === lang.code }"
        @click="tempLanguage = lang.code"
      >
        <div class="lang-text">
          <span class="native-name">{{ lang.native }}</span>
          <span class="english-name">{{ lang.name }}</span>
        </div>
        <div class="radio-indicator">
          <div v-if="tempLanguage === lang.code" class="inner-dot"></div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" color="#a855f7" @click="handleConfirm">
          {{ t('chat.saveChanges') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { setUserLanguage } from '@/i18n'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])
const { t, locale } = useI18n()

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const currentLanguage = computed(() => locale.value || 'en')
const tempLanguage = ref('en')

const LocalLang = [
  { name: 'English', code: 'en', englishName: 'English' },
  { name: 'العربية', code: 'ar', englishName: 'Arabic' },
  { name: 'Deutsch', code: 'de', englishName: 'German' },
  { name: 'Français', code: 'fr', englishName: 'French' },
  { name: 'हिन्दी', code: 'hi', englishName: 'Hindi' },
  { name: '日本語', code: 'ja', englishName: 'Japanese' },
  { name: '繁體中文', code: 'zh-Hant', englishName: 'Traditional Chinese' },
  { name: 'Español', code: 'es', englishName: 'Spanish' },
  { name: 'Português', code: 'pt-BR', englishName: 'Portuguese' },
  { name: 'Italiano', code: 'it', englishName: 'Italian' },
  { name: 'Русский', code: 'ru', englishName: 'Russian' }
]

const languages = LocalLang.map((item) => ({
  native: item.name,
  name: item.englishName,
  code: item.code
}))

watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      tempLanguage.value = currentLanguage.value
    }
  },
  { immediate: true }
)

const handleCancel = () => {
  visible.value = false
}

const handleConfirm = () => {
  setUserLanguage(tempLanguage.value)
  visible.value = false
}
</script>

<style lang="scss">
$bg-dark: #181820;
$bg-hover: #2a2a35;
$text-main: #ffffff;
$text-sub: #8a8a9a;
$accent-color: #a855f7;
$border-color: #33333e;

:deep(.el-overlay) {
  background-color: rgba(0, 0, 0, 0.3) !important;
}

.custom-app-lang-dialog {
  background-color: $bg-dark !important;
  border-radius: 12px !important;
  border: 1px solid $border-color;
  max-height: 92dvh;
  display: flex;
  flex-direction: column;
  width: 600px !important;
  max-width: 95vw !important;

  @media (min-width: 768px) {
    width: 520px !important;
    margin: 70px 14px 0 auto !important;
  }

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
    flex: 1;
    overflow: hidden;
  }

  .language-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 12px;
    max-height: 64dvh;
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
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 2px solid $text-sub;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;

        .inner-dot {
          width: 8px;
          height: 8px;
          background-color: $accent-color;
          border-radius: 50%;
        }
      }
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
  }
}
</style>

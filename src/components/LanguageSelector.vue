<template>
  <div class="language-selector">
    <label>{{ $t('settings.language') || 'Language' }}</label>
    <div class="language-options">
      <button
        v-for="lang in languages"
        :key="lang.code"
        :class="['lang-btn', { active: currentLanguage === lang.code }]"
        @click="selectLanguage(lang.code)"
      >
        {{ lang.name }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { setUserLanguage } from '@/i18n/index.js'

const { locale } = useI18n()

const languages = [
  { code: 'en', name: 'English' },
  { code: 'ja', name: '日本語' }
]

const currentLanguage = ref('en')

onMounted(() => {
  currentLanguage.value = locale.value || 'en'
})

const selectLanguage = (langCode) => {
  currentLanguage.value = langCode
  setUserLanguage(langCode)
  console.log(`[LanguageSelector] Language changed to: ${langCode}`)
}
</script>

<style scoped>
.language-selector {
  padding: 16px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
}

label {
  display: block;
  margin-bottom: 12px;
  font-weight: 600;
  color: #fff;
  font-size: 14px;
}

.language-options {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.lang-btn {
  padding: 8px 16px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  background: transparent;
  color: #fff;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.lang-btn:hover {
  border-color: rgba(255, 255, 255, 0.4);
  background: rgba(255, 255, 255, 0.05);
}

.lang-btn.active {
  border-color: #6366f1;
  background: rgba(99, 102, 241, 0.2);
  color: #6366f1;
}
</style>

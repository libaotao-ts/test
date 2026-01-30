<template>
  <el-dialog
    :model-value="modelValue"
    @update:model-value="handleClose"
    title="Language Settings"
    class="custom-lang-dialog"
    :close-on-click-modal="false"
    append-to-body
    @open="syncState"
  >
    <div class="scope-selection">
      <div class="scope-info">
        <el-avatar :size="32" :src="characterAvatar" />
        <span class="label">Only for the current chat</span>
      </div>
      <el-switch
        v-model="localIsCurrentChatOnly"
        style="--el-switch-on-color: #a855f7; --el-switch-off-color: #4b5563"
      />
    </div>

    <div class="language-grid">
      <div
        v-for="lang in languages"
        :key="lang.code"
        class="lang-item"
        :class="{ active: localSelectedLang === lang.code }"
        @click="localSelectedLang = lang.code"
      >
        <div class="lang-text">
          <span class="native-name">{{ lang.native }}</span>
          <span class="english-name">{{ lang.name }}</span>
        </div>

        <div class="lang_default"><span>Default</span></div>
        
        <div class="radio-indicator">
          <div v-if="localSelectedLang === lang.code" class="inner-dot"></div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">Cancel</el-button>
        <el-button type="primary" color="#a855f7" @click="handleConfirm">
          Save Changes
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  defaultLang: { type: String, default: 'en' },
  defaultChatScope: { type: Boolean, default: true },
  characterAvatar: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue', 'confirm'])
const localSelectedLang = ref('')
const localIsCurrentChatOnly = ref(true)

const languages = [
  { name: 'English', native: 'English', code: 'en' },
  { name: 'French', native: 'Français', code: 'fr' },
  { name: 'German', native: 'Deutsch', code: 'de' },
  { name: 'Spanish', native: 'Español', code: 'es' },
  { name: 'Italian', native: 'Italiano', code: 'it' },
  { name: 'Portuguese', native: 'Português', code: 'pt' },
  { name: 'Chinese', native: '中文', code: 'zh' },
  { name: 'Japanese', native: '日本語', code: 'ja' },
  { name: 'Korean', native: '한국어', code: 'ko' },
  { name: 'Arabic', native: 'العربية', code: 'ar' },
  { code: 'hi', native: 'हिन्दी', name: 'Hindi' },
]

const syncState = () => {
  localSelectedLang.value = props.defaultLang
  localIsCurrentChatOnly.value = props.defaultChatScope
}

const handleClose = () => {
  emit('update:modelValue', false)
}

const handleConfirm = () => {
  emit('confirm', {
    lang: localSelectedLang.value,
    scopeCurrentChat: localIsCurrentChatOnly.value
  })
  handleClose()
}
</script>

<style lang="scss">
// 变量
$bg-dark: #181820;
$bg-card: #21212b;
$bg-hover: #2a2a35;
$text-main: #ffffff;
$text-sub: #8a8a9a;
$accent-color: #a855f7;
$border-color: #33333e;

.custom-lang-dialog {
  background-color: $bg-dark !important;
  border-radius: 12px !important;
  border: 1px solid $border-color;
  
  // 默认宽度（PC宽屏）
  width: 600px !important; 
  max-width: 95vw !important;

  // 当屏幕小于 768px (平板/小屏) 时
  @media (max-width: 768px) {
    width: 90% !important; // 宽度变为屏幕的 90%
    margin-top: 20vh !important; // 调整垂直位置
  }

  // 当屏幕小于 480px (手机) 时
  @media (max-width: 480px) {
    width: 100% !important;
    border-radius: 12px 12px 0 0 !important;
    margin-bottom: 0;
    margin-top: auto;
    position: absolute;
    bottom: 0;
    left: 0;
  }

  .el-dialog__header {
    border-bottom: 1px solid $border-color;
    padding: 20px;
    margin-right: 0;
    .el-dialog__title { color: $text-main; font-weight: 600; }
  }

  .el-dialog__body {
    padding: 20px;
    color: $text-main;
  }

  .scope-selection {
    background-color: $bg-card;
    border: 1px solid $border-color;
    border-radius: 8px;
    padding: 12px 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    
    // 小屏适配：如果文字太长，允许换行
    @media (max-width: 480px) {
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
      
      .el-switch {
        align-self: flex-end;
      }
    }

    .scope-info {
      display: flex;
      align-items: center;
      gap: 12px;
      .label { font-weight: 500; color: $text-main; }
    }
  }

  .language-grid {
    display: grid;

    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    
    gap: 12px;
    
    // 限制高度，使用 vh 单位适应不同高度的屏幕
    max-height: 52vh; 
    overflow-y: auto;
    padding-right: 5px;

    &::-webkit-scrollbar { width: 6px; }
    &::-webkit-scrollbar-thumb { background: #3f3f4b; border-radius: 3px; }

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

      &:hover { background-color: $bg-hover; }

      &.active {
        border-color: $accent-color;
        background-color: rgba($accent-color, 0.1);
        .radio-indicator { border-color: $accent-color; }
      }

      .lang-text {
        display: flex;
        flex-direction: column;
        .native-name { font-size: 14px; color: $text-main; font-weight: 500; }
        .english-name { font-size: 12px; color: $text-sub; }
      }

      .lang_default {
        background: #A888FF33;
        padding: 2px 6px;
        position: absolute;
        border-radius: 15px;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        border: 1px solid #A888FF;
        font-size: 12px;
        span {
          background: linear-gradient(104.5deg, #FFFFFF -2.37%, #A888FF 92.01%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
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
        flex-shrink: 0; // 防止挤压

        .inner-dot {
          width: 8px;
          height: 8px;
          background-color: $accent-color;
          border-radius: 50%;
        }
      }
    }
  }
}
</style>
<template>
  <div class="prompt-editor">
    <textarea
      ref="textarea"
      :id="inputId"
      :value="modelValue"
      :maxlength="maxlength"
      :placeholder="$t('aiCreation.promptPlaceholder')"
      @input="updateValue"
      @wheel="handleTextareaWheel"
    ></textarea>
    <div class="prompt-footer">
      <span class="character-count">{{ modelValue.length }}/{{ maxlength }}</span>
      <div class="prompt-actions">
        <button type="button" :disabled="!modelValue || isLoading" @click="clear">
          {{ $t('common.clear') }}
        </button>
        <button
          class="ai-writer-button"
          type="button"
          :disabled="isLoading"
          @click="requestAiWriter"
        >
          <span aria-hidden="true">✦</span>
          {{ isLoading ? $t('common.loading') : $t('aiCreation.aiWriter') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  aiWriterLoading: { type: Boolean, default: false },
  maxlength: { type: Number, default: 1500 },
  inputId: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue', 'ai-writer'])

const textarea = ref(null)
const localLoading = ref(false)
const observedParentLoading = ref(false)
const isLoading = computed(() => props.aiWriterLoading || localLoading.value)

const updateValue = event => {
  emit('update:modelValue', event.target.value.slice(0, props.maxlength))
}

const handleTextareaWheel = event => {
  const target = event.currentTarget
  if (target.scrollHeight > target.clientHeight) {
    event.stopPropagation()
  }
}

const clear = () => emit('update:modelValue', '')

const requestAiWriter = () => {
  if (isLoading.value) return
  localLoading.value = true
  observedParentLoading.value = false
  emit('ai-writer')
}

watch(
  () => props.aiWriterLoading,
  loading => {
    if (loading) observedParentLoading.value = true
    if (!loading && observedParentLoading.value) {
      localLoading.value = false
      observedParentLoading.value = false
    }
  }
)

const focus = () => {
  textarea.value?.focus({ preventScroll: true })
  textarea.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

defineExpose({ focus })
</script>

<style lang="scss" scoped>
.prompt-editor {
  overflow: hidden;
  border: 1px solid #303039;
  border-radius: 14px;
  background: #16161c;
}

textarea {
  width: 100%;
  min-height: 150px;
  display: block;
  resize: none;
  border: 0;
  padding: 14px;
  outline: none;
  background: transparent;
  color: #ffffff;
  font: inherit;
  line-height: 1.5;
  scrollbar-color: #3f3f4b transparent;
  scrollbar-width: thin;

  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    border-radius: 999px;
    margin-block: 8px;
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    border: 2px solid transparent;
    border-radius: 999px;
    background: #3f3f4b;
    background-clip: padding-box;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: #826efe;
    background-clip: padding-box;
  }

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: -2px;
  }

  &::placeholder {
    color: #777781;
  }
}

// 视口高度不足时优先压缩提示词输入框，低于 600px 直接隐藏，避免遮挡右侧的生成进度和动画播放
@media (max-height: 800px) and (min-height: 701px) {
  textarea {
    min-height: 72px;
  }
}

@media (max-height: 700px) and (min-height: 601px) {
  textarea {
    min-height: 48px;
  }
}

@media (max-height: 600px) {
  .prompt-editor {
    display: none;
  }
}

.prompt-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-top: 1px solid #303039;
}

.character-count {
  color: #777781;
  font-size: 12px;
}

.prompt-actions {
  display: flex;
  gap: 8px;

  button {
    min-width: 44px;
    min-height: 44px;
    border: 1px solid #3b3b45;
    border-radius: 8px;
    padding: 6px 11px;
    background: #25252c;
    color: #ffffff;
    font: inherit;

    &:disabled {
      cursor: not-allowed;
      opacity: 0.55;
    }

    &:focus-visible {
      outline: 2px solid #f4c680;
      outline-offset: 2px;
    }
  }

  .ai-writer-button {
    border-color: #665096;
    background: #3b2d56;
    color: #f0e7ff;
  }
}
</style>

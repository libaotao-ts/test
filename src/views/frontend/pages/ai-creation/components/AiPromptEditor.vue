<template>
  <div class="prompt-editor">
    <textarea
      :id="inputId"
      :value="modelValue"
      :maxlength="maxlength"
      :placeholder="$t('aiCreation.promptPlaceholder')"
      @input="updateValue"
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

const localLoading = ref(false)
const observedParentLoading = ref(false)
const isLoading = computed(() => props.aiWriterLoading || localLoading.value)

const updateValue = event => {
  emit('update:modelValue', event.target.value.slice(0, props.maxlength))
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
  resize: vertical;
  border: 0;
  padding: 14px;
  outline: none;
  background: transparent;
  color: #ffffff;
  font: inherit;
  line-height: 1.5;

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: -2px;
  }

  &::placeholder {
    color: #777781;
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

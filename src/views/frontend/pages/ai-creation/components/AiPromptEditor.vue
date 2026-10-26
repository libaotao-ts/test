<template>
  <div class="prompt-editor">
    <!-- 受控输入框：文本值始终由父工作区持有，本组件只通过 v-model 事件回传。 -->
    <textarea
      ref="textarea"
      :id="inputId"
      :value="modelValue"
      :maxlength="maxlength"
      :placeholder="$t('aiCreation.promptPlaceholder')"
      @input="updateValue"
      @wheel="handleTextareaWheel"
    ></textarea>
    <!-- 底部区域统一承载字符统计、清空和 AI Writer 入口。 -->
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

/**
 * AI Creation 提示词编辑器。
 *
 * Props：modelValue 为受控提示词，aiWriterLoading 为父工作区真实请求状态。
 * Emits：update:modelValue 更新输入，ai-writer 只通知父组件发起文案生成，
 *        clear 只在点「清除」时发出，让父组件解除范本选中态。
 * Expose：focus 用于历史记录或预览复用提示词后重新定位编辑区。
 *
 * 边界：组件不请求 AI Writer 接口，也不决定图片/视频请求参数。
 */
const props = defineProps({
  modelValue: { type: String, default: '' },
  aiWriterLoading: { type: Boolean, default: false },
  maxlength: { type: Number, default: 1500 },
  inputId: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue', 'ai-writer', 'clear'])

const textarea = ref(null)
// emit 到父组件与父级 loading 更新之间存在一个渲染间隙，本地锁先阻止重复点击。
const localLoading = ref(false)
// 只有确认父级 loading 曾经接管过，才允许父级 false 解除本地锁。
const observedParentLoading = ref(false)
const isLoading = computed(() => props.aiWriterLoading || localLoading.value)

// ---------- 输入与滚动交互 ----------
const updateValue = event => {
  emit('update:modelValue', event.target.value.slice(0, props.maxlength))
}

const handleTextareaWheel = event => {
  const target = event.currentTarget
  if (target.scrollHeight > target.clientHeight) {
    // 文本域可滚动时不把滚轮交给外层 PerfectScrollbar，避免编辑长提示词时页面跟随滚动。
    event.stopPropagation()
  }
}

// 「清除」除了清空文字，还要通知父组件解除范本选中态：只清文字的话，范本卡片上
// 那圈金色选中边框会留着，而且生成请求依旧会带上这个范本 ID（promptInputIds）。
const clear = () => {
  emit('update:modelValue', '')
  emit('clear')
}

/**
 * 点击后立即启用本地锁，父组件开始请求并更新 loading 后再由 watcher 接管。
 */
const requestAiWriter = () => {
  if (isLoading.value) return
  localLoading.value = true
  observedParentLoading.value = false
  emit('ai-writer')
}

// 同步父工作区真实请求状态，避免 emit 后的异步渲染间隙允许用户连续点击。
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

/**
 * 对外提供聚焦能力；preventScroll 避免浏览器先跳一次，再平滑滚到编辑器造成抖动。
 */
const focus = () => {
  textarea.value?.focus({ preventScroll: true })
  textarea.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

// 历史记录或快速范本复用提示词后，由父组件主动把用户带回编辑位置。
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

    // 悬浮时文字变金色（页面强调色）。这一条也命中下面的 .ai-writer-button
    // （它自己的 color 优先级更低），两个按钮的悬浮反馈保持一致。
    // 禁用态不给反馈：清空按钮在没有输入时不可点，变色会误导。
    &:hover:not(:disabled) {
      color: #f4c680;
    }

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

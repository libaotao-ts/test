<template>
  <div class="report-modal">
    <div class="report-head">
      <div class="report-title-box">
        <h3>{{ t('chat.report.title') }}</h3>
      </div>
      <div class="report-close pointer" @click="handleClose">
        <el-icon><Close /></el-icon>
      </div>
    </div>

    <!-- Report Content - 多选标签 -->
    <div class="report-section">
      <label class="report-label">{{ t('chat.report.contentLabel') }}</label>
      <div class="report-tags">
        <div
          v-for="tag in reportTags"
          :key="tag"
          class="report-tag pointer"
          :class="{ active: selectedTags.includes(tag) }"
          @click="toggleTag(tag)"
        >
          {{ t(`chat.report.tags.${tag}`) }}
        </div>
      </div>
    </div>

    <!-- Report Description -->
    <div class="report-section">
      <label class="report-label">{{ t('chat.report.descriptionLabel') }}</label>
      <div class="report-textarea-wrap">
        <textarea
          v-model="description"
          class="report-textarea"
          rows="4"
          maxlength="300"
          :placeholder="t('chat.report.descriptionPlaceholder')"
        ></textarea>
        <span class="report-textarea-count">{{ description.length }}/300</span>
      </div>
    </div>

    <!-- Your Email -->
    <div class="report-section">
      <label class="report-label">{{ t('chat.report.emailLabel') }}</label>
      <input
        v-model="email"
        type="email"
        class="report-input"
        maxlength="40"
        :placeholder="t('chat.report.emailPlaceholder')"
      />
    </div>

    <button
      class="report-submit pointer"
      :disabled="!isFormValid || submitting"
      @click="submit"
    >
      {{ submitting ? t('chat.report.submitting') : t('chat.report.submit') }}
    </button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import { submitReport } from '@/utils/api'

const props = defineProps({
  userId: { type: [String, Number], default: '' },
  conversationId: { type: [String, Number], default: '' },
  messageId: { type: [String, Number], default: null }
})

const emit = defineEmits(['close', 'submitted'])
const { t } = useI18n()

// 举报标签列表
const reportTags = [
  'politicallySensitive',
  'obscenityPornography',
  'harmfulMinors',
  'vulgarTasteless',
  'violenceGore',
  'fraudulentAdvertising',
  'personalAttacks',
  'maliciousMarketing',
  'plagiarismInfringement',
  'copyrightInfringement',
  'privacyViolation',
  'otherViolations'
]

const selectedTags = ref([])
const description = ref('')
const email = ref('')
const submitting = ref(false)

// 表单验证：所有字段必填
const isFormValid = computed(() => {
  return selectedTags.value.length > 0 && description.value.trim() !== '' && email.value.trim() !== ''
})

const toggleTag = (tag) => {
  const idx = selectedTags.value.indexOf(tag)
  if (idx === -1) {
    selectedTags.value.push(tag)
  } else {
    selectedTags.value.splice(idx, 1)
  }
}

const handleClose = () => {
  if (submitting.value) return
  emit('close')
}

const submit = async () => {
  if (submitting.value || !isFormValid.value) return
  submitting.value = true
  try {
    await submitReport({
      userId: props.userId,
      title: selectedTags.value.join(', '),
      content: description.value,
      contact: email.value
    })
    ElMessage.success(t('chat.report.thanks'))
    emit('submitted')
    emit('close')
  } catch {
    ElMessage.error(t('common.unexpectedErrorTryLater'))
  } finally {
    submitting.value = false
  }
}
</script>

<style lang="scss" scoped>
.report-modal {
  width: 100%;
  background: #1b1c21;
  border-radius: 16px 16px 0 0;
  padding: 20px 16px calc(20px + env(safe-area-inset-bottom));

  .report-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 16px;

    .report-title-box {
      h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
        color: #ebebeb;
      }
    }

    .report-close {
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #aeaeae;
      font-size: 18px;
    }
  }

  .report-section {
    margin-bottom: 16px;

    .report-label {
      display: block;
      font-size: 14px;
      color: #ebebeb;
      margin-bottom: 8px;
      font-weight: 500;
    }
  }

  .report-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    .report-tag {
      padding: 6px 14px;
      border-radius: 100px;
      border: 1px solid rgba(255, 255, 255, 0.25);
      color: #ebebeb;
      font-size: 13px;
      background: transparent;
      user-select: none;
      transition: all 0.2s ease;

      &:hover {
        border-color: rgba(255, 255, 255, 0.5);
      }

      &.active {
        background: linear-gradient(110.22deg, rgba(167, 98, 215, 0.64) 19.66%, rgba(62, 49, 126, 0.64) 76.69%);
        border-color: transparent;
        color: #ffffff;
      }
    }
  }

  .report-textarea {
    width: 100%;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 10px;
    background: #2a2a35;
    color: #fff;
    font-size: 14px;
    padding: 10px 12px;
    resize: none;
    outline: none;
    box-sizing: border-box;

    &::placeholder {
      color: #777;
    }
  }

  .report-textarea-wrap {
    position: relative;

    .report-textarea {
      // 给右下角字数留出位置
      padding-bottom: 22px;
    }

    .report-textarea-count {
      position: absolute;
      right: 12px;
      bottom: 8px;
      color: #777;
      font-size: 12px;
      pointer-events: none;
    }
  }

  .report-input {
    width: 100%;
    height: 44px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 10px;
    background: #2a2a35;
    color: #fff;
    font-size: 14px;
    padding: 0 12px;
    outline: none;
    box-sizing: border-box;

    &::placeholder {
      color: #777;
    }
  }

  .report-submit {
    width: 100%;
    height: 44px;
    margin-top: 16px;
    border: none;
    border-radius: 22px;
    background: linear-gradient(to right, #9d74fe, #814fff);
    color: #fff;
    font-size: 15px;
    font-weight: 600;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
}
</style>

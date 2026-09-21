<template>
  <div class="message-review">
    <div class="review-head">
      <div class="review-title-box">
        <h3>{{ t('chat.review.title') }}</h3>
        <p>{{ t('chat.review.subtitle') }}</p>
      </div>
      <div class="review-close pointer" @click="handleClose">
        <el-icon><Close /></el-icon>
      </div>
    </div>

    <!-- 打分（仅不满意评价面板显示） -->
    <div v-if="isRateMode" class="review-stars">
      <div
        v-for="star in 5"
        :key="star"
        class="review-star pointer"
        :class="{ active: star <= rating }"
        @click="setRating(star)"
      >
        <el-icon><StarFilled /></el-icon>
      </div>
    </div>

    <div v-if="hasRating" class="review-tags">
      <div
        v-for="tag in tags"
        :key="tag.key"
        class="review-tag pointer"
        :class="{ active: selectedTags.includes(tag.value) }"
        @click="toggleTag(tag.value)"
      >
        {{ t(`chat.review.tags.${tag.key}`) }}
      </div>
    </div>

    <div class="review-input-wrap">
      <textarea
        v-model="content"
        class="review-input"
        rows="3"
        maxlength="300"
        :placeholder="t('chat.review.placeholder')"
      ></textarea>
      <span class="review-input-count">{{ content.length }}/300</span>
    </div>

    <button class="review-submit pointer" :disabled="!hasRating || submitting" @click="submit">
      {{ submitting ? t('chat.review.submitting') : t('chat.review.submit') }}
    </button>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import { messageReview } from '@/utils/api'

const props = defineProps({
  userId: { type: [String, Number], default: '' },
  conversationId: { type: [String, Number], default: '' },
  messageId: { type: [String, Number], default: null },
  // 'like'：点赞面板（固定 5 星，无打分）；'rate'：不满意打分面板（1-5 星）
  mode: { type: String, default: 'like' }
})

const emit = defineEmits(['close', 'submitted'])
const { t } = useI18n()

// 评价标签：value 为提交给后端的英文值，key 用于 i18n 展示文案；按星级分组
const TAGS_BY_LEVEL = {
  1: [
    { key: 'terrible', value: 'Terrible' },
    { key: 'forgotWhoTheyAre', value: 'Completely forgot who they are' },
    { key: 'brokenText', value: 'Broken text' },
    { key: 'offensive', value: 'Offensive' }
  ],
  2: [
    { key: 'outOfCharacter', value: 'Out of character' },
    { key: 'poorFlow', value: 'Poor flow' },
    { key: 'irrelevantAnswers', value: 'Irrelevant answers' },
    { key: 'boring', value: 'Boring' }
  ],
  3: [
    { key: 'averageResponse', value: 'Average response' },
    { key: 'repetitivePhrases', value: 'Repetitive phrases' },
    { key: 'missedContext', value: 'Missed some context' },
    { key: 'lackOfEnthusiasm', value: 'Lack of enthusiasm' }
  ],
  4: [
    { key: 'goodButSlow', value: 'Good but slightly slow' },
    { key: 'minorOutOfCharacter', value: 'Minor out of character' },
    { key: 'grammarIssues', value: 'Grammar issues' },
    { key: 'moreVivid', value: 'Could be more vivid' }
  ],
  5: [
    { key: 'excellentReply', value: 'Excellent reply' },
    { key: 'perfectPersonality', value: 'Perfect personality' },
    { key: 'fastReply', value: 'Fast reply' },
    { key: 'richKnowledge', value: 'Rich knowledge' },
    { key: 'amazingContext', value: 'Amazing context understanding' }
  ]
}

const isRateMode = computed(() => props.mode === 'rate')
const rating = ref(0) // 0 表示尚未打分
const level = computed(() => (isRateMode.value ? rating.value : 5))
const hasRating = computed(() => !isRateMode.value || rating.value > 0)
const tags = computed(() => TAGS_BY_LEVEL[level.value] || [])

const selectedTags = ref([])
const content = ref('')
const submitting = ref(false)

const setRating = (star) => {
  rating.value = star
}

// 切换星级时清空已选标签（可用标签已随之变化）
watch(level, () => {
  selectedTags.value = []
})

const toggleTag = (value) => {
  const idx = selectedTags.value.indexOf(value)
  if (idx === -1) {
    selectedTags.value.push(value)
  } else {
    selectedTags.value.splice(idx, 1)
  }
}

const handleClose = () => {
  if (submitting.value) return
  emit('close')
}

const submit = async() => {
  if (submitting.value || !hasRating.value) return
  submitting.value = true
  try {
    await messageReview({
      userId: props.userId,
      conversationId: props.conversationId,
      messageId: props.messageId,
      level: level.value,
      tags: selectedTags.value,
      content: content.value
    })
    ElMessage.success(t('chat.review.thanks'))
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
  .message-review {
    width: 100%;
    background: #1b1c21;
    border-radius: 16px 16px 0 0;
    padding: 20px 16px calc(20px + env(safe-area-inset-bottom));

    .review-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;

      .review-title-box {
        h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
          color: #ebebeb;
        }

        p {
          margin: 4px 0 0;
          font-size: 13px;
          color: #aeaeae;
        }
      }

      .review-close {
        width: 28px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #aeaeae;
        font-size: 18px;
      }
    }

    .review-stars {
      display: flex;
      justify-content: center;
      gap: 10px;
      margin: 18px 0 4px;

      .review-star {
        font-size: 30px;
        color: rgba(255, 255, 255, 0.22);
        transition: color 0.15s ease, transform 0.15s ease;

        &:hover {
          transform: scale(1.12);
        }

        &.active {
          color: #ffd04b;
        }
      }
    }

    .review-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 16px 0;

      .review-tag {
        padding: 6px 14px;
        border-radius: 100px;
        border: 1px solid rgba(255, 255, 255, 0.25);
        color: #ebebeb;
        font-size: 13px;
        background: transparent;
        user-select: none;

        &.active {
          background: linear-gradient(110.22deg, rgba(167, 98, 215, 0.64) 19.66%, rgba(62, 49, 126, 0.64) 76.69%);
          border-color: transparent;
          color: #ffffff;
        }
      }
    }

    .review-input-wrap {
      position: relative;

      .review-input {
        width: 100%;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 10px;
        background: #2a2a35;
        color: #fff;
        font-size: 14px;
        padding: 10px 12px;
        // 给右下角字数留出位置
        padding-bottom: 22px;
        resize: none;
        outline: none;

        &::placeholder {
          color: #777;
        }
      }

      .review-input-count {
        position: absolute;
        right: 12px;
        bottom: 8px;
        color: #777;
        font-size: 12px;
        pointer-events: none;
      }
    }

    .review-submit {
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

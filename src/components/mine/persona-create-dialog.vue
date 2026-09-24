<template>
  <transition name="fade">
    <div v-if="visible" class="persona-dialog-mask" @click.self="$emit('close')">
      <div class="persona-dialog">
        <!-- 关闭按钮（仅创建人设态可关闭） -->
        <div v-if="mode === 'persona'" class="dialog-close pointer" @click="$emit('close')">
          <img src="@/assets/pic/action-close.png" alt="" />
        </div>

        <!-- 创建人设态 -->
        <template v-if="mode === 'persona'">
          <div class="dialog-title">{{ t('persona.createTitle') }}</div>
          <div class="dialog-desc">{{ t('persona.createDesc') }}</div>
          <div class="dialog-btn pointer" @click="$emit('create')">
            {{ t('persona.goCreate') }}
          </div>
        </template>

        <!-- 填写昵称态 -->
        <template v-else>
          <div class="dialog-title">{{ t('persona.nicknameTitle') }}</div>
          <input
            v-model.trim="name"
            class="dialog-input"
            :placeholder="t('persona.nicknamePlaceholder')"
            maxlength="18"
          />
          <div class="dialog-btn pointer" :class="{ disabled: !name }" @click="submit">
            {{ t('common.confirm') }}
          </div>
        </template>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  visible: { type: Boolean, default: false },
  // 'persona'：创建人设；'nickname'：填写昵称
  mode: { type: String, default: 'persona' }
})

const emit = defineEmits(['close', 'create', 'submit'])
const { t } = useI18n()

const name = ref('')

// 切换到填写昵称态时清空输入
watch(
  () => props.mode,
  (mode) => {
    if (mode === 'nickname') name.value = ''
  }
)

const submit = () => {
  if (!name.value) return
  emit('submit', name.value)
}
</script>

<style lang="scss" scoped>
  .persona-dialog-mask {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
  }

  .persona-dialog {
    position: relative;
    width: 320px;
    max-width: 86vw;
    padding: 32px 22px 26px;
    border-radius: 18px;
    background: #23212e;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
    display: flex;
    flex-direction: column;
    align-items: center;

    .dialog-close {
      position: absolute;
      top: 12px;
      right: 12px;
      width: 24px;
      height: 24px;

      img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
    }

    .dialog-title {
      font-size: 18px;
      font-weight: 700;
      color: #fff;
      text-align: center;
    }

    .dialog-desc {
      margin-top: 12px;
      font-size: 13px;
      color: #a79fc0;
      text-align: center;
      line-height: 1.5;
    }

    .dialog-input {
      width: 100%;
      height: 42px;
      margin-top: 18px;
      padding: 0 14px;
      border-radius: 21px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: #2c2938;
      color: #fff;
      font-size: 14px;
      outline: none;
      text-align: center;

      &::placeholder {
        color: #7a7490;
      }
    }

    .dialog-btn {
      width: 100%;
      height: 44px;
      margin-top: 20px;
      border-radius: 22px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(to right, #9d74fe, #814fff);
      color: #fff;
      font-size: 15px;
      font-weight: 600;

      &.disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }
  }

  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.2s ease;
  }

  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }
</style>

<template>
  <Transition name="fade">
    <!-- 刻意不绑定遮罩点击关闭：年龄确认只能通过「确认 / 离开」两个按钮关闭，
         点旁边的空白区域不做任何事。 -->
    <div class="age-gate-overlay" v-if="visible">
      <div class="age-gate-container">
        <!-- 图片区域 -->
        <div class="age-gate-image-wrapper">
          <img src="@/assets/images/AgeGatePopup/age.png" alt="Age Verification" class="age-gate-image" />
          <!-- 星星装饰 -->
          <div class="star star-top-left"></div>
          <div class="star star-bottom-left"></div>
          <div class="star star-right"></div>
        </div>
        <!-- 标题文字 -->
        <h2 class="age-gate-title">{{ $t('ageGate.title') }}</h2>
        <!-- 描述文字 -->
        <p class="age-gate-description">{{ $t('ageGate.description') }}</p>
        <!-- 按钮区域 -->
        <div class="age-gate-buttons">
          <button class="age-gate-btn confirm-btn" @click="handleConfirm">{{ $t('ageGate.confirm') }}</button>
          <button class="age-gate-btn leave-btn" @click="handleLeave">{{ $t('ageGate.leave') }}</button>
        </div>
        <!-- 内容区域，后续在此添加年龄确认内容 -->
        <slot></slot>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { defineProps, defineEmits, computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'close', 'confirm'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const handleConfirm = () => {
  visible.value = false
  emit('confirm')
}

const handleLeave = () => {
  window.close()
  // 如果 window.close() 不生效（现代浏览器限制），可以跳转到空白页
  window.location.href = 'about:blank'
}
</script>

<style lang="scss" scoped>
.age-gate-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  // 必须高于每日签到 / 新用户阶梯这些整屏弹窗（z-index 100100）：
  // 未确认年龄之前，年龄确认不能被它们盖在下面。
  z-index: 100200;
}

.age-gate-container {
  background: linear-gradient(141.93deg, #C77DA9 2.93%, #5E3896 20.05%, rgba(94, 49, 159, 0) 35.62%), linear-gradient(164.05deg, #6F61B4 14.36%, rgba(114, 127, 208, 0.77) 29.1%, rgba(92, 46, 159, 0) 46.19%), #F1ECFF;
  border-radius: 16px;
  padding: 24px;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.age-gate-image-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  overflow: visible;
  position: relative;
}

.age-gate-image {
  width: 70px;
  height: 70px;
  object-fit: contain;
  margin-left: 6px;
}

.star {
  position: absolute;
  width: 30px;
  height: 30px;
  background: #FFFFFF;
  clip-path: polygon(
    50% 0%,
    63% 38%,
    100% 50%,
    63% 63%,
    50% 100%,
    38% 63%,
    0% 50%,
    38% 38%
  );
}

.star-top-left {
  top: -15px;
  left: -35px;
}

.star-bottom-left {
  bottom: -15px;
  left: -15px;
  width: 15px;
  height: 15px;
}

.star-right {
  top: 50%;
  right: -35px;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
}

.age-gate-title {
  color: black;
  font-size: 24px;
  font-weight: bold;
  margin: 0 0 16px 0;
  text-align: center;
}

.age-gate-description {
  color: black;
  font-size: 14px;
  margin: 0 0 24px 0;
  text-align: center;
  line-height: 1.5;
}

.age-gate-buttons {
  width: 100%;
  max-width: 350px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.age-gate-btn {
  width: 100%;
  padding: 14px 24px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.age-gate-btn:hover {
  opacity: 0.9;
}

.confirm-btn {
  background: #7c3aed;
  color: white;
}

.leave-btn {
  background: white;
  color: #7c3aed;
  border: 2px solid #7c3aed;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

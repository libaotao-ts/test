<template>
  <!-- 挂到 body：不放在父页面容器里，避免被 overflow / 层叠上下文挡住，
       导致「点了开关却看不到确认弹窗」 -->
  <Teleport to="body">
    <div v-if="visible" class="auto-gen-dialog-mask" @click.self="emit('cancel')">
      <div class="auto-gen-dialog" role="dialog" aria-modal="true">
        <p class="auto-gen-dialog-text">{{ $t('chat.sceneToImageDescription') }}</p>
        <label class="auto-gen-all-characters">
          <input
            :checked="applyToAll"
            type="checkbox"
            @change="emit('update:applyToAll', $event.target.checked)"
          />
          <span>{{ $t('chat.applyToAllCharacters') }}</span>
        </label>
        <button type="button" class="auto-gen-confirm" @click="emit('confirm')">
          {{ $t('chat.enableAutoImage') }}
        </button>
      </div>
      <button
        type="button"
        class="auto-gen-dialog-close"
        :aria-label="$t('common.close')"
        @click="emit('cancel')"
      >×</button>
    </div>
  </Teleport>
</template>

<script setup>
// 自动生图开启前的确认弹窗。聊天页右侧栏和剧场设置共用同一套文案与交互：
// 确认时可以选择「套用到所有角色」。
defineProps({
  visible: { type: Boolean, default: false },
  applyToAll: { type: Boolean, default: false }
})

const emit = defineEmits(['confirm', 'cancel', 'update:applyToAll'])
</script>

<style lang="scss" scoped>
.auto-gen-dialog-mask {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.65);
}

.auto-gen-dialog {
  width: min(88%, 520px);
  padding: 32px 24px 24px;
  border: 1px solid rgba(130, 110, 254, 0.6);
  border-radius: 18px;
  background: linear-gradient(160deg, #1c1830 0%, #241a3d 100%);
  box-shadow: 0 12px 40px rgba(73, 44, 130, 0.4);
  text-align: center;
}

.auto-gen-dialog-text {
  margin: 0 auto 24px;
  color: #fff;
  font-size: 16px;
  line-height: 1.7;
}

.auto-gen-all-characters {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 24px;
  color: #fff;
  font-size: 16px;
}

.auto-gen-all-characters input {
  width: 20px;
  height: 20px;
  accent-color: #826efe;
}

.auto-gen-confirm {
  width: 85%;
  min-height: 48px;
  border: 0;
  border-radius: 999px;
  background: #826efe;
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
}

.auto-gen-dialog-close {
  position: absolute;
  top: calc(50% + 170px);
  left: 50%;
  border: 0;
  background: transparent;
  color: #fff;
  font-size: 38px;
  line-height: 1;
  transform: translateX(-50%);
  cursor: pointer;
}
</style>

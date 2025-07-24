<template>
  <el-button class="close-btn" :color="color" :icon="Close" :size="size" circle @click="handleClick" />
</template>

<script setup lang="ts">
import { ElButton } from 'element-plus'
import { Close } from '@element-plus/icons-vue'

const emit = defineEmits(['closeBtnClick'])

const props = withDefaults(defineProps<{
  color?: string,
  size?: 'small' | 'default' | 'large'
}>(), {
  color: '#6550E6',
  size: 'large'
})

const handleClick = () => {
  emit('closeBtnClick')
}
</script>

<style lang="scss" scoped>
.close-btn {
  :deep(.el-icon) {
    width: 24px;
    height: 24px;
    color: #333;
  }

  :deep(.el-icon svg) {
    width: 24px;
    height: 24px;
  }
}
</style>

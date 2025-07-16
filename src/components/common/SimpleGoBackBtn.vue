<template>
  <ElButton @click="handleGoBack" :icon="icon" circle/>
</template>

<script setup>
import { ElButton } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()

const props = defineProps({
  onGoBackClick: {
    type: Function,
    default: undefined
  },
  icon: {
    type: String,
    default: 'ArrowLeft'
  }
})

const handleGoBack = () => {
  if (props.onGoBackClick) {
    props.onGoBackClick()
  } else {
    // 默认返回上一页
    router.back()
  }
}
</script>

<style lang="scss" scoped>

</style>

import { onMounted, onUnmounted, ref } from 'vue'

// 设置根字体大小
export const useSetFontSize = ({ min = 10, rem = 0.5, vw = 0.6, max = 22 } = {}) => {
  const originalFontSize = ref()
  const docElement = document.documentElement

  onMounted(() => {
    originalFontSize.value = docElement.style.fontSize || '16px'

    docElement.style.fontSize = `clamp(${min}px, ${rem}rem + ${vw}vw, ${max}px)`
  })

  onUnmounted(() => {
    docElement.style.fontSize = originalFontSize.value
  })
}

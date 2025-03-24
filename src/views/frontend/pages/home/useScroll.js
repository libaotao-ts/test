import { onActivated, onMounted , onDeactivated } from 'vue'
import { useRoute } from 'vue-router'
import { trackScroll } from '@/utils/scroll'

export const useScrollMemory = () => {
    const route = useRoute()
    let stopTrack = null

    // 保存位置到 sessionStorage
    const savePosition = (pos) => {
        sessionStorage.setItem(`scroll_${route.fullPath}`, JSON.stringify(pos))
    }

    // 组件挂载时恢复位置
    onMounted(() => {
        const saved = sessionStorage.getItem(`scroll_${route.fullPath}`)
        if (saved) {
            const pos = JSON.parse(saved)
            window.scrollTo(pos.x, pos.y)
        }
    })

    // 激活时启动监听
    onActivated(() => {
        stopTrack = trackScroll(savePosition)
    })

    // 失活时停止监听
    onDeactivated(() => {
        stopTrack?.()
    })
}
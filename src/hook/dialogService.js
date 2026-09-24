import GlobalDialog from '@/components/mine/action-dialog.vue'
import i18n from '@/i18n'
import { createApp } from 'vue'

// action弹窗
const createDialog = (options) => {
  const mountNode = document.createElement('div')
  // 设置弹窗层级
  mountNode.style.zIndex = '9999'
  document.body.appendChild(mountNode)

  return new Promise((resolve) => {
    const dialogApp = createApp(GlobalDialog, {
      ...options,
      visible: true,
      // 核心优化点：通过 Props 传递回调[4](@ref)
      onConfirm: () => {
        resolve(true)
        handleDestroy()
      },
      onCancel: () => {
        resolve(false)
        handleDestroy()
      },
      'onUpdate:visible': (val) => {
        if (!val) handleDestroy()
      }
    })

    dialogApp.use(i18n)

    // 关闭会同时触发 onCancel / onCancel 里的 handleDestroy 和 onUpdate:visible 里的
    // handleDestroy，二次 removeChild 会抛 NotFoundError 并冒泡到全局 errorHandler，
    // 这里加一次守卫避免重复销毁。
    let destroyed = false
    const handleDestroy = () => {
      if (destroyed) return
      destroyed = true
      dialogApp.unmount()
      document.body.removeChild(mountNode)
    }

    dialogApp.mount(mountNode)
  })
}

export default createDialog

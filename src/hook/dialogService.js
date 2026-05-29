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

    const handleDestroy = () => {
      dialogApp.unmount()
      document.body.removeChild(mountNode)
    }

    dialogApp.mount(mountNode)
  })
}

export default createDialog

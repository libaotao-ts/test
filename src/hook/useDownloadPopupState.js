import { ref, computed } from 'vue'

const STORAGE_KEY = 'soultalk_download_popup_state'

// 全局状态
const popupStateCache = new Map()

export function useDownloadPopupState(sessionKey = 'default') {
  /**
   * 获取弹窗显示状态
   * @returns {boolean} 是否应该显示弹窗
   */
  const getPopupState = (key = sessionKey) => {
    // 先检查缓存
    if (popupStateCache.has(key)) {
      return popupStateCache.get(key)
    }

    // 从 localStorage 读取
    try {
      const stored = localStorage.getItem(`${STORAGE_KEY}:${key}`)
      if (stored !== null) {
        const state = JSON.parse(stored)
        popupStateCache.set(key, state)
        return state
      }
    } catch (error) {
      console.error('[useDownloadPopupState] Failed to read from localStorage:', error)
    }

    return true // 默认显示
  }

  /**
   * 保存弹窗显示状态
   * @param {boolean} visible - 是否显示
   */
  const setPopupState = (visible, key = sessionKey) => {
    popupStateCache.set(key, visible)

    try {
      localStorage.setItem(`${STORAGE_KEY}:${key}`, JSON.stringify(visible))
    } catch (error) {
      console.error('[useDownloadPopupState] Failed to write to localStorage:', error)
    }
  }

  /**
   * 清除特定 session 的状态
   */
  const clearPopupState = (key = sessionKey) => {
    popupStateCache.delete(key)
    try {
      localStorage.removeItem(`${STORAGE_KEY}:${key}`)
    } catch (error) {
      console.error('[useDownloadPopupState] Failed to remove from localStorage:', error)
    }
  }

  /**
   * 清除所有弹窗状态
   */
  const clearAllPopupStates = () => {
    popupStateCache.clear()
    try {
      const keys = Object.keys(localStorage)
      keys.forEach((key) => {
        if (key.startsWith(STORAGE_KEY)) {
          localStorage.removeItem(key)
        }
      })
    } catch (error) {
      console.error('[useDownloadPopupState] Failed to clear all states:', error)
    }
  }

  // 响应式状态
  const visible = ref(getPopupState())

  return {
    visible,
    getPopupState,
    setPopupState,
    clearPopupState,
    clearAllPopupStates,
    // 便捷方法：直接从 visible 保存状态
    saveState: () => setPopupState(visible.value),
    loadState: () => {
      visible.value = getPopupState()
    }
  }
}

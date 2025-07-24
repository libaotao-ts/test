// SPA（此时标准的load事件失效）的情况下保证所有资源（主要是图片）都加载完成后再显示页面
import type { App, DirectiveBinding } from 'vue'
import { ref, computed } from 'vue'

const DEFAULT_FALLBACK_IMAGE = await import('@/assets/pic/unlock-bgimg.png')
const DEFAULT_PLACEHOLDER_IMAGE = DEFAULT_FALLBACK_IMAGE

// promise式的预加载
/**
 * 预加载单个图片资源
 * @param src 图片路径
 * @returns Promise<HTMLImageElement>
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => { console.log('图片加载完成', src); resolve(img) }
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`))
    img.src = src
  })
}

/**
 * 等待所有资源加载完成的组合式API函数
 * @param imagePaths 需要预加载的图片路径数组
 * @param hideElementOnLoading 是否在加载时隐藏元素，默认为true
 * @returns 返回包含loading状态和控制函数的对象
 */
export function waitAllResourcesLoaded(
  imagePaths: string[],
  hideElementOnLoading: boolean = true
) {
  // 响应式的loading状态
  const isLoading = ref(true)
  // 响应式的元素可见性状态
  const isVisible = ref(!hideElementOnLoading)
  // 加载进度
  const loadProgress = ref(0)
  // 加载错误信息
  const loadError = ref<string | null>(null)

  /**
   * 开始预加载所有图片资源
   */
  const startLoading = async(): Promise<void> => {
    try {
      isLoading.value = true
      isVisible.value = !hideElementOnLoading
      loadError.value = null
      loadProgress.value = 0

      if (imagePaths.length === 0) {
        // 如果没有图片需要加载，直接完成
        isLoading.value = false
        isVisible.value = true
        loadProgress.value = 100
        return
      }

      // 用于跟踪已完成的图片数量
      let completedCount = 0
      const totalCount = imagePaths.length

      // 更新进度的函数
      const updateProgress = () => {
        completedCount++
        loadProgress.value = Math.round((completedCount / totalCount) * 100)
      }

      // 并行预加载所有图片
      const loadPromises = imagePaths.map((path) => {
        return loadImage(path)
          .then(() => {
            updateProgress()
          })
          .catch((error) => {
            console.warn(`Failed to load image: ${path}`, error)
            updateProgress() // 即使加载失败也更新进度
          })
      })

      // 等待所有图片加载完成（包括失败的）
      await Promise.allSettled(loadPromises)

      // 所有资源加载完成，显示元素
      isLoading.value = false
      isVisible.value = true
      loadProgress.value = 100

    } catch (error) {
      console.error('加载资源时发生错误:', error)
      loadError.value = error instanceof Error ? error.message : '加载资源失败'
      isLoading.value = false
      isVisible.value = true // 即使加载失败也显示元素
    }
  }

  /**
   * 手动设置可见性
   */
  const setVisible = (visible: boolean) => {
    isVisible.value = visible
  }

  /**
   * 重新加载资源
   */
  const reload = () => {
    startLoading()
  }

  // 计算属性：用于绑定到元素的style
  const elementStyle = computed(() => ({
    opacity: isVisible.value ? 1 : 0,
    visibility: isVisible.value ? 'visible' : 'hidden',
    transition: 'opacity 0.3s ease-in-out'
  }))

  return {
    // 响应式状态
    isLoading,
    isVisible,
    loadProgress,
    loadError,
    // 计算属性
    elementStyle,
    // 控制函数
    startLoading,
    setVisible,
    reload
  }
}

/**
 * 简化版本：只返回Promise的预加载函数
 * @param imagePaths 需要预加载的图片路径数组
 * @returns Promise<void>
 */
export async function preloadImages(imagePaths: string[]): Promise<void> {
  if (imagePaths.length === 0) {
    return Promise.resolve()
  }

  const loadPromises = imagePaths.map(path => loadImage(path))

  return Promise.allSettled(loadPromises).then(() => {
    console.log('所有图片预加载完成')
  }).catch((error) => {
    console.error('预加载图片时发生错误:', error)
  })
}

export type PreloadCallback = (el: PreloadImageElement, binding: DirectiveBinding<string | PreloadBinding>) => void;

export interface PreloadBinding {
  value: string; // 图片URL
  fallback?: string; // 备用图片URL
  useFallback?: boolean; // 是否使用备用图片
  placeholder?: string; // 占位图片URL
  usePlaceholder?: boolean; // 是否使用占位图片
  onLoadStart?: PreloadCallback; // 加载开始回调
  onLoaded?: PreloadCallback; // 加载完成回调
  onError?: (error: Event | string) => void; // 加载失败回调
}

export interface PreloadImageElement extends HTMLImageElement {
  __preloadSrc?: string;
}

// 指令式的预加载
export function preloadDirectives(app: App) {
  app.directive('preload', {
    beforeMount: async(el: PreloadImageElement, binding: DirectiveBinding<string | PreloadBinding>) => {
      // 验证元素是否为图片元素
      if (!(el instanceof HTMLImageElement)) {
        console.warn('v-preload can only be used on img elements')
        return
      }

      // 处理绑定值
      const bindingValue = typeof binding.value === 'string'
        ? { value: binding.value }
        : binding.value

      if (!bindingValue?.value) {
        console.warn('v-preload requires a valid image URL')
        return
      }

      if (bindingValue.usePlaceholder || bindingValue.usePlaceholder === undefined) {
        el.src = bindingValue.placeholder || DEFAULT_PLACEHOLDER_IMAGE
      }

      // 存储图片URL
      el.__preloadSrc = bindingValue.value

      // 触发加载开始回调
      bindingValue.onLoadStart?.(el, binding)

      // 预加载图片
      await loadImage(bindingValue.value).then(() => {
        el.src = bindingValue.value
        bindingValue.onLoaded?.(el, binding)
      }).catch((error) => {
        if (bindingValue.useFallback || bindingValue.useFallback === undefined) {
          el.src = bindingValue.fallback || DEFAULT_FALLBACK_IMAGE
        }
        bindingValue.onError?.(error)
      })
    }

    // mounted: (el: PreloadImageElement, binding: DirectiveBinding<string | PreloadBinding>) => {},

    // unmounted(el: PreloadImageElement) {}
  })
}

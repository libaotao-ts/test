/**
 * 图片预获取工具
 */
import { importImages } from './assets.ts'

// 核心图片文件名列表
const CORE_IMAGE_NAMES = [
  'logo.png',
  'logo-text.png',
  'star.png',
  'coinsIcn.png',
  'coins.png',
  'loading.svg',
  'loading2.svg',
  'send.png',
  'send2.png',
  'lock-icon.png',
  'search-icon.png',
  'back.png',
  'close.png',
  'gift.png',
  'explore.png',
  'explore-0.png',
  'chaticon.png',
  'chaticon-0.png',
  'create.png',
  'create-0.png'
]

// 次要图片文件名列表
const SECONDARY_IMAGE_NAMES = [
  'restart.png',
  'model-icon.png',
  're-icon.png',
  'right_hide.png',
  'left_hide.png',
  'star-text-btn.png',
  'upload.png',
  'fire.png',
  'add.png',
  'delete.png',
  'delete-o.png',
  'male.png',
  'female.png',
  'non-binary.png'
]

/**
 * 预获取单个图片
 * @param src - 图片URL
 * @param priority - 优先级
 */
const prefetchImage = (src: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const link = document.createElement('link')
    link.rel = 'prefetch'
    link.href = src
    link.as = 'image'

    link.onload = () => {
      console.log(`✅ 预获取成功: ${src}`)
      resolve(src)
    }

    link.onerror = () => {
      console.warn(`❌ 预获取失败: ${src}`)
      reject(new Error(`Failed to prefetch: ${src}`))
    }

    document.head.appendChild(link)
  })
}

/**
 * 批量预获取图片
 */
const batchPrefetch = async(
  imageUrls: string[],
  options: {
    concurrent?: number
    delay?: number
  } = {}
) => {
  const {
    concurrent = 3,
    delay = 100
  } = options

  for (let i = 0; i < imageUrls.length; i += concurrent) {
    const batch = imageUrls.slice(i, i + concurrent)

    try {
      await Promise.allSettled(
        batch.map(src => prefetchImage(src))
      )

      if (i + concurrent < imageUrls.length && delay > 0) {
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    } catch (error) {
      console.warn('批量预获取出错:', error)
    }
  }
}

/**
 * 根据路由预获取特定页面的图片
 */
const prefetchByRoute = async(routeName: string) => {
  const routeImageMap: Record<string, string[]> = {
    home: ['explore.png', 'lock-icon.png', 'loading.svg'],
    chat: ['send.png', 'send2.png', 'restart.png', 'model-icon.png', 'loading2.svg'],
    create: ['add.png', 'upload.png', 'star.png', 'fire.png']
  }

  const imageNames = routeImageMap[routeName]
  if (imageNames) {
    try {
      console.log(`🎯 预获取 ${routeName} 页面专用图片`)
      const images = await importImages(imageNames)
      const imageUrls = Object.values(images)
      await batchPrefetch(imageUrls, {
        concurrent: 2,
        delay: 50,
      })
    } catch (error) {
      console.warn(`路由 ${routeName} 图片预获取失败:`, error)
    }
  }
}

export {
  prefetchImage,
  batchPrefetch,
  prefetchByRoute,
  CORE_IMAGE_NAMES,
  SECONDARY_IMAGE_NAMES
}

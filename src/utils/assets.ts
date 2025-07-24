// 动态导入图片的辅助函数
const importImage = async(imagePath: string): Promise<string> => {
  try {
    // 使用动态 import 而不是 require
    const imageModule = await import(`@/assets/pic/${imagePath}`)
    return imageModule.default || imageModule
  } catch (error) {
    console.warn(`Failed to import image: ${imagePath}`, error)
    throw error
  }
}

// 批量导入图片
const importImages = async(imageNames: string[]): Promise<Record<string, string>> => {
  const imageMap: Record<string, string> = {}

  await Promise.allSettled(
    imageNames.map(async(imageName) => {
      try {
        const imageSrc = await importImage(imageName)
        imageMap[imageName] = imageSrc
      } catch (error) {
        console.warn(`Failed to load image: ${imageName}; error: ${error}`)
      }
    })
  )

  return imageMap
}

export { importImage, importImages }

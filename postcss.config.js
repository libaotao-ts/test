// postcss.config.js
const pxtorem = require('postcss-pxtorem')

// 实际为需要转换的文件
const excludeFile = [
  'SubscribePopup.vue',
  'RetainGridImg.vue',
  'GemSetmealItem.vue',
  'GemCountHeader.vue',
  'PremiumAdsBar.vue',
  'PremiumAdsBar.vue',
  'SimpleGradientStrokeText.vue',
  'unlock-photo.vue',
  'top-message.vue',
  'HomeBanner.vue',
  'benefits.vue',
  'aboutus.vue',
  'create.vue',
  'home-cate.vue',
  'role-info.vue',
  'store.vue',
  'SwiperImg.vue',
  'create-clone.vue'
]

module.exports = {
  plugins: [
    pxtorem({
      rootValue: 16, // 基准转换，渲染时会再次根据根元素的font-size进行转换
      propList: ['*'], // 所有属性都转
      unitPrecision: 5, // 保留小数位
      minPixelValue: 1, // 小于等于 1px 不转
      exclude: (file) => {
        // 如果文件名包含，返回 false（不排除 -> 即包含）
        // 否则返回 true（排除）
        return !excludeFile.some((item) => file.includes(item))
      }
    })
  ]
}

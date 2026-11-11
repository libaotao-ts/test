// 导入 svg-icon组件
import svgIconVue from "./svg-icon.vue"

/**
 * 使用webpack中提供的方法，导入指定文件夹下的资源
 * require.context方法可以传入三个参数：
 * 1、指定要搜索的目录
 * 2、是否递归搜索子目录
 * 3、匹配文件的正则表达式
 */
function importAllSvg() {
  try {
    const svgRequire = require.context("../../assets/icons", false, /\.svg$/)
    svgRequire.keys().forEach((fileName) => {
      svgRequire(fileName)
    })
    // 递归加载 social 子目录下的社媒图标
    const socialRequire = require.context("../../assets/icons/social", false, /\.svg$/)
    socialRequire.keys().forEach((fileName) => {
      socialRequire(fileName)
    })
  } catch (error) {
    console.warn('SVG icons loading error:', error)
  }
}

// 执行SVG导入
importAllSvg()

/**
 * Vue插件安装方法，接收Vue应用实例作为参数
 */
export default {
  install(app) {
    app.component("svg-icon", svgIconVue)
  }
}

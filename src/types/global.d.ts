// 全局类型声明

// 处理require动态导入
declare function require(path: string): any

// 图片文件类型声明
declare module '*.png' {
  const value: string
  export default value
}

declare module '*.jpg' {
  const value: string
  export default value
}

declare module '*.jpeg' {
  const value: string
  export default value
}

declare module '*.gif' {
  const value: string
  export default value
}

declare module '*.svg' {
  const value: string
  export default value
}

// Vue相关类型增强
declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $router: any
    $route: any
  }
}

// Window对象类型扩展
declare global {
  interface Window {
    location: Location
  }
}

// 导出空对象使其成为模块
export {} 
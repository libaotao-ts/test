import { defineComponent } from 'vue'

// 告诉 TypeScript 遇到 .vue 文件时，交给 vue 模块处理
declare module '*.vue' {
  const component: ReturnType<typeof defineComponent>
  export default component
}

declare module '*.svg' {
  const content: string
  export default content
}

declare module '*.png' {
  const content: string
  export default content
}

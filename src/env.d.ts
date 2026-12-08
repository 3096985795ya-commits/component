/// <reference types="vite/client" />

// moment 语言包（纯副作用导入，无类型声明）
declare module 'moment/locale/*'

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

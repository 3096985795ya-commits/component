import { createApp, h } from 'vue'
import moment from 'moment'
import 'moment/locale/zh-cn'
import { ElConfigProvider } from 'element-plus/es/components/config-provider/index'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import App from './App.vue'
import router from './router'
import '@/assets/scss/global.scss'

// 全局中文语言包
const app = createApp({
  render: () => h(ElConfigProvider, { locale: zhCn }, () => h(App)),
})

// 日期库统一中文
moment.locale('zh-cn')

app.use(router).mount('#app')

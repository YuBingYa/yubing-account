// 界面的启动入口：装配 Element Plus 组件库、中文语言包和路由，然后挂载到页面
import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import './assets/main.css'

createApp(App).use(ElementPlus, { locale: zhCn }).use(router).mount('#app')

import { defineConfig } from 'electron-vite'
import vue from '@vitejs/plugin-vue'

// electron-vite 的配置文件：分别负责 主进程 / 预加载脚本 / 界面 三部分的构建
export default defineConfig({
  main: {},
  preload: {},
  renderer: {
    plugins: [vue()]
  }
})

import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

// Vitest（单元测试）配置：与 electron-vite 的打包配置分开，互不影响
export default defineConfig({
  plugins: [vue()],
  test: {
    // 默认用 node 环境（纯逻辑、store、数据读写）；组件测试在文件顶部用 @vitest-environment jsdom 单独指定
    environment: 'node',
    include: ['tests/**/*.test.js']
  }
})

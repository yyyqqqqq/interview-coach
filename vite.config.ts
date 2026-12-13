import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [vue()],

  // 生产构建部署在 GitHub Pages 的子路径下
  base: mode === 'production' ? '/interview-coach/' : '/',
}))

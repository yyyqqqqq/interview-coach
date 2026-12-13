import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [vue()],

    // 本地开发时，把 /api/chat 代理到 DeepSeek，并在此处补上 Authorization。
    // 这样前端代码和线上完全一致（都请求 /api/chat），key 只存在于 .env 和本机。
    server: {
      proxy: {
        '/api/chat': {
          target: 'https://api.deepseek.com',
          changeOrigin: true,
          rewrite: () => '/chat/completions',
          headers: {
            Authorization: `Bearer ${env.VITE_DEEPSEEK_KEY ?? ''}`,
          },
        },
      },
    },
  }
})

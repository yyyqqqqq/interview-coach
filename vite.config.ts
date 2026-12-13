import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [vue()],

    // Vercel 部署在根路径，不需要 base
    base: '/',

    // 本地开发：把 /api/chat 代理到 DeepSeek，并补上 Authorization。
    // 线上由 api/chat.ts 这个 Vercel 函数承担同样的职责。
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

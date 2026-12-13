/**
 * Vercel Serverless 函数：代理 DeepSeek 聊天接口
 *
 * 作用：把 API key 留在服务端（环境变量 DEEPSEEK_KEY），前端永远拿不到。
 *
 * 部署后在 Vercel 后台配置环境变量：
 *   DEEPSEEK_KEY = sk-xxxxxxxx（注意：不带 VITE_ 前缀）
 */
import type { VercelRequest, VercelResponse } from '@vercel/node'

/** 每日配额（简单的内存计数，冷启动会重置，演示够用） */
const DAILY_LIMIT = 150
let usedCount = 0
let currentDay = new Date().toDateString()

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // 每日配额检查
  const today = new Date().toDateString()
  if (today !== currentDay) {
    currentDay = today
    usedCount = 0
  }
  if (usedCount >= DAILY_LIMIT) {
    return res.status(429).json({ error: '今日体验额度已用完，明天再来' })
  }
  usedCount++

  const key = process.env.DEEPSEEK_KEY
  if (!key) {
    return res.status(500).json({ error: '服务端未配置 DEEPSEEK_KEY' })
  }

  try {
    const upstream = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify(req.body),
    })

    const data = await upstream.json()
    return res.status(upstream.status).json(data)
  } catch (e) {
    return res
      .status(500)
      .json({ error: e instanceof Error ? e.message : '请求上游失败' })
  }
}

// 独立验证 DeepSeek 能不能出题
// 用法：在项目根目录跑 node scripts/test-api.mjs
// 需要 .env 里有 VITE_DEEPSEEK_KEY（或者直接改下面的 KEY）

import { readFileSync } from 'node:fs'

// ---- 读 .env ----
let KEY = ''
try {
  const env = readFileSync(new URL('../.env', import.meta.url), 'utf-8')
  KEY = env.match(/VITE_DEEPSEEK_KEY=(.+)/)?.[1]?.trim() ?? ''
} catch {
  // .env 不存在就忽略
}
if (!KEY || KEY.includes('在这里填')) {
  console.error('❌ 请先在 .env 里填 VITE_DEEPSEEK_KEY')
  process.exit(1)
}

const SYSTEM_PROMPT = `你是一位资深前端面试官。根据用户的岗位和难度要求生成面试题。

严格返回 JSON，不要有任何解释文字，不要用 markdown 代码块包裹。格式：
{
  "questions": [
    {
      "id": 1,
      "question": "题目内容",
      "type": "基础",
      "points": ["考察点1", "考察点2"]
    }
  ]
}

出题要求：
1. 不要问"什么是 xxx"这种背诵题，要问实际场景和取舍
2. 题目要有区分度，能看出候选人的深度
3. type 只能是：基础 / 进阶 / 场景`

const USER_PROMPT = '岗位：前端开发（Vue3 方向），难度：中级，生成 3 道题'

const t0 = Date.now()

const res = await fetch('https://api.deepseek.com/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${KEY}`,
  },
  body: JSON.stringify({
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: USER_PROMPT },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
  }),
})

const elapsed = Date.now() - t0

console.log(`HTTP ${res.status}  ${elapsed}ms`)

if (!res.ok) {
  const err = await res.text()
  console.error('❌ 请求失败：', err)
  process.exit(1)
}

const data = await res.json()
const text = data.choices?.[0]?.message?.content ?? ''

console.log('=== 原始返回 ===')
console.log(text)

console.log('\n=== 解析结果 ===')
try {
  const parsed = JSON.parse(text)
  const qs = parsed.questions ?? []
  console.log(`题目数量：${qs.length}`)
  qs.forEach((q) => {
    console.log(`\n[${q.id}] (${q.type}) ${q.question}`)
    console.log(`  考察点：${(q.points ?? []).join(' / ')}`)
  })

  const usage = data.usage ?? {}
  console.log(`\n=== 用量 ===`)
  console.log(`输入 ${usage.prompt_tokens} tokens，输出 ${usage.completion_tokens} tokens`)
} catch (e) {
  console.error('❌ JSON 解析失败：', e.message)
  console.error('说明：模型返回的不是合法 JSON，需要加强 prompt 约束')
}

// 验证评分质量：三个不同深度的回答，看分数梯度是否合理
// 用法：node scripts/test-review.mjs

import { readFileSync } from 'node:fs'

let KEY = ''
try {
  const env = readFileSync(new URL('../.env', import.meta.url), 'utf-8')
  KEY = env.match(/VITE_DEEPSEEK_KEY=(.+)/)?.[1]?.trim() ?? ''
} catch {}
if (!KEY || KEY.includes('在这里填')) {
  console.error('❌ 请先在 .env 里填 VITE_DEEPSEEK_KEY')
  process.exit(1)
}

const question = {
  question:
    '你在维护一个列表页时发现，给列表项绑定点击事件后，快速连续点击会触发多次重复请求。请说明你会如何在不修改业务逻辑的前提下解决这个问题，并解释为什么选择防抖或节流。',
  points: ['事件委托', '防抖与节流的区别', '选择依据'],
}

// 三档回答：敷衍 / 中等 / 完整
const samples = [
  '用防抖。',
  '把事件委托到父容器上，然后用防抖包住请求函数。防抖是等用户停止点击一段时间后才执行，节流是固定间隔执行。这里因为要避免重复请求，应该用防抖。',
  '用事件委托把监听挂在列表容器上，避免每个 li 都绑一个监听器，内存和性能都更好。然后用防抖包住请求，等用户停手 300ms 后只发一次。选防抖而不是节流的原因：节流是每 N 毫秒发一次，点十下还是发十次，解决不了「重复请求」这个具体问题；防抖能保证一轮快速点击只产生最后一次请求。另外要考虑用 AbortController 取消上一次的 pending 请求，否则请求仍可能并发。',
]

const SYSTEM = `你是一位严格的面试官，正在评估候选人的回答。

评分标准：
- 1-3 分：答错、离题、或几乎没答到点上
- 4-6 分：答对一部分，但缺关键点
- 7-8 分：回答完整，有一定深度
- 9-10 分：完整、准确、有实战细节或权衡思考

严格返回 JSON，不要任何解释文字：
{ "score": 7, "comment": "一句话点评" }

要求：
1. score 必须是 1-10 的整数
2. comment 不超过 40 字
3. 优先指出遗漏的关键点，不要空泛夸奖
4. 如果回答离题，score 不超过 3`

for (const [i, answer] of samples.entries()) {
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
        { role: 'system', content: SYSTEM },
        {
          role: 'user',
          content: `题目：${question.question}\n\n考察点：${question.points.join('、')}\n\n候选人的回答：${answer}`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    }),
  })

  if (!res.ok) {
    console.error(`样本 ${i + 1} 请求失败：${res.status} ${await res.text()}`)
    continue
  }

  const data = await res.json()
  const parsed = JSON.parse(data.choices[0].message.content)

  console.log(`\n[样本 ${i + 1}] 回答 ${answer.length} 字，耗时 ${Date.now() - t0}ms`)
  console.log(`  分数：${parsed.score}`)
  console.log(`  点评：${parsed.comment}`)
}

console.log('\n--- 期望梯度：样本1 → 2-3 分；样本2 → 5-6 分；样本3 → 8-9 分 ---')

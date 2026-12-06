export type Question = {
  id: number
  question: string
  type: '基础' | '进阶' | '场景'
  points: string[]
}

const ROLE_FOCUS: Record<string, string> = {
  前端开发: 'JavaScript 基础、浏览器渲染、框架原理、性能优化、组件设计',
  后端开发: '数据结构、数据库索引、并发与锁、缓存、消息队列、分布式',
  测试: '用例设计方法、边界值分析、自动化框架、Bug 定位、性能测试',
}

function buildSystemPrompt(role: string) {
  const focus = ROLE_FOCUS[role]
  // 有就写死重点，没有就交给 AI 判断
  const focusLine = focus
    ? `该岗位主要考察：${focus}`
    : `该岗位的考察重点，请你根据岗位名称自行判断`
  return `你是一位资深${role}面试官，正在面试一位候选人。

${focusLine}

根据难度生成面试题，严格返回 JSON，不要任何解释文字。格式：
{
  "questions": [
    { "id": 1, "question": "题目", "type": "基础|进阶|场景", "points": ["考察点1", "考察点2"] }
  ]
}

要求：
1. 不要问"什么是 xxx"这种背诵题，要问实际场景和取舍
2. 每个问题只问一个点，不要堆叠多个子问题
3. type 只能是：基础 / 进阶 / 场景`
}

export async function generateQuestions(params: {
  role: string
  level: string
  count: number
}): Promise<Question[]> {
  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${import.meta.env.VITE_DEEPSEEK_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: buildSystemPrompt(params.role) },
        {
          role: 'user',
          content: `难度：${params.level}，生成 ${params.count} 道题`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`API ${res.status}：${err}`)
  }

  const data = await res.json()
  const text = data.choices?.[0]?.message?.content ?? ''

  try {
    return JSON.parse(text).questions ?? []
  } catch {
    throw new Error('AI 返回的不是合法 JSON')
  }
}

export type Review = { score: number; comment: string }

export async function reviewAnswer(
  question: Question,
  answer: string,
): Promise<Review> {
  // 空答案直接给 0 分，省 token
  if (!answer.trim()) {
    return { score: 0, comment: '未作答' }
  }

  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${import.meta.env.VITE_DEEPSEEK_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `你是一位严格的面试官，正在评估候选人的回答。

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
4. 如果回答离题，score 不超过 3`,
        },
        {
          role: 'user',
          content: `题目：${question.question}

考察点：${question.points.join('、')}

候选人的回答：${answer}`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,        // 评分要稳定，别太随机
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`点评 API ${res.status}：${err}`)
  }

  const data = await res.json()
  const text = data.choices?.[0]?.message?.content ?? ''

  try {
    const parsed = JSON.parse(text)
    return {
      score: Math.max(0, Math.min(10, Number(parsed.score) || 0)),
      comment: String(parsed.comment ?? '').slice(0, 80),
    }
  } catch {
    throw new Error('点评返回的不是合法 JSON')
  }
}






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

function buildSystemPrompt(role: string, stack: string[] = []) {
  const focus = ROLE_FOCUS[role]

  // 用户选了技术 → 只考这些；没选 → 用岗位默认方向
  const focusLine =
    stack.length > 0
      ? `本次面试只考察以下技术：${stack.join('、')}。

硬性要求（违反即视为不合格）：
1. 每道题的技术点都必须落在上面列出的范围内
2. 严禁出现 React、Angular、Svelte、Next.js、jQuery、小程序、Node.js 等范围之外的框架/库/运行时
3. 不要用「与 XX 对比」的方式变相引入范围外技术
4. 若某个方向出不了足够深的题，请换范围内另一个方向，但不要越界`
      : focus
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
  stack?: string[]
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
        { role: 'system', content: buildSystemPrompt(params.role, params.stack) },

        {
          role: 'user',
          content: `难度：${params.level}，生成 ${params.count} 道题。${
            params.stack?.length
              ? `本次只考：${params.stack.join('、')}，不要出现其他技术。`
              : ''
          }`,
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

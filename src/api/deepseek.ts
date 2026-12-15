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

/* ============ 流式能力 ============ */

type StreamBody = Record<string, unknown>

/**
 * 发起流式请求，边收边回调，最后返回完整文本。
 * 用于需要"逐字出现"的场景（点评）。
 */
async function postStream(
  body: StreamBody,
  onDelta?: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${import.meta.env.VITE_DEEPSEEK_KEY}`,
    },
    body: JSON.stringify({ ...body, stream: true }),
    signal,
  })

  if (!res.ok) throw new Error(`AI 接口 ${res.status}：${await res.text()}`) //HTTP状态码非2xx（请求失败），抛出异常，附带状态码和后端返回的报错信息
  
  if (!res.body) throw new Error('当前浏览器不支持流式响应') //没有响应流，浏览器不支持流式读取
    
  

  const reader = res.body.getReader() //`getReader()` 把可读流上锁，拿到读取器，配合 while 循环逐块消费流式数据，实现大模型打字效果。
  const decoder = new TextDecoder() //TextDecoder 将二进制字节流转为文本
  let buffer = '' // 临时缓冲区，存放还没凑成一条完整 SSE 消息的零碎字符串
  let full = '' // 保存拼接好的全部完整文本

  while (true) {
    const { done, value } = await reader.read()
    if (done) break //done 为 true 时，表示读取器读取到文件末尾，循环结束 为false时，还未结束流式

    buffer += decoder.decode(value, { stream: true }) //将二进制字节流转为文本，拼接缓冲区

    // SSE 以行分隔，最后一行可能不完整，留到下一轮
    const lines = buffer.split('\n') //将缓冲区按行分割，得到所有行
    buffer = lines.pop() ?? '' //将最后一行作为缓冲区，其他行拼接成 full

    for (const raw of lines) {
      const line = raw.trim()
      if (!line.startsWith('data:')) continue

      const payload = line.slice(5).trim()
      if (payload === '[DONE]') return full

      try {
        const json = JSON.parse(payload) //将 JSON 字符串解析为js对象
        const delta = json?.choices?.[0]?.delta?.content //从js对象中提取 delta 字段，即大模型打字的内容
        if (delta) {
          full += delta
          onDelta?.(delta)
        }
      } catch {
        // 半截分片，丢弃即可
      }
    }
  }

  return full
}

/**
 * 从（可能尚未闭合的）JSON 文本里取出某个字符串字段的当前值。
 * 用于流式过程中"边收边显示 comment"。
 */
function extractStringField(buf: string, field: string): string {
  const key = `"${field}"`
  const keyPos = buf.indexOf(key)
  if (keyPos === -1) return ''

  const colonPos = buf.indexOf(':', keyPos + key.length)
  if (colonPos === -1) return ''

  const quotePos = buf.indexOf('"', colonPos + 1)
  if (quotePos === -1) return ''

  let out = ''
  let i = quotePos + 1

  while (i < buf.length) {
    const ch = buf[i]

    if (ch === '\\') {
      const next = buf[i + 1]
      if (next === undefined) break // 转义符还没收全，等下一片
      out += next === 'n' ? '\n' : next === 't' ? '\t' : next
      i += 2
      continue
    }

    if (ch === '"') break // 字段结束

    out += ch
    i++
  }

  return out
}

/**
 * 流式点评：点评文字逐字回调，结束后返回完整结构化结果。
 */
export async function reviewAnswerStream(
  question: Question,
  answer: string,
  onComment: (text: string) => void,
  signal?: AbortSignal,
): Promise<Review> {
  if (!answer.trim()) {
    return { score: 0, comment: '未作答' }
  }

  let buf = ''

  const text = await postStream(
    {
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
      temperature: 0.3,
      max_tokens: 300,
    },
    (delta) => {
      buf += delta
      const partial = extractStringField(buf, 'comment')
      if (partial) onComment(partial)
    },
    signal,
  )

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

/* ============ 整场总评（纯文本流式） ============ */

export type SummaryInput = {
  role: string
  level: string
  questions: Question[]
  answers: string[]
  reviews: Review[]
  avg: number
}

/**
 * 生成整场面试的总点评：纯文本输出，逐字回调。
 * 不用 JSON，避免流式过程中的字段提取；内容更长，适合打字机效果展示。
 */
export async function summaryStream(
  input: SummaryInput,
  onDelta: (text: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const transcript = input.questions
    .map((q, i) => {
      const r = input.reviews[i]
      return `【第${i + 1}题 · ${q.type}】${q.question}
候选人回答：${input.answers[i]?.trim() || '未作答'}
该题得分：${r?.score ?? 0} 分`
    })
    .join('\n\n')

  // postStream 回调的是增量 delta，这里累加成全文再抛给调用方
  let accumulated = ''

  return postStream(
    {
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `你是一位资深${input.role}面试官，刚刚结束一场${input.level}难度的模拟面试。

请基于整场表现写一段总评，直接以文字输出，不要 Markdown 标题、不要 JSON、不要列表符号，用自然的中文段落表达。

结构要求（共 320-420 字）：
1. 第一段：一句话给出整体判断（是否达到该岗位${input.level}水平的要求），并点出最突出的表现或最明显的问题
2. 第二段：具体指出 2-3 个优势，必须结合题目的具体内容，不要空泛夸奖
3. 第三段：具体指出 2-3 个最需要补强的方向，给出可执行的改进动作
4. 最后一句：给下一轮准备的建议

写作要求：
- 只说事实和判断，不要客套话
- 不要重复题目原文，用自己的话概括
- 用第二人称「你」称呼候选人
- 中文标点，段落之间空一行`,
        },
        {
          role: 'user',
          content: `岗位：${input.role}
难度：${input.level}
平均分：${input.avg}

逐题记录：
${transcript}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 900,
    },
    (delta) => {
      accumulated += delta
      onDelta(accumulated)
    },
    signal,
  )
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

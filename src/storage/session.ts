import type { Question } from '../api/deepseek'

export type InterviewSession = {
  id: string
  createdAt: number
  config: { role: string; level: string; count: number, stack?: string[] }
  questions: Question[]
  answers: string[]
  reviews: { score: number; comment: string }[]
  /** 整场面试的 AI 总评（长文本，报告页顶部展示） */
  summary?: string
  status: 'ongoing' | 'done'
}

const KEY = 'mini-interview:v1'

function readAll(): Record<string, InterviewSession> {   //定义读取全部会话
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Record<string, InterviewSession> //把拿到的 JSON 字符串转成 JS 对象
  } catch {
    return {}
  }
}

function writeAll(map: Record<string, InterviewSession>): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(map))
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      throw new Error('本地存储已满，请删除部分历史记录')
    }
    throw e
  }
}

export const sessionRepo = {
  list(): InterviewSession[] {
    return Object.values(readAll()).sort((a, b) => b.createdAt - a.createdAt)
  },

  get(id: string): InterviewSession | null {
    return readAll()[id] ?? null
  },

  save(session: InterviewSession): void {
    const map = readAll()
    map[session.id] = session
    writeAll(map)
  },

  remove(id: string): void {
    const map = readAll()
    delete map[id]
    writeAll(map)
  },

  exportJson(id: string): void {
    const session = readAll()[id]
    if (!session) return

    const blob = new Blob([JSON.stringify(session, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `interview-${id.slice(0, 8)}.json`
    a.click()
    URL.revokeObjectURL(url)
  },
}

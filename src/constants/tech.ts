// 各岗位可选的技术栈。按岗位预置，用户可勾选，也可自行添加。
export const TECH_STACKS: Record<string, string[]> = {
  前端开发: [
    'HTML',
    'CSS',
    'JavaScript',
    'TypeScript',
    'Vue',
    'React',
    '工程化',
    '性能优化',
    '浏览器原理',
    '网络',
  ],
  后端开发: [
    'Java',
    'Go',
    'Node.js',
    'MySQL',
    'Redis',
    '消息队列',
    '分布式',
    '并发编程',
    '微服务',
    'Linux',
  ],
  测试: [
    '测试用例设计',
    '接口测试',
    'UI 自动化',
    '性能测试',
    '缺陷管理',
    'Python',
    'SQL',
  ],
}

// 取某岗位的可选技术；没有预置时返回空数组
export function techsOf(role: string): string[] {
  return TECH_STACKS[role] ?? []
}

// 首页标签云用：把所有技术去重后合并
export const ALL_TECH = Array.from(
  new Set(Object.values(TECH_STACKS).flat()),
).sort()



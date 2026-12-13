<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sessionRepo } from '../storage/session'
import { Button } from 'mini-ui'


const route = useRoute()
const router = useRouter()

const id = route.params.id as string
const session = sessionRepo.get(id)

//计算平均分
const avg = computed(() => {   
  const rs = session?.reviews ?? []
  if (!rs.length) return 0                 // 防 0/0 = NaN
  const sum = rs.reduce((s, r) => s + r.score, 0)
  return Math.round((sum / rs.length) * 10) / 10
})

//根据平均分判断等级
function gradeOf(score: number) {
  if (score >= 9) return { label: '优秀', color: '#16a34a' }
  if (score >= 7) return { label: '良好', color: '#2563eb' }
  if (score >= 4) return { label: '及格', color: '#d97706' }
  if (score > 0) return { label: '待提高', color: '#dc2626' }
  return { label: '未作答', color: '#9ca3af' }
}

//创建时间
const createdAtText = computed(() => {
  if (!session) return ''
  const d = new Date(session.createdAt)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
})

function again(){
  router.push(`/setup`)
}
function goHistory(){
  router.push(`/history`)
}
const exporting = ref(false)

async function exportPdf() {
  if (exporting.value || !session) return

  const el = document.querySelector('.page') as HTMLElement | null
  if (!el) return

  exporting.value = true
  // 导出期间隐藏操作按钮，避免出现在 PDF 里
  el.classList.add('exporting')

  try {
    // 动态导入：只有点导出时才加载（不增加首屏体积）
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import('html2canvas'),
      import('jspdf'),
    ])

    const canvas = await html2canvas(el, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
    })

    if (!canvas.width || !canvas.height) throw new Error('canvas 渲染失败')

    const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'p' })
    const margin = 10
    const pageW = 210
    const pageH = 297
    const drawW = pageW - margin * 2
    const drawH = (canvas.height * drawW) / canvas.width
    const usableH = pageH - margin * 2

    const imgData = canvas.toDataURL('image/jpeg', 0.92)

    // 按 A4 可用高度分页，超出部分通过负偏移裁切
    let offset = 0
    let pageIndex = 0
    while (offset < drawH) {
      if (pageIndex > 0) pdf.addPage()
      pdf.addImage(imgData, 'JPEG', margin, margin - offset, drawW, drawH)
      offset += usableH
      pageIndex++
    }

    const d = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`
    pdf.save(`面试报告_${session.config.role}_${stamp}.pdf`)
  } catch (err) {
    console.error('[export pdf]', err)
    alert('导出失败，请重试或改用浏览器打印')
  } finally {
    el.classList.remove('exporting')
    exporting.value = false
  }
}
function removeReport() {
  if (!confirm('删除后无法恢复，确定删除这场面试记录吗？')) return
  sessionRepo.remove(id)
  router.push('/history')
}
</script>

<template>
  <div class="page">
   <!-- 数据不存在 -->
  <div v-if="!session" class="empty">
  <p>这份报告不存在，可能已被删除</p>
  <Button @click="router.push('/history')">去历史记录</Button>
</div>
   <!-- 数据存在 -->
    <div v-else>
      <!-- 仅打印时显示的页眉 -->
      <div class="print-header">
        <h1>面试报告</h1>
        <p>{{ session.config.role }} · {{ session.config.level }} · {{ createdAtText }}</p>
      </div>

      <!-- 顶部总览 -->
      <header class="head">
        <div class="score-block">
          <div class="score" :style="{ color: gradeOf(avg).color }">{{ avg }}</div>
          <div class="score-label">平均分</div>
        </div>
        <div class="meta">
          <span class="grade" :style="{ background: gradeOf(avg).color }">{{ gradeOf(avg).label }}</span>
          <dl>
            <div><dt>岗位</dt><dd>{{ session.config.role }}</dd></div>
            <div><dt>难度</dt><dd>{{ session.config.level }}</dd></div>
            <div><dt>题数</dt><dd>{{ session.questions.length }} 道</dd></div>
            <div><dt>时间</dt><dd>{{ createdAtText }}</dd></div>
          </dl>
        </div>
      </header>
      
      <!-- AI 整场总评 -->
      <section v-if="session?.summary" class="summary">
        <h2>AI 面试官总评</h2>
        <p class="summary-text">{{ session.summary }}</p>
      </section>

      <!-- 逐题回顾 -->
      <section class="list">
        <h2>逐题回顾</h2>
        <article v-for="(q, i) in session.questions" :key="q.id" class="item">
          <div class="item-head">
            <span class="idx">第{{ i + 1 }}题</span>
            <span class="type">{{ q.type }}</span>
            <span class="item-score"
            :style="{ color: gradeOf(session.reviews[i]?.score ?? 0).color }">
            {{ session.reviews[i]?.score ?? 0 }} 分
          </span>
          </div>
           <h3 class="q">{{ q.question }}</h3>

           <!-- 未作答 -->
          <div class="block">
            <span class="label">你的回答</span>
            <p v-if="session.answers[i]" class="text">{{ session.answers[i] }}</p>
            <p v-else class="text muted">未作答</p>
          </div>
          <!-- 点评 -->
           <div class="block">
            <span class="label">点评</span>
             <p v-if="session.reviews[i]" class="text review">{{ session.reviews[i].comment }}</p>
             <p v-else class="text muted">未点评</p>
           </div>
           <!-- 考察点 -->
            <div class="block points">
              <span class="label">考察点</span>
              <span v-for="(p, pi) in q.points" :key="pi" class="point">{{ p }}</span>
            </div>
            
        </article>
      </section>
            <!-- 操作 -->
             <footer class="actions">
              <Button type="primary" @click="again">再练一次</Button>
              <Button :loading="exporting" :disabled="exporting" @click="exportPdf">
                {{ exporting ? '导出中…' : '导出 PDF' }}
              </Button>
              <Button @click="goHistory">历史记录</Button>
              <Button type="danger" @click="removeReport">删除</Button>
             </footer>
    </div>
  </div>
</template>

<style scoped>
.page { max-width: 820px; margin: 0 auto; padding: 8px 0 48px; }

/* 顶部卡片 */
.head {
  display: flex;
  gap: 32px;
  align-items: center;
  padding: 24px;
  margin-bottom: 24px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fafafa;
}

/* 大号分数 */
.score-block { min-width: 96px; text-align: center; }
.score { font-size: 48px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
.score-label { margin-top: 6px; font-size: 12px; color: #6b7280; }

/* 等级徽标 */
.grade {
  display: inline-block;
  padding: 2px 10px;
  margin-bottom: 12px;
  border-radius: 4px;
  color: #fff;
  font-size: 12px;
}

/* 元信息网格 */
.meta { flex: 1; }
.meta dl { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 24px; margin: 0; }
.meta dl > div { display: flex; gap: 8px; font-size: 13px; }
.meta dt { color: #9ca3af; white-space: nowrap; }
.meta dd { margin: 0; color: #374151; }

/* 逐题列表 */
.list h2 { margin: 0 0 16px; font-size: 16px; font-weight: 600; color: #111827; }

/* AI 总评 */
.summary {
  margin-bottom: 28px;
  padding: 24px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fff;
}
.summary h2 {
  margin: 0 0 14px;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
}
.summary-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.95;
  color: #374151;
  white-space: pre-wrap;
  word-break: break-word;
}.item { padding: 20px; margin-bottom: 16px; border: 1px solid #e5e7eb; border-radius: 10px; background: #fff; }

.item-head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; font-size: 13px; }
.idx { color: #6b7280; }
.type { padding: 1px 8px; border-radius: 4px; background: #eff6ff; color: #2563eb; font-size: 12px; }
.item-score { margin-left: auto; font-weight: 600; font-variant-numeric: tabular-nums; }

.q { margin: 0 0 16px; font-size: 15px; font-weight: 600; line-height: 1.7; color: #111827; }

/* 内容块 */
.block { margin-bottom: 14px; }
.label { display: block; margin-bottom: 6px; font-size: 12px; color: #9ca3af; }

.text {
  margin: 0;
  padding: 10px 12px;
  border-radius: 6px;
  background: #f9fafb;
  font-size: 13px;
  line-height: 1.8;
  color: #374151;
  white-space: pre-wrap;
  word-break: break-word;
}
.text.muted { color: #9ca3af; font-style: italic; }
.text.review { background: #eff6ff; color: #1e40af; }

/* 考察点标签 */
.points { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.points .label { margin: 0; }
.point { padding: 1px 8px; border-radius: 10px; background: #f3f4f6; color: #6b7280; font-size: 12px; }

/* 底部按钮 */
.actions { display: flex; gap: 12px; margin-top: 24px; }

/* 空态 */
.empty { padding: 80px 0; text-align: center; color: #6b7280; }
.empty p { margin-bottom: 16px; }

/* 打印/导出页眉：平时隐藏，打印与导出 PDF 时显示 */
.print-header {
  display: none;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #111827;
}
.print-header h1 { margin: 0 0 4px; font-size: 20px; color: #111827; }
.print-header p { margin: 0; font-size: 12px; color: #6b7280; }

/* 导出 PDF 截图时：显示页眉、隐藏操作区 */
.exporting .print-header { display: block; }
.exporting .actions { display: none; }

/* ============ 打印 / 导出 PDF ============ */
@media print {
  @page { margin: 16mm 14mm; }

  .page { max-width: none; padding: 0; }

  /* 打印页眉 */
  .print-header {
    display: block;
  }
  .print-header h1 { margin: 0 0 4px; font-size: 20px; color: #111827; }
  .print-header p { margin: 0; font-size: 12px; color: #6b7280; }

  /* 总览卡片：去掉底色和圆角，改成下划线分隔 */
  .head {
    padding: 0 0 16px;
    margin-bottom: 20px;
    border: none;
    border-bottom: 1px solid #e5e7eb;
    border-radius: 0;
    background: none;
  }

  /* 总评：同样去装饰，避免跨页断裂 */
  .summary {
    padding: 0 0 16px;
    margin-bottom: 20px;
    border: none;
    border-bottom: 1px solid #e5e7eb;
    border-radius: 0;
    background: none;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  /* 每题一块：避免跨页断裂 */
  .item {
    padding: 0 0 18px;
    margin-bottom: 18px;
    border: none;
    border-bottom: 1px solid #e5e7eb;
    border-radius: 0;
    background: none;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  /* 内容块去掉灰底，节省墨且更接近文档排版 */
  .text { padding: 0; background: none; }
  .text.review { background: none; color: #374151; }
  .point { background: none; border: 1px solid #d1d5db; }

  /* 保留等级徽标底色 */
  .grade {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* 按钮区不进纸 */
  .actions { display: none; }
}

</style>

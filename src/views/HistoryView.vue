<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Button } from 'mini-ui'
import { sessionRepo, type InterviewSession } from '../storage/session'

const router = useRouter()

const sessions = ref(sessionRepo.list())

//删除报告
function removeOne(s: InterviewSession){
  if (!confirm(`删除「${s.config.role} · ${formatTime(s.createdAt)}」这场记录？\n删除后无法恢复。`)) return
  sessionRepo.remove(s.id)
  sessions.value = sessionRepo.list()
  
}


// 平均分 没有点评返回0
function avgOf(s: InterviewSession) {
  if (!s.reviews.length) return 0
  const sum = s.reviews.reduce((a,r) => a + r.score, 0)
  return Math.round((sum / s.reviews.length) * 10) / 10
}


// 时间格式化
function formatTime(ts: number) {
  const d = new Date(ts)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}



// 分数颜色
function scoreColor(s: InterviewSession) {
  if (!s.reviews.length) return '#9ca3af'
  const avg = avgOf(s)
  if (avg >= 9) return '#16a34a'
  if (avg >= 7) return '#2563eb'
  if (avg >= 4) return '#d97706'
  return '#dc2626'
}
  
 // 点击分流：没答完的回去答，答完的看报告
function open(s: InterviewSession) {
  if (s.status === 'ongoing') {
    router.push(`/interview/${s.id}`)
  } else {
    router.push(`/report/${s.id}`)
  }
}

</script>


<template>
  <div class="page">
  <!-- 空状态 -->
   <div v-if="!sessions.length" class="empty">
    <p>还没有面试记录</p>
    <Button @click="router.push('/setup')" type="primary">准备开始面试吧</Button>
   </div>
   <!-- 列表 -->
    <template v-else>
      <h1>历史记录 <span class="count">共{{ sessions.length }}场面试</span></h1>
      <article v-for="s in sessions" :key="s.id" class="item" @click="open(s)">
        <div class="row-1">
          <span class="role">{{ s.config.role }}</span>
          <span class="level">{{ s.config.level }}</span>
          <span class="badge" :class="s.status">{{ s.status === 'done' ? '已完成' : '进行中'}}</span>
          <span class="score" :style="{color:scoreColor(s)}">{{ s.reviews.length ? avgOf(s) + ' 分' : '—' }}</span>
        </div>
        <div class="row-2">
          <span>{{ s.questions.length }} 道题</span>
          <span class="dot">.</span>
          <span>{{ formatTime(s.createdAt) }}</span>
          <span class="go">{{ s.status === 'done' ? '查看报告 →' : '继续答题 →' }}</span>
          <span class="del" @click.stop="removeOne(s)">删除</span>
        </div>
      </article>
    </template>
  </div>
</template>

<style scoped>
.page {
  max-width: 820px;
  margin: 0 auto;
  padding: 8px 0 48px;
}

h1 {
  margin: 0 0 20px;
  font-size: 20px;
  font-weight: 600;
  color: #111827;
}

.count {
  margin-left: 8px;
  font-size: 13px;
  font-weight: 400;
  color: #9ca3af;
}

/* 卡片 */
.item {
  padding: 16px 20px;
  margin-bottom: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #fff;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.item:hover {
  border-color: #c7d2fe;
  box-shadow: 0 1px 6px rgba(37, 99, 235, 0.08);
}

/* 第一行：身份 */
.row-1 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.role {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
}

.level {
  padding: 1px 8px;
  border-radius: 4px;
  background: #f3f4f6;
  color: #6b7280;
  font-size: 12px;
}

/* 状态徽标 */
.badge {
  padding: 1px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.badge.done {
  background: #dcfce7;
  color: #16a34a;
}

.badge.ongoing {
  background: #fef3c7;
  color: #d97706;
}

/* 分数靠右 */
.score {
  margin-left: auto;
  font-size: 16px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

/* 第二行：细节 */
.row-2 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #6b7280;
}

.dot {
  color: #d1d5db;
}

.go {
  margin-left: auto;
  color: #2563eb;
}

/* 空态 */
.empty {
  padding: 100px 0;
  text-align: center;
  color: #6b7280;
}

.empty p {
  margin-bottom: 16px;
}

.del {
  color: #9ca3af;
  font-size: 13px;
}

.del:hover {
  color: #dc2626;
}

</style>


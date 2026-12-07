<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sessionRepo } from '../storage/session'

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
function exportJson() {
  sessionRepo.exportJson(id)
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
      <!-- 顶部总览 -->
      <header class="header">
        <div class="score-block">
          <div class="score" :style="{ color: gradeOf(avg).color }">{{ avg }}</div>
          <div class="score-label">平均分</div>
        </div>
        <div class="meta">
          <span class="grade" :style="{ color: gradeOf(avg).color }">{{ gradeOf(avg).label }}</span>
          <dl>
            <div><dt>岗位</dt><dd>{{ session.config.role }}</dd></div>
            <div><dt>难度</dt><dd>{{ session.config.level }}</dd></div>
            <div><dt>题数</dt><dd>{{ session.questions.length }} 道</dd></div>
            <div><dt>时间</dt><dd>{{ createdAtText }}</dd></div>
          </dl>
        </div>
      </header>
      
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
        </article>
      </section>
    </div>
  </div>
</template>

<style scoped>

</style>

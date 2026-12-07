<script setup lang="ts">
import { computed, ref,onBeforeUnmount } from 'vue'
import { useRoute, useRouter} from 'vue-router'
import { Button,toast } from 'mini-ui'
import { sessionRepo } from '../storage/session'
import { reviewAnswer } from '../api/deepseek'


const route = useRoute() 
const router = useRouter()
const id = route.params.id as string

const session = ref(sessionRepo.get(id)) // 当前面试会话数据
const currentIndex = ref(0) // 当前题目索引
const reviewing = ref(false) // 点评中

const total = computed(() => session.value?.questions.length ?? 0) // 总题目数
const current = computed(() => session.value?.questions[currentIndex.value]) // 当前题目
const progress = computed(() =>  //当前进度
  total.value ? `${currentIndex.value + 1} / ${total.value}` : '',
)
const isLast = computed(() => currentIndex.value >= total.value - 1) // 是否是最后一题

let saveTimer: number | undefined

const answer = computed({
  get: () => session.value?.answers[currentIndex.value] ?? '',
  set: (v) => {
    if (session.value) session.value.answers[currentIndex.value] = v

    clearTimeout(saveTimer)
    saveTimer = setTimeout(persist, 800)
  },
})

function persist() {
  if (session.value) sessionRepo.save(session.value)
}

function prev() {
  persist()
  if (currentIndex.value > 0) currentIndex.value--
}

function next() {
  persist()
  if (!isLast.value) currentIndex.value++
}
async function handleNext() {
  // 不是最后一题：正常翻页
  if (!isLast.value) {
    next()
    return
  }

  if (!session.value) return

  reviewing.value = true
  try {
    const s = session.value //拿到当前面试会话数据

    const results = await Promise.all(
      s.questions.map((q, i) => reviewAnswer(q, s.answers[i] ?? '')),
    )

    s.reviews = results //把所有题目的点评结果存入会话
    s.status = 'done' //标记本次面试状态：已完成
    sessionRepo.save(s) //保存会话到本地存储

    router.push(`/report/${id}`) //跳转到报告页面
  } catch (e) {
    // 报错提示：点评接口出错
    toast.error(e instanceof Error ? e.message : '点评失败')
  } finally {
    // 点评完成后，关闭加载状态
    reviewing.value = false
  }
}

onBeforeUnmount(() =>{
  clearTimeout(saveTimer)
  persist()
})
</script>


<template>
  <div class="page">
    <!-- 没有题目 -->
    <div v-if="!current" class="empty">
      <p>这场面试不存在，或数据已丢失</p>
      <RouterLink to="/setup">去新建一场</RouterLink>
    </div>
    <!-- 有题目 -->
    <template v-else>
      <div class="meta">
        <span class="progress">{{ progress }}</span>
        <span class="type">{{ current.type }}</span>
      </div>
      <h2 class="question">{{ current.question }}</h2>
      <textarea v-model="answer" rows="8" placeholder="在这里作答…" />

      <div class="actions">
        <Button :disabled="currentIndex === 0 || reviewing" @click="prev()">上一题</Button>
        <Button type="primary" :loading="reviewing"  @click="handleNext()">{{ reviewing ? '点评中…' : isLast ? '完成并点评' : '下一题' }}</Button>
      </div>
    </template>
    
  </div>
</template>

<style scoped>
.page {
  max-width: 820px;      /* 3. 限制宽度，长文本好读 */
  margin: 0 auto;        /* 居中 */
  padding: 8px 0 40px;
}

/* 1. 元信息：进度和类型靠左排 */
.meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  font-size: 13px;
}

.progress {
  color: #6b7280;
  font-variant-numeric: tabular-nums;   /* 数字等宽，切换题目时不跳 */
}

/* 类型做成小标签 */
.type {
  padding: 2px 8px;
  border-radius: 4px;
  background: #eff6ff;
  color: #2563eb;
  font-size: 12px;
}

.question {
  font-size: 19px;
  font-weight: 600;
  line-height: 1.7;
  margin: 0 0 20px;
  color: #111827;
}

textarea {
  width: 100%;
  resize: none;
  box-sizing: border-box;
  padding: 14px 16px;
  min-height: 200px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.7;
  font-family: inherit;   /* 继承 body 字体，不然默认等宽 */
  outline: none;
  transition: border-color 0.2s;
}

textarea:focus {
  border-color: #409eff;
}

/* 2. 按钮组 */
.actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}

/* 4. 空态居中 */
.empty {
  padding: 80px 0;
  text-align: center;
  color: #6b7280;
}

.empty p {
  margin-bottom: 12px;
}

/* 5. 链接样式 */
.empty a {
  color: #2563eb;
  text-decoration: underline;
}

/* 题干为空时的兜底（万一 AI 少返回字段） */
.question:empty {
  color: #9ca3af;
}


</style>


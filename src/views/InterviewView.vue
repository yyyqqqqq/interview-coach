<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { useRoute, useRouter} from 'vue-router'
import { Button,toast } from 'mini-ui'
import { sessionRepo } from '../storage/session'
import { reviewAnswer, summaryStream, type Review } from '../api/deepseek'


const route = useRoute() 
const router = useRouter()
const id = route.params.id as string

const session = ref(sessionRepo.get(id)) // 当前面试会话数据
const currentIndex = ref(0) // 当前题目索引
const reviewing = ref(false) // 点评中
const phase = ref<'scoring' | 'summarizing'>('scoring') // 评分 / 写总评
const streamFull = ref('') // 已从接口收到的全部文字
const streamingText = ref('') // 当前屏幕上显示的文字

// 匀速播放：接口再快也按固定速率吐字，避免"一瞬间刷满"
const TYPE_INTERVAL = 26 // 毫秒/字，约 38 字/秒
const MAX_STEP = 3 // 单帧最多推进的字数，防止大块 chunk 瞬间刷屏
const streamDone = ref(false) // 接口是否已输出完毕
let rafId: number | undefined

function startTyper() {
  stopTyper() //先把上一轮还在跑的 raf 动画停掉，防止多个打字循环同时跑、文字错乱。
  let last = performance.now() //高精度时间戳
  let acc = 0 //时间累加器
 
  const tick = (now: number) => {
    const dt = now - last //距离上一帧过去了多少毫秒
    last = now //更新last

    const pending = streamFull.value.length - streamingText.value.length //还有多少字符等着打出来
    if (pending > 0) {
      // 只有真的有字要播时才累计时间
      acc += dt
      const step = Math.min(Math.floor(acc / TYPE_INTERVAL), pending, MAX_STEP) //// 三重限制：按攒的时间算该出几个 / 不超支 / 一帧最多 3 个
      if (step > 0) { //本轮要吐出 step 个字符
        streamingText.value = streamFull.value.slice(0, streamingText.value.length + step)
        acc -= step * TYPE_INTERVAL //扣除本次消耗掉的时间，剩下的时间留给下一轮
      }
    } else {
      // 没字可播时清零，否则下一批 chunk 到达会一次性暴冲
      acc = 0
    }

    const stillPending = streamingText.value.length < streamFull.value.length
    // 还有字符要吐出来，或者接口还没结束，就继续开启下一帧动画
    if (stillPending || !streamDone.value) { 
      rafId = requestAnimationFrame(tick)
    } else {
      rafId = undefined
    }
  }

  rafId = requestAnimationFrame(tick)
}

function stopTyper() {
  if (rafId !== undefined) {
    cancelAnimationFrame(rafId)
    rafId = undefined
  }
}

// 等播放追上接收（避免流已结束但文字还没打完就跳页）
async function waitTyperDone() {
  streamDone.value = true
  const deadline = Date.now() + 60000 // 保险：最多等 60 秒
  while (streamingText.value.length < streamFull.value.length && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, TYPE_INTERVAL))
  }
}

// 文字增长时把容器滚到底，保证光标始终可见
const streamEl = ref<HTMLElement | null>(null)
watch(streamingText, () => {
  const el = streamEl.value
  if (el) el.scrollTop = el.scrollHeight
})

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
  const s = session.value

  try {
    // 阶段一：逐题评分（并行，只为拿到分数，很快）
    phase.value = 'scoring'
    const reviews: Review[] = await Promise.all(
      s.questions.map((q, i) => reviewAnswer(q, s.answers[i] ?? '')),
    )
    s.reviews = reviews

    // 阶段二：整场总评（纯文本流式，逐字展示）
    phase.value = 'summarizing'
    streamFull.value = ''
    streamingText.value = ''
    streamDone.value = false
    startTyper()

    const avg = reviews.length
      ? Math.round((reviews.reduce((sum, r) => sum + r.score, 0) / reviews.length) * 10) / 10
      : 0

    s.summary = await summaryStream(
      {
        role: s.config.role,
        level: s.config.level,
        questions: s.questions,
        answers: s.answers,
        reviews,
        avg,
      },
      (text) => {
        streamFull.value = text
      },
    )

    // 等打字机播完再跳页
    await waitTyperDone()
    stopTyper()

    s.status = 'done' //标记本次面试状态：已完成
    sessionRepo.save(s) //保存会话到本地存储

    router.push(`/report/${id}`) //跳转到报告页面
  } catch (e) {
    // 报错提示：点评接口出错
    toast.error(e instanceof Error ? e.message : '点评失败')
  } finally {
    reviewing.value = false
    stopTyper()
    streamingText.value = ''
    streamFull.value = ''
  }
}

onBeforeUnmount(() =>{
  clearTimeout(saveTimer)
  stopTyper()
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

      <!-- 点评中：先评分，再逐字输出整场总评 -->
      <div v-if="reviewing" class="stream-panel">
        <p class="stream-label">
          {{ phase === 'scoring' ? '正在逐题评分…' : 'AI 面试官正在写整场点评…' }}
        </p>

        <div v-if="phase === 'summarizing'" ref="streamEl" class="stream-text">
          {{ streamingText }}<span class="caret" />
        </div>
        <p v-else class="stream-hint">正在计算各题得分，随后给出整场点评</p>
      </div>

      <!-- 作答态 -->
      <template v-else>
        <h2 class="question">{{ current.question }}</h2>
        <textarea v-model="answer" rows="8" placeholder="在这里作答…" />
      </template>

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

/* ===== 流式点评面板 ===== */
.stream-panel {
  padding: 20px 24px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #fafafa;
}

.stream-label {
  margin: 0 0 8px;
  font-size: 12px;
  color: #6b7280;
  font-variant-numeric: tabular-nums;
}

.stream-question {
  margin: 0 0 14px;
  padding-bottom: 12px;
  border-bottom: 1px dashed #e5e7eb;
  font-size: 14px;
  line-height: 1.7;
  color: #6b7280;
}

.stream-hint {
  margin: 8px 0 0;
  font-size: 13px;
  color: #9ca3af;
}

.stream-text {
  min-height: 260px; /* 预留高度，文字增长时容器不跳动 */
  max-height: 52vh;
  overflow-y: auto;
  font-size: 14px;
  line-height: 1.9;
  color: #111827;
  white-space: pre-wrap;
  word-break: break-word;
  scrollbar-width: thin;
}

/* 闪烁光标，提示仍在输出 */
.caret {
  display: inline-block;
  width: 2px;
  height: 1em;
  margin-left: 2px;
  vertical-align: text-bottom;
  background: #2563eb;
  animation: blink 1s steps(2, start) infinite;
}

@keyframes blink {
  to {
    visibility: hidden;
  }
}

</style>


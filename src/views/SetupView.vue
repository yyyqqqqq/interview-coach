<script setup lang="ts">
import { reactive, ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Button, Form, FormItem, Input, Select, toast } from 'mini-ui'
import { generateQuestions } from '../api/deepseek'
import { sessionRepo } from '../storage/session'
import { techsOf } from '../constants/tech'


const router = useRouter()

// 1. 表单状态
const form = reactive({
  role: '前端开发',
  level: '中级',
  count: '3',
  stack: [] as string[],
})

const customRole = ref('')
const loading = ref(false)

// 2. 选项
const roleOptions = [
  { label: '前端开发', value: '前端开发' },
  { label: '后端开发', value: '后端开发' },
  { label: '测试', value: '测试' },
  { label: '其他（自己填）', value: '__other__' },
]

const levelOptions = [
  { label: '初级', value: '初级' },
  { label: '中级', value: '中级' },
  { label: '高级', value: '高级' },
]



// 3. 提交
async function start() {
  const role = form.role === '__other__' ? customRole.value.trim() : form.role

  if (!role) {
    toast.error('请填写岗位名称')
    return
  }

  const n = Number(form.count)
  if (!Number.isInteger(n) || n < 1 || n > 10) {
    toast.error('题数请填 1-10 的整数')
    return
  }

  loading.value = true
  try {
    const questions = await generateQuestions({
      role,
      level: form.level,
      count: n,
      stack: form.stack,
    })
    const id = crypto.randomUUID()
    sessionRepo.save({
      id,
      createdAt: Date.now(),
      config: { role, level: form.level, count: n, stack: form.stack },
      questions,
      answers: new Array(questions.length).fill(''),
      reviews: [],
      status: 'ongoing',
    })

    router.push(`/interview/${id}`)
  } catch (e) {
    toast.error(e instanceof Error ? e.message : '出题失败')
  } finally {
    loading.value = false
  }
}



//   自定义技术栈

const customTech = ref('')

// 展示用的技术列表：预置 + 用户新增的
const allTechs = computed(() =>{
  const preset = techsOf(form.role)
  const extra = form.stack.filter((t) => !preset.includes(t))
  return [...preset, ...extra]
})

//点击切换选中
function toggleTech(t: string) {
  const i = form.stack.indexOf(t)
  if (i >= 0) form.stack.splice(i, 1)
  else form.stack.push(t)
}

// 添加自定义技术
function addCustomTech() {
  const t = customTech.value.trim()
  if (!t) return
  if (form.stack.includes(t)) {
    toast.error('这个技术已经加过了')
    return
  }
  form.stack.push(t)
  customTech.value = ''
}

// 监听岗位变化，清空自定义技术栈
watch(
  () => form.role,
  () => {
    form.stack = []
    customTech.value = ''
  },
)

</script>

<template>
  <div class="page">
    <div class="card">
    <h1>新建面试</h1>
     <Form :model="form" label-width="90px">
      <FormItem label="岗位">
        <div class="field">
          <Select v-model="form.role" :options="roleOptions" />
        </div>
      </FormItem>
       <FormItem v-if="form.role === '__other__'" label="岗位名称">
        <div class="field">
          <Input v-model="customRole" placeholder="例如：运维 / AI 算法 / 数据分析" />
        </div>
      </FormItem>
      <FormItem label="技术栈">
        <div class="tech">
          <p class="tech-hint">{{form.stack.length? `已选 ${form.stack.length} 个技术` : allTechs.length ? '不选则覆盖该岗位全部方向' : '该岗位没有预置技术，手动输入要考察的技术'}}</p>

          <!-- 只有有预置技术时才显示 chip 区 -->
          <div v-if="allTechs.length" class="chips" >
            <span v-for="t in allTechs" :key="t" class="chip" :class="{ active: form.stack.includes(t) }"  @click="toggleTech(t)">{{ t }}</span>
          </div>
          <Input v-model="customTech" placeholder="添加其他技术，回车确认" @keyup.enter="addCustomTech"></Input>
        </div>
      </FormItem>


      <FormItem label="难度">
        <div class="field">
          <Select v-model="form.level" :options="levelOptions" />
        </div>
      </FormItem>
      <FormItem label="题数">
        <div class="field field-narrow">
          <Input v-model="form.count" placeholder="1-10" />
        </div>
      </FormItem>
      <Button type="primary" :loading="loading" @click="start">开始面试</Button>
      </Form>
      <p v-if="loading" class="hint">AI 正在出题，请稍后...</p>
      </div>
  </div>
</template>

<style scoped>
.page {
  max-width: 800px;
  margin: 0 auto;
}

/* 短字段统一限宽，避免 Input 撑满而 Select 只有 180 */
.field {
  max-width: 320px;
}

.field-narrow {
  max-width: 140px;
}

.page h1 {
  margin: 0 0 28px;
  font-size: 20px;
  font-weight: 600;
  color: #111827;
}

/* 卡片内边距加大 */
:deep(.card) {
  padding: 40px;
}

/* 表单项之间拉开距离（label 与控件的间距在全局 style.css 里统一覆盖） */
:deep(.mini-form-item) {
  margin-bottom: 26px;
}

/* 输入框稍高一些，更舒展 */
:deep(.mini-input) {
  height: 38px;
}

.hint {
  margin-top: 16px;
  font-size: 13px;
  color: #6b7280;
}

.tech {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.tech-hint {
  margin: 0;
  padding-top: 9px;      /* 跟 label 的 padding-top: 8px + 字号差对齐 */
  font-size: 12px;
  color: #9ca3af;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.chip {
  padding: 5px 14px;
  border: 1px solid #dcdfe6;
  border-radius: 16px;
  background: #fff;
  font-size: 13px;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.15s;
  user-select: none;
}

.chip:hover {
  border-color: #a0cfff;
  color: #409eff;
}

.chip.active {
  border-color: #409eff;
  background: #409eff;
  color: #fff;
}
</style>

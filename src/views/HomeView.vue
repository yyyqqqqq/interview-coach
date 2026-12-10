<script setup lang="ts">
import { useRouter } from 'vue-router'
import { Button } from 'mini-ui'
import { ALL_TECH } from '../constants/tech'

const router = useRouter()


</script>


<template>
  <div class="page">
    <section class="hero">
  <h1>AI 面试陪练，帮你把<br />回答练到更清楚</h1>
  <p class="sub">选岗位、勾技术栈，答完立刻拿到评分和改进建议</p>
  <Button type="primary" size="large" @click="router.push('/setup')">开始一场面试吧</Button>

  <div class="tech-cloud">
    <span v-for="t in ALL_TECH" :key="t">{{ t }}</span>
  </div>
 </section>

 <section class="steps">
  <div class="step">
    <span class="num">01</span>
    <h3>选岗位和技术栈</h3>
    <p>各种岗位自行填写；技术可以多选</p>
  </div>
  <div class="step">
    <span class="num">02</span>
    <h3>逐题作答</h3>
    <p>AI 按你选的技术出题，一题一屏，随便写</p>
  </div>
  <div class="step">
    <span class="num">03</span>
    <h3>拿到评分</h3>
    <p>每题 1-10 分，并指出你漏掉了哪个关键点</p>
  </div>
 </section>
  </div>
</template>

<style scoped>
.page {
  max-width: 960px;
  margin: 0 auto;
}

/* Hero */
.hero {
  padding: 72px 0 56px;
}

h1 {
  margin: 0;
  font-size: 44px;
  font-weight: 700;
  line-height: 1.3;
  color: #111827;
  letter-spacing: -0.02em;
}

.sub {
  margin-top: 20px;
  max-width: 560px;
  font-size: 16px;
  line-height: 1.7;
  color: #6b7280;
}

/* button 用 style 撑大，或者 size="large" 自带 */
.hero :deep(.mini-button) {
  margin-top: 32px;
}

/* 技术标签云 */
.tech-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 40px;
}

.tech-cloud span {
  padding: 4px 12px;
  border-radius: 14px;
  background: #f3f4f6;
  font-size: 12px;
  color: #6b7280;
}

/* 三步 */
.steps {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  padding-bottom: 56px;
}

.step {
  padding: 24px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #fff;
}

.num {
  font-size: 12px;
  font-weight: 600;
  color: #2563eb;
  letter-spacing: 0.05em;
}

.step h3 {
  margin: 8px 0 6px;
  font-size: 15px;
  font-weight: 600;
  color: #111827;
}

.step p {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #6b7280;
}

/* 手机 */
@media (max-width: 720px) {
  .hero {
    padding: 48px 0 40px;
  }
  h1 {
    font-size: 30px;
  }
  .steps {
    grid-template-columns: 1fr;
  }
}


</style>


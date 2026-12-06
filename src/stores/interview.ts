import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Question } from '../api/deepseek'

export const useInterviewStore = defineStore('interview', () => {
  const questions = ref<Question[]>([]) //题目列表
  const answers = ref<string[]>([]) //答案
  const currentIndex = ref(0) //当前题目索引
  const reviews = ref<{ score: number; comment: string }[]>([]) //评分与点评

  const total = computed(() => questions.value.length) //总题目数
  const current = computed(() => questions.value[currentIndex.value]) //当前题目
  const isLast = computed(() => currentIndex.value >= total.value - 1) //是否是最后一题
  const progress = computed(() => `${currentIndex.value + 1} / ${total.value}`) //当前进度

  function start(list: Question[]) { //开始面试
    questions.value = list
    answers.value = new Array(list.length).fill('')
    reviews.value = []
    currentIndex.value = 0
  }

  function setAnswer(index: number, text: string) { //保存用户答案
    answers.value[index] = text
  }

  function next() { //下一道题目
    if (!isLast.value) currentIndex.value++
  }

  function prev() { //上一道题目
    if (currentIndex.value > 0) currentIndex.value--
  }

  return {
    questions, answers, currentIndex, reviews,
    total, current, isLast, progress,
    start, setAnswer, next, prev,
  }
})

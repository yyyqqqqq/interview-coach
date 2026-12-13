import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {path: '/', name: 'home', component: () => import('../views/HomeView.vue')},
    {path: '/setup', name: 'setup', component: () => import('../views/SetupView.vue')},
    {path: '/interview/:id', name: 'interview', component: () => import('../views/InterviewView.vue')},
    {path: '/report/:id', name: 'report', component: () => import('../views/ReportView.vue')},
    {path: '/history', name: 'history', component: () => import('../views/HistoryView.vue')},
  ],
})
export default router
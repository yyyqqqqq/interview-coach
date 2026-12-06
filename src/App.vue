<script setup lang="ts">


</script>

<template>
  <nav class="nav">
    <RouterLink to="/">首页</RouterLink>
    <RouterLink to="/setup">开始面试</RouterLink>
    <RouterLink to="/history">历史记录</RouterLink>
  </nav>

  <main class="main">
    <RouterView />
  </main>
</template>

<style scoped>
.nav {
  display: flex;
  gap: 16px;
  padding: 16px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.nav a {
  color: #6b7280;
  font-size: 14px;
}

.nav a.router-link-active {
  color: #2563eb;
  font-weight: 500;
}

.main {
  padding: 24px;
}
</style>
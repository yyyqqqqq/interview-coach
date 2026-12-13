<script setup lang="ts">


</script>

<template>
  <nav class="nav">
    <div class="container nav-inner">
      <RouterLink to="/" class="brand">AI 面试陪练</RouterLink>
      <div class="links">
        <RouterLink to="/setup">开始面试</RouterLink>
        <RouterLink to="/history">历史记录</RouterLink>
      </div>
    </div>
  </nav>

  <main class="main">
    <RouterView />
  </main>
</template>

<style scoped>
.nav {
  position: sticky;
  top: 0;
  z-index: 10;
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
}

.nav-inner {
  display: flex;
  align-items: center;
  gap: 40px;
  height: 56px;
}

.brand {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
  letter-spacing: -0.01em;
}

.links {
  display: flex;
  gap: 28px;
}

.links a {
  font-size: 14px;
  color: #6b7280;
  transition: color 0.15s;
}

.links a:hover {
  color: #111827;
}

.links a.router-link-active {
  color: #2563eb;
  font-weight: 500;
}

.main {
  padding: 32px 24px 64px;
}

/* 打印：隐藏导航与多余留白，让报告独占纸张 */
@media print {
  .nav {
    display: none;
  }

  .main {
    padding: 0;
  }
}

</style>
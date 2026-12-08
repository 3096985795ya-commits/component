<template>
  <div class="layout">
    <Menu />
    <main class="main">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import Menu from '@/components/Menu.vue'
</script>

<style scoped lang="scss">
.layout {
  display: flex;
  height: 100%;
}

.main {
  flex: 1;
  overflow: auto;
  padding: 16px;
}
</style>

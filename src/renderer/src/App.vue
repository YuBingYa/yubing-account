<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from './store'

const route = useRoute()
const store = useStore()

// 当前菜单高亮哪个，跟着路由走
const activeMenu = computed(() => route.path)

// 应用一打开，就把本地账本数据读进内存
onMounted(() => {
  store.loadData()
})
</script>

<template>
  <el-container class="app">
    <el-aside width="180px" class="sidebar">
      <div class="logo">🐟 鱼饼记账</div>
      <el-menu :default-active="activeMenu" router class="nav">
        <el-menu-item index="/home">🏠 记账</el-menu-item>
        <el-menu-item index="/records">📋 账单</el-menu-item>
        <el-menu-item index="/stats">📊 统计</el-menu-item>
        <el-menu-item index="/categories">🏷️ 分类</el-menu-item>
        <el-menu-item index="/settings">⚙️ 设置</el-menu-item>
      </el-menu>
    </el-aside>
    <el-main class="content">
      <router-view />
    </el-main>
  </el-container>
</template>

<style scoped>
.app {
  height: 100vh;
}
.sidebar {
  background: #2f3542;
  color: #fff;
  display: flex;
  flex-direction: column;
}
.logo {
  padding: 20px 16px;
  font-size: 20px;
  font-weight: 600;
  color: #fff;
}
.nav {
  border-right: none;
  background: transparent;
  flex: 1;
}
.nav :deep(.el-menu-item) {
  color: #a4b0be;
}
.nav :deep(.el-menu-item.is-active) {
  color: #fff;
  background: rgba(255, 255, 255, 0.08);
}
.nav :deep(.el-menu-item:hover) {
  background: rgba(255, 255, 255, 0.05);
}
.content {
  padding: 24px;
  background: #f0faf7;
}
</style>

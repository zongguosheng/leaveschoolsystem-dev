<template>
  <div class="mobile-layout">
    <!-- 顶部导航 -->
    <header class="mobile-header">
      <div class="header-content">
        <div class="left">
          <el-icon v-if="showBack" class="back-icon" @click="goBack">
            <ArrowLeft />
          </el-icon>
          <span class="title">{{ pageTitle }}</span>
        </div>
        <div class="right">
          <el-dropdown @command="handleCommand">
            <el-icon class="menu-icon"><MoreFilled /></el-icon>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="home">首页</el-dropdown-item>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="mobile-main">
      <router-view />
    </main>

    <!-- 底部导航 -->
    <nav class="mobile-tabbar" v-if="showTabbar">
      <router-link
        v-for="tab in tabList"
        :key="tab.path"
        :to="tab.path"
        class="tab-item"
        :class="{ active: isActive(tab.path) }"
      >
        <el-icon :size="24">
          <component :is="tab.icon" />
        </el-icon>
        <span>{{ tab.name }}</span>
      </router-link>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const pageTitle = computed(() => {
  return (route.meta.title as string) || '离校管理系统'
})

const showBack = computed(() => {
  return route.path !== '/student/home' && route.path !== '/teacher/home'
})

const showTabbar = computed(() => {
  return route.path.startsWith('/student') || route.path.startsWith('/teacher')
})

const isStudent = computed(() => route.path.startsWith('/student'))

const tabList = computed(() => {
  if (isStudent.value) {
    return [
      { name: '首页', path: '/student/home', icon: 'HomeFilled' },
      { name: '流程', path: '/student/process', icon: 'List' },
      { name: '我的', path: '/student/completion', icon: 'User' }
    ]
  }
  return [
    { name: '首页', path: '/teacher/home', icon: 'HomeFilled' },
    { name: '查询', path: '/teacher/search', icon: 'Search' },
    { name: '报表', path: '/teacher/report', icon: 'TrendCharts' }
  ]
})

const isActive = (path: string) => {
  return route.path === path
}

const goBack = () => {
  router.back()
}

const handleCommand = async (command: string) => {
  switch (command) {
    case 'home':
      router.push(isStudent.value ? '/student/home' : '/teacher/home')
      break
    case 'profile':
      ElMessage.info('个人中心功能开发中')
      break
    case 'logout':
      try {
        await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        userStore.logout()
        router.push('/login')
      } catch {
        // 取消
      }
      break
  }
}
</script>

<style scoped lang="scss">
.mobile-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: #f5f7fa;

  .mobile-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 50px;
    background: #fff;
    z-index: 100;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);

    .header-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 100%;
      padding: 0 16px;

      .left {
        display: flex;
        align-items: center;
        gap: 12px;

        .back-icon {
          font-size: 22px;
          cursor: pointer;
          color: #606266;
        }

        .title {
          font-size: 18px;
          font-weight: 500;
          color: #303133;
        }
      }

      .right {
        .menu-icon {
          font-size: 22px;
          cursor: pointer;
          color: #606266;
        }
      }
    }
  }

  .mobile-main {
    flex: 1;
    margin-top: 50px;
    margin-bottom: 60px;
    overflow-y: auto;
  }

  .mobile-tabbar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 60px;
    background: #fff;
    display: flex;
    justify-content: space-around;
    align-items: center;
    box-shadow: 0 -1px 4px rgba(0, 0, 0, 0.1);
    z-index: 100;

    .tab-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      color: #909399;
      text-decoration: none;
      font-size: 12px;

      &.active {
        color: #409EFF;
      }
    }
  }
}
</style>

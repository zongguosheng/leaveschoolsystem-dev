<template>
  <el-container class="admin-layout">
    <!-- 顶部导航 -->
    <el-header class="layout-header" height="64px">
      <div class="header-left">
        <img src="/logo.svg" alt="Logo" class="logo" />
        <span class="system-title">离校管理系统</span>
      </div>
      <div class="header-right">
        <!-- 全局搜索 -->
        <el-input
          v-model="searchKeyword"
          placeholder="搜索学号/姓名/手机号 (Ctrl+K)"
          prefix-icon="Search"
          class="global-search"
          @keyup.enter="handleGlobalSearch"
        />
        <!-- 用户信息 -->
        <el-dropdown trigger="click" @command="handleCommand">
          <div class="user-info">
            <el-avatar :size="32" :src="userInfo?.avatar" :icon="!userInfo?.avatar ? 'UserFilled' : undefined" />
            <span class="user-name">{{ userInfo?.name || '管理员' }}</span>
            <el-icon><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人中心</el-dropdown-item>
              <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <el-container>
      <!-- 左侧侧边栏 -->
      <el-aside
        class="layout-sidebar"
        :width="sidebarCollapsed ? '60px' : '220px'"
      >
        <el-menu
          :default-active="activeMenu"
          :collapse="sidebarCollapsed"
          :collapse-transition="false"
          :unique-opened="true"
          router
          class="sidebar-menu"
        >
          <template v-for="item in menuItems" :key="item.path">
            <!-- 一级菜单 - 有子菜单 -->
            <el-sub-menu v-if="item.children" :index="item.path">
              <template #title>
                <el-icon><component :is="item.icon" /></el-icon>
                <span>{{ item.title }}</span>
              </template>
              <template v-for="child in item.children" :key="child.path">
                <!-- 二级菜单 - 有子菜单（三级） -->
                <el-sub-menu v-if="child.children" :index="child.path">
                  <template #title>{{ child.title }}</template>
                  <el-menu-item
                    v-for="grandChild in child.children"
                    :key="grandChild.path"
                    :index="grandChild.path"
                  >
                    {{ grandChild.title }}
                  </el-menu-item>
                </el-sub-menu>
                <!-- 二级菜单 - 无子菜单 -->
                <el-menu-item v-else :index="child.path">
                  {{ child.title }}
                </el-menu-item>
              </template>
            </el-sub-menu>
            <!-- 一级菜单 - 无子菜单 -->
            <el-menu-item v-else :index="item.path">
              <el-icon><component :is="item.icon" /></el-icon>
              <template #title>{{ item.title }}</template>
            </el-menu-item>
          </template>
        </el-menu>

        <!-- 折叠按钮 -->
        <div class="collapse-trigger" @click="toggleSidebar">
          <el-icon>
            <component :is="sidebarCollapsed ? 'Expand' : 'Fold'" />
          </el-icon>
        </div>
      </el-aside>

      <!-- 主体内容区 -->
      <el-main class="layout-main">
        <!-- 面包屑导航 -->
        <el-breadcrumb separator="/" class="breadcrumb">
          <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item v-if="currentModule">{{ currentModule }}</el-breadcrumb-item>
          <el-breadcrumb-item v-if="currentPage">{{ currentPage }}</el-breadcrumb-item>
        </el-breadcrumb>

        <!-- 内容区域 -->
        <div class="content-wrapper">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'

interface MenuItem {
  path: string
  title: string
  icon: string
  children?: MenuItem[]
}

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const sidebarCollapsed = ref(false)
const searchKeyword = ref('')
const userInfo = computed(() => userStore.userInfo)

const menuItems: MenuItem[] = [
  { path: '/dashboard', title: '首页', icon: 'HomeFilled' },
  { path: '/process/overview', title: '数据总览', icon: 'View' },
  {
    path: '/checkout',
    title: '退寝管理',
    icon: 'House',
    children: [
      { path: '/building', title: '楼栋管理', icon: '' },
      { path: '/room', title: '寝室管理', icon: '' },
      { path: '/student-dorm', title: '学生住宿', icon: '' },
      { path: '/checkout/student-status', title: '学生退寝状态', icon: '' },
      { path: '/checkout/room-status', title: '寝室退寝状态', icon: '' },
      { path: '/checkout/delay', title: '延迟离校管理', icon: '' }
    ]
  },
  {
    path: '/config',
    title: '系统配置',
    icon: 'Setting',
    children: [
      { path: '/batch', title: '批次管理', icon: '' },
      { path: '/teacher-management', title: '教师管理', icon: '' },
      { path: '/student-list', title: '学生管理', icon: '' },
      { path: '/system/role-menu', title: '角色菜单配置', icon: '' },
      { path: '/checkout/config', title: '退寝配置', icon: '' },
      { path: '/process/module-config', title: '模块配置', icon: '' },
      { path: '/process/config-management', title: '流程配置', icon: '' },
      { path: '/process/info-confirm', title: '信息确认配置', icon: '' },
      { path: '/process/finance', title: '财务配置', icon: '' },
      { path: '/completion-config', title: '办结单配置', icon: '' },
      { path: '/config/chatbot', title: '小助手配置', icon: '' }
    ]
  },
  { path: '/report', title: '报表统计', icon: 'TrendCharts' }
]

const activeMenu = computed(() => route.path)

const currentModule = computed(() => {
  const moduleMap: Record<string, string> = {
    'building': '退寝管理',
    'room': '退寝管理',
    'student-dorm': '退寝管理',
    'checkout': '退寝管理',
    'batch': '系统配置',
    'student-list': '系统配置',
    'system': '系统配置',
    'config': '系统配置',
    'teacher': '系统配置',
    'process': '系统配置',
    'completion': '系统配置'
  }
  const pathParts = route.path.split('/')
  return moduleMap[pathParts[1]] || ''
})

const currentPage = computed(() => (route.meta.title as string) || '')

const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const handleGlobalSearch = () => {
  if (searchKeyword.value) {
    router.push({ path: '/student-list', query: { keyword: searchKeyword.value } })
  }
}

const handleCommand = async (command: string) => {
  switch (command) {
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
    case 'profile':
      router.push('/profile')
      break
  }
}
</script>

<style scoped>
.admin-layout {
  min-height: 100vh;
  background-color: var(--bg-page);
}

/* 顶部导航 */
.layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: var(--color-primary);
  padding: 0 var(--layout-header-padding);
  box-shadow: var(--shadow-hover);
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.logo {
  height: 40px;
  width: 40px;
  border-radius: 8px;
}

.system-title {
  color: #fff;
  font-size: var(--font-size-lg);
  font-weight: 600;
}

.header-right {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.global-search {
  width: 240px;
}

.global-search :deep(.el-input__wrapper) {
  background-color: rgba(255, 255, 255, 0.9);
}

.user-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  cursor: pointer;
  color: #fff;
}

.user-name {
  font-size: var(--font-size-sm);
}

/* 侧边栏 */
.layout-sidebar {
  background-color: #fff;
  box-shadow: var(--shadow-hover);
  transition: width var(--transition-base);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sidebar-menu {
  flex: 1;
  border-right: none;
}

.sidebar-menu:not(.el-menu--collapse) {
  width: 220px;
}

/* 选中的菜单项主色高亮 */
.sidebar-menu :deep(.el-menu-item.is-active) {
  color: #fff;
  background-color: var(--color-primary);
}

.collapse-trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  cursor: pointer;
  border-top: 1px solid var(--border-color);
  color: var(--color-text-tertiary);
}

.collapse-trigger:hover {
  background-color: var(--bg-hover);
  color: var(--color-primary);
}

/* 主内容区 */
.layout-main {
  padding: var(--layout-content-padding);
  overflow-y: auto;
  height: calc(100vh - var(--layout-header-height));
}

/* 主内容区滚动条样式 */
.layout-main::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.layout-main::-webkit-scrollbar-track {
  background: var(--bg-page);
}

.layout-main::-webkit-scrollbar-thumb {
  background: var(--color-gray-300);
  border-radius: 3px;
}

.layout-main::-webkit-scrollbar-thumb:hover {
  background: var(--color-gray-400);
}

.breadcrumb {
  margin-bottom: var(--spacing-md);
}

.content-wrapper {
  min-height: calc(100vh - var(--layout-header-height) - var(--layout-content-padding) * 2 - 40px);
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--transition-fast);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

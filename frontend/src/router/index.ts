import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/common/Login.vue'),
    meta: { public: true }
  },
  {
    path: '/',
    name: 'Layout',
    component: () => import('@/layouts/AdminLayout.vue'),
    redirect: '/dashboard',
    children: [
      // 首页
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/admin/Dashboard.vue'),
        meta: { title: '首页', icon: 'HomeFilled' }
      },

      // 批次管理
      {
        path: 'batch',
        name: 'BatchManagement',
        component: () => import('@/views/admin/BatchManagement.vue'),
        meta: { title: '批次管理', icon: 'Calendar' }
      },

      // 学生名单
      {
        path: 'student-list',
        name: 'StudentList',
        component: () => import('@/views/admin/StudentList.vue'),
        meta: { title: '学生名单', icon: 'UserFilled' }
      },

      // 流程配置
      {
        path: 'flow-config',
        name: 'FlowConfig',
        component: () => import('@/views/admin/FlowConfig.vue'),
        meta: { title: '流程配置', icon: 'Connection' }
      },
      {
        path: 'process/config-management',
        name: 'ProcessConfigManagement',
        component: () => import('@/views/admin/process/ProcessConfigManagement.vue'),
        meta: { title: '流程配置管理', icon: 'Setting' }
      },

      // 退寝管理
      {
        path: 'checkout',
        name: 'CheckoutManagement',
        component: () => import('@/views/admin/CheckoutManagement.vue'),
        meta: { title: '退寝管理', icon: 'House' }
      },

      // 报表统计
      {
        path: 'report',
        name: 'Report',
        component: () => import('@/views/admin/Report.vue'),
        meta: { title: '报表统计', icon: 'TrendCharts' }
      },

      // 系统管理
      {
        path: 'system/users',
        name: 'UserManagement',
        component: () => import('@/views/admin/system/UserManagement.vue'),
        meta: { title: '用户管理', icon: 'User' }
      },
      {
        path: 'system/roles',
        name: 'RoleManagement',
        component: () => import('@/views/admin/system/RoleManagement.vue'),
        meta: { title: '角色管理', icon: 'UserFilled' }
      },
      {
        path: 'system/menus',
        name: 'MenuManagement',
        component: () => import('@/views/admin/system/MenuManagement.vue'),
        meta: { title: '菜单管理', icon: 'Menu' }
      },
      {
        path: 'system/config',
        name: 'ConfigManagement',
        component: () => import('@/views/admin/system/ConfigManagement.vue'),
        meta: { title: '系统配置', icon: 'Setting' }
      },

      // 流程办理
      {
        path: 'process/overview',
        name: 'ProcessOverview',
        component: () => import('@/views/admin/process/ProcessOverview.vue'),
        meta: { title: '办理总览', icon: 'View' }
      },
      {
        path: 'process/info-confirm',
        name: 'InfoConfirmConfig',
        component: () => import('@/views/admin/process/InfoConfirmConfig.vue'),
        meta: { title: '信息确认配置', icon: 'User' }
      },
      {
        path: 'process/finance',
        name: 'FinanceConfig',
        component: () => import('@/views/admin/process/FinanceConfig.vue'),
        meta: { title: '财务配置', icon: 'Money' }
      },
      {
        path: 'process/boolean-modules',
        name: 'BooleanModulesConfig',
        component: () => import('@/views/admin/process/BooleanModulesConfig.vue'),
        meta: { title: '是否环节配置', icon: 'Check' }
      },
      {
        path: 'process/completion',
        name: 'CompletionConfig',
        component: () => import('@/views/admin/process/CompletionConfig.vue'),
        meta: { title: '办结单配置', icon: 'DocumentChecked' }
      },

      // 其他配置
      {
        path: 'config/home',
        name: 'HomeConfig',
        component: () => import('@/views/admin/config/HomeConfig.vue'),
        meta: { title: '首页配置', icon: 'HomeFilled' }
      },
      {
        path: 'config/chatbot',
        name: 'ChatbotConfig',
        component: () => import('@/views/admin/config/ChatbotConfig.vue'),
        meta: { title: '小助手配置', icon: 'ChatDotRound' }
      },
      {
        path: 'config/terminal',
        name: 'TerminalManagement',
        component: () => import('@/views/admin/config/TerminalManagement.vue'),
        meta: { title: '终端管理', icon: 'Monitor' }
      },
      {
        path: 'config/archive',
        name: 'ArchiveQuery',
        component: () => import('@/views/admin/config/ArchiveQuery.vue'),
        meta: { title: '归档查询', icon: 'Folder' }
      }
    ]
  },

  // 学生端
  {
    path: '/student',
    component: () => import('@/layouts/MobileLayout.vue'),
    children: [
      {
        path: 'home',
        name: 'StudentHome',
        component: () => import('@/views/student/Home.vue'),
        meta: { title: '离校首页', icon: 'HomeFilled' }
      },
      {
        path: 'info-confirm',
        name: 'StudentInfoConfirm',
        component: () => import('@/views/student/InfoConfirm.vue'),
        meta: { title: '信息确认', icon: 'User' }
      },
      {
        path: 'process',
        name: 'StudentProcess',
        component: () => import('@/views/student/Process.vue'),
        meta: { title: '流程办理', icon: 'List' }
      },
      {
        path: 'finance',
        name: 'StudentFinance',
        component: () => import('@/views/student/Finance.vue'),
        meta: { title: '财务缴费', icon: 'Money' }
      },
      {
        path: 'checkout',
        name: 'StudentCheckout',
        component: () => import('@/views/student/Checkout.vue'),
        meta: { title: '退寝办理', icon: 'House' }
      },
      {
        path: 'completion',
        name: 'StudentCompletion',
        component: () => import('@/views/student/Completion.vue'),
        meta: { title: '办结单', icon: 'DocumentChecked' }
      },
      {
        path: 'chatbot',
        name: 'StudentChatbot',
        component: () => import('@/views/student/Chatbot.vue'),
        meta: { title: '离校小助手', icon: 'ChatDotRound' }
      }
    ]
  },

  // 教师端
  {
    path: '/teacher',
    component: () => import('@/layouts/MobileLayout.vue'),
    children: [
      {
        path: 'home',
        name: 'TeacherHome',
        component: () => import('@/views/teacher/Home.vue'),
        meta: { title: '教师首页', icon: 'HomeFilled' }
      },
      {
        path: 'search',
        name: 'TeacherSearch',
        component: () => import('@/views/teacher/Search.vue'),
        meta: { title: '学生查询', icon: 'Search' }
      },
      {
        path: 'checkout',
        name: 'TeacherCheckout',
        component: () => import('@/views/teacher/Checkout.vue'),
        meta: { title: '退寝办理', icon: 'House' }
      },
      {
        path: 'report',
        name: 'TeacherReport',
        component: () => import('@/views/teacher/Report.vue'),
        meta: { title: '统计报表', icon: 'TrendCharts' }
      }
    ]
  },

  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/common/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  if (to.meta.public) {
    next()
    return
  }

  if (!userStore.token) {
    next('/login')
    return
  }

  next()
})

export default router

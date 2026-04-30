import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/common/login.vue'),
    meta: { public: true }
  },
  {
    path: '/',
    name: 'Layout',
    component: () => import('@/layouts/admin-layout.vue'),
    redirect: '/dashboard',
    children: [
      // 首页
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/admin/dashboard.vue'),
        meta: { title: '首页', icon: 'HomeFilled' }
      },

      // 批次管理
      {
        path: 'batch',
        name: 'BatchManagement',
        component: () => import('@/views/admin/batch-management.vue'),
        meta: { title: '批次管理', icon: 'Calendar' }
      },
      {
        path: 'batch/detail/:id',
        name: 'BatchDetail',
        component: () => import('@/views/admin/batch-detail.vue'),
        meta: { title: '批次详情', icon: 'Document' }
      },

      // 楼栋管理
      {
        path: 'building',
        name: 'BuildingManagement',
        component: () => import('@/views/admin/building-management.vue'),
        meta: { title: '楼栋管理', icon: 'OfficeBuilding' }
      },
      {
        path: 'building/:id',
        name: 'BuildingDetail',
        component: () => import('@/views/admin/building-detail.vue'),
        meta: { title: '楼栋详情', icon: 'OfficeBuilding' }
      },

      // 寝室管理
      {
        path: 'room',
        name: 'RoomManagement',
        component: () => import('@/views/admin/room-management.vue'),
        meta: { title: '寝室管理', icon: 'House' }
      },
      {
        path: 'room/:id',
        name: 'RoomDetail',
        component: () => import('@/views/admin/room-detail.vue'),
        meta: { title: '寝室详情', icon: 'House' }
      },

      // 学生住宿名单
      {
        path: 'student-dorm',
        name: 'StudentDorm',
        component: () => import('@/views/admin/student-dorm.vue'),
        meta: { title: '学生住宿名单', icon: 'User' }
      },

      // 流程配置
      {
        path: 'flow-config',
        name: 'FlowConfig',
        component: () => import('@/views/admin/flow-config.vue'),
        meta: { title: '流程配置', icon: 'Connection' }
      },
      {
        path: 'process/config-management',
        name: 'ProcessConfigManagement',
        component: () => import('@/views/admin/process/process-config-management.vue'),
        meta: { title: '流程配置管理', icon: 'Setting' }
      },
      {
        path: 'process/module-config',
        name: 'ModuleConfig',
        component: () => import('@/views/admin/process/module-config.vue'),
        meta: { title: '模块配置', icon: 'Connection' }
      },

      // 退寝管理
      {
        path: 'checkout',
        name: 'CheckoutManagement',
        component: () => import('@/views/admin/checkout-management.vue'),
        meta: { title: '退寝管理', icon: 'House' }
      },
      {
        path: 'checkout/config',
        name: 'CheckoutConfig',
        component: () => import('@/views/admin/checkout-config.vue'),
        meta: { title: '退寝配置', icon: 'Setting' }
      },
      {
        path: 'checkout/student-status',
        name: 'StudentStatusQuery',
        component: () => import('@/views/admin/student-status-query.vue'),
        meta: { title: '学生退寝状态', icon: 'User' }
      },
      {
        path: 'checkout/room-status',
        name: 'RoomStatusQuery',
        component: () => import('@/views/admin/room-status-query.vue'),
        meta: { title: '寝室退寝状态', icon: 'OfficeBuilding' }
      },
      {
        path: 'checkout/delay',
        name: 'DelayManagement',
        component: () => import('@/views/admin/delay-management.vue'),
        meta: { title: '延迟离校管理', icon: 'Timer' }
      },

      // 报表统计
      {
        path: 'report',
        name: 'Report',
        component: () => import('@/views/admin/report.vue'),
        meta: { title: '报表统计', icon: 'TrendCharts' }
      },

      // 全局配置 - 学生管理
      {
        path: 'student-list',
        name: 'StudentListManagement',
        component: () => import('@/views/admin/student-list-management.vue'),
        meta: { title: '学生管理', icon: 'UserFilled' }
      },
      {
        path: 'student-list/:id',
        name: 'StudentDetail',
        component: () => import('@/views/admin/student-detail.vue'),
        meta: { title: '学生详情', icon: 'User' }
      },
      {
        path: 'profile',
        name: 'AdminProfile',
        component: () => import('@/views/admin/profile.vue'),
        meta: { title: '个人中心', icon: 'User' }
      },
      {
        path: 'teacher-management',
        name: 'TeacherManagement',
        component: () => import('@/views/admin/teacher-management.vue'),
        meta: { title: '教师管理', icon: 'UserFilled' }
      },
      {
        path: 'system/users',
        name: 'UserManagement',
        component: () => import('@/views/admin/system/user-management.vue'),
        meta: { title: '用户管理', icon: 'User' }
      },
      {
        path: 'system/roles',
        name: 'RoleManagement',
        component: () => import('@/views/admin/system/role-management.vue'),
        meta: { title: '角色管理', icon: 'UserFilled' }
      },
      {
        path: 'system/menus',
        name: 'MenuManagement',
        component: () => import('@/views/admin/system/menu-management.vue'),
        meta: { title: '菜单管理', icon: 'Menu' }
      },
      {
        path: 'system/role-menu',
        name: 'RoleMenuConfig',
        component: () => import('@/views/admin/system/role-menu-config.vue'),
        meta: { title: '角色菜单配置', icon: 'Key' }
      },
      {
        path: 'system/config',
        name: 'ConfigManagement',
        component: () => import('@/views/admin/system/config-management.vue'),
        meta: { title: '系统配置', icon: 'Setting' }
      },

      // 流程办理
      {
        path: 'process/overview',
        name: 'ProcessOverview',
        component: () => import('@/views/admin/process/process-overview.vue'),
        meta: { title: '数据总览', icon: 'View' }
      },
      {
        path: 'process/info-confirm',
        name: 'InfoConfirmConfig',
        component: () => import('@/views/admin/process/info-confirm-config.vue'),
        meta: { title: '信息确认配置', icon: 'User' }
      },
      {
        path: 'process/finance',
        name: 'FinanceConfig',
        component: () => import('@/views/admin/process/finance-config.vue'),
        meta: { title: '财务配置', icon: 'Money' }
      },

      // 其他配置
      {
        path: 'config/home',
        name: 'HomeConfig',
        component: () => import('@/views/admin/config/home-config.vue'),
        meta: { title: '首页配置', icon: 'HomeFilled' }
      },
      {
        path: 'completion-config',
        name: 'CompletionConfig',
        component: () => import('@/views/admin/config/completion-config.vue'),
        meta: { title: '办结单配置', icon: 'DocumentChecked' }
      },
      {
        path: 'config/chatbot',
        name: 'ChatbotConfig',
        component: () => import('@/views/admin/config/chatbot-config.vue'),
        meta: { title: '小助手配置', icon: 'ChatDotRound' }
      },
      {
        path: 'config/terminal',
        name: 'TerminalManagement',
        component: () => import('@/views/admin/config/terminal-management.vue'),
        meta: { title: '终端管理', icon: 'Monitor' }
      },
      {
        path: 'config/archive',
        name: 'ArchiveQuery',
        component: () => import('@/views/admin/config/archive-query.vue'),
        meta: { title: '归档查询', icon: 'Folder' }
      }
    ]
  },

  // 学生端移动端路由
  {
    path: '/student',
    name: 'StudentLayout',
    component: () => import('@/layouts/mobile-layout.vue'),
    redirect: '/student/home',
    children: [
      {
        path: 'home',
        name: 'StudentHome',
        component: () => import('@/views/admin/dashboard.vue'),
        meta: { title: '首页' }
      },
      {
        path: 'process',
        name: 'StudentProcess',
        component: () => import('@/views/admin/process/process-overview.vue'),
        meta: { title: '我的流程' }
      },
      {
        path: 'completion',
        name: 'StudentCompletion',
        component: () => import('@/views/admin/config/completion-config.vue'),
        meta: { title: '我的办结单' }
      },
      {
        path: 'profile',
        name: 'StudentProfile',
        component: () => import('@/views/student/profile.vue'),
        meta: { title: '个人中心' }
      },
      {
        path: 'info',
        name: 'StudentInfo',
        component: () => import('@/views/admin/student-detail.vue'),
        meta: { title: '个人信息' }
      }
    ]
  },

  // 教师端移动端路由
  {
    path: '/teacher',
    name: 'TeacherLayout',
    component: () => import('@/layouts/mobile-layout.vue'),
    redirect: '/teacher/home',
    children: [
      {
        path: 'home',
        name: 'TeacherHome',
        component: () => import('@/views/admin/dashboard.vue'),
        meta: { title: '首页' }
      },
      {
        path: 'search',
        name: 'TeacherSearch',
        component: () => import('@/views/admin/student-list-management.vue'),
        meta: { title: '学生查询' }
      },
      {
        path: 'report',
        name: 'TeacherReport',
        component: () => import('@/views/admin/report.vue'),
        meta: { title: '数据报表' }
      }
    ]
  },

  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/common/not-found.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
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

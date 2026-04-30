# 离校管理系统 - PC端开发文档

> 最后更新: 2026-04-22

---

## 1. 项目概述

### 1.1 技术栈

| 分类 | 技术 | 版本 |
|------|------|------|
| 框架 | Vue 3 + Composition API | 3.x |
| 语言 | TypeScript | 5.x |
| 状态管理 | Pinia | 2.x |
| UI库 | Element Plus | 2.x |
| 构建 | Vite | 4.x |
| HTTP | Axios | 1.x |
| Mock | vite-plugin-mock | - |

### 1.2 目录结构

```
leaveschoolsystemPC/src/
├── api/                  # API 请求模块 (12个)
│   ├── auth.ts           # 认证
│   ├── batch.ts          # 批次管理
│   ├── boolean.ts        # 是否环节
│   ├── building.ts       # 楼栋/寝室
│   ├── chatbot.ts        # 小助手
│   ├── completion.ts     # 办结单
│   ├── finance.ts        # 财务
│   ├── homepage.ts       # 首页配置
│   ├── overview.ts       # 总览统计
│   ├── process.ts        # 流程配置(v2)
│   ├── process-engine.ts # 流程引擎(v1)
│   ├── roleMenu.ts       # 角色/菜单/权限
│   ├── student.ts        # 学生
│   ├── studentInfo.ts    # 信息确认
│   └── archive.ts        # 归档
├── components/           # 公共组件 (6个)
│   ├── common/           # 通用组件
│   │   ├── SearchForm.vue
│   │   ├── DataTable.vue
│   │   └── PageTitle.vue
│   └── business/         # 业务组件
│       ├── status-badge.vue
│       ├── module-card.vue
│       └── process-step.vue
├── layouts/              # 布局组件
│   ├── admin-layout.vue  # 管理端侧边栏布局
│   └── mobile-layout.vue # 移动端底部TabBar布局
├── mock/                 # Mock数据 (12个)
├── router/               # 路由配置
│   └── index.ts
├── stores/               # Pinia Store
│   └── user.ts           # 用户认证
├── types/                # TypeScript 类型
│   └── process-engine.ts # 流程引擎类型
├── utils/                # 工具函数
│   └── request.ts        # Axios封装
└── views/                # 页面视图
    ├── admin/            # 管理端页面
    │   ├── config/       # 全局配置页
    │   ├── process/      # 流程配置页
    │   ├── system/       # 系统管理页
    │   └── components/   # 管理端业务弹窗
    ├── student/          # 学生端页面
    ├── teacher/          # 教师端页面
    └── common/           # 公共页面
```

---

## 2. 架构设计

### 2.1 HTTP 请求层

**文件**: `src/utils/request.ts`

- 基础URL: `/api/v1`
- 超时: 10000ms
- 请求拦截: 自动添加 `Authorization: Bearer {token}`
- 响应拦截:
  - `code === 200` → 返回 `data` 字段
  - `401` → 自动登出并跳转登录页
  - 其他 → ElMessage 提示错误

**统一响应结构**:
```typescript
interface ApiResponse<T> {
  code: number      // 200=成功
  message: string
  data: T
  timestamp: number
}
```

### 2.2 状态管理

**文件**: `src/stores/user.ts`

| 状态 | 类型 | 说明 |
|------|------|------|
| `token` | `string` | JWT令牌，持久化到localStorage |
| `userInfo` | `UserInfo \| null` | 用户信息 |
| `isLoggedIn` | `computed` | 是否已登录 |

| 动作 | 说明 |
|------|------|
| `login(credentials)` | 登录，保存token |
| `logout()` | 登出，清除token和userInfo |
| `fetchUserInfo()` | 获取当前用户信息 |

### 2.3 路由守卫

- `meta.public: true` → 无需登录
- 无token → 重定向到 `/login`
- 已登录 → 放行

---

## 3. 页面与路由

### 3.1 管理端路由 (admin-layout)

| 路径 | 组件 | 标题 | 菜单分组 |
|------|------|------|---------|
| `/dashboard` | `dashboard.vue` | 首页 | 一级 |
| `/batch` | `batch-management.vue` | 批次管理 | 全局配置 |
| `/batch/detail/:id` | `batch-detail.vue` | 批次详情 | - |
| `/building` | `building-management.vue` | 楼栋管理 | 退寝管理 |
| `/building/:id` | `building-detail.vue` | 楼栋详情 | - |
| `/room` | `room-management.vue` | 寝室管理 | 退寝管理 |
| `/room/:id` | `room-detail.vue` | 寝室详情 | - |
| `/student-dorm` | `student-dorm.vue` | 学生住宿名单 | 退寝管理 |
| `/flow-config` | `flow-config.vue` | 流程配置 | 全局配置 |
| `/process/config-management` | `process-config-management.vue` | 流程配置管理 | - |
| `/process/module-config` | `module-config.vue` | 模块配置 | - |
| `/process/overview` | `process-overview.vue` | 办理总览 | 离校办理 |
| `/process/info-confirm` | `info-confirm-config.vue` | 信息确认配置 | 离校办理 |
| `/process/finance` | `finance-config.vue` | 财务配置 | 离校办理 |
| `/process/boolean-modules` | `boolean-modules-config.vue` | 是否环节配置 | 离校办理 |
| `/process/completion` | `completion-config.vue` | 办结单配置 | 离校办理 |
| `/checkout` | `checkout-management.vue` | 退寝管理 | 退寝管理 |
| `/checkout/config` | `checkout-config.vue` | 退寝配置 | 退寝管理 |
| `/checkout/student-status` | `student-status-query.vue` | 学生退寝状态 | 退寝管理 |
| `/checkout/room-status` | `room-status-query.vue` | 寝室退寝状态 | 退寝管理 |
| `/checkout/delay` | `delay-management.vue` | 延迟离校管理 | 退寝管理 |
| `/student-list` | `student-list-management.vue` | 名单管理 | 全局配置 |
| `/student-list/:id` | `student-detail.vue` | 学生详情 | - |
| `/system/users` | `user-management.vue` | 用户管理 | - |
| `/system/roles` | `role-management.vue` | 角色管理 | - |
| `/system/menus` | `menu-management.vue` | 菜单管理 | - |
| `/system/role-menu` | `role-menu-config.vue` | 角色菜单配置 | 全局配置 |
| `/system/config` | `config-management.vue` | 系统配置 | - |
| `/report` | `report.vue` | 报表统计 | 一级 |
| `/config/home` | `home-config.vue` | 首页配置 | - |
| `/config/chatbot` | `chatbot-config.vue` | 小助手配置 | 全局配置 |
| `/config/terminal` | `terminal-management.vue` | 终端管理 | - |
| `/config/archive` | `archive-query.vue` | 归档查询 | - |

### 3.2 学生端路由 (mobile-layout)

| 路径 | 组件 | 标题 |
|------|------|------|
| `/student/home` | `home.vue` | 离校首页 |
| `/student/info-confirm` | `info-confirm.vue` | 信息确认 |
| `/student/process` | `process.vue` | 流程办理 |
| `/student/finance` | `finance.vue` | 财务缴费 |
| `/student/checkout` | `checkout.vue` | 退寝办理 |
| `/student/completion` | `completion.vue` | 办结单 |
| `/student/chatbot` | `chatbot.vue` | 离校小助手 |

### 3.3 教师端路由 (mobile-layout)

| 路径 | 组件 | 标题 |
|------|------|------|
| `/teacher/home` | `home.vue` | 教师首页 |
| `/teacher/search` | `search.vue` | 学生查询 |
| `/teacher/checkout` | `checkout.vue` | 退寝办理 |
| `/teacher/report` | `report.vue` | 统计报表 |

### 3.4 侧边栏菜单结构

```
首页
全局配置
  ├── 批次管理
  ├── 名单管理
  ├── 流程配置
  ├── 模块配置
  ├── 小助手配置
  └── 角色菜单配置
离校办理
  ├── 办理总览
  ├── 信息确认配置
  ├── 财务配置
  ├── 是否环节配置
  └── 办结单配置
退寝管理
  ├── 楼栋管理
  ├── 寝室管理
  ├── 学生住宿
  ├── 退寝配置
  ├── 学生退寝状态
  ├── 寝室退寝状态
  └── 延迟离校管理
报表统计
```

---

## 4. 公共组件

### 4.1 SearchForm

**路径**: `src/components/common/SearchForm.vue`

通用搜索表单，支持多种字段类型。

| Prop | 类型 | 说明 |
|------|------|------|
| `fields` | `SearchField[]` | 搜索字段配置 |
| `modelValue` | `Record<string, any>` | 搜索参数(v-model) |

**SearchField 配置**:
```typescript
interface SearchField {
  key: string           // 字段名
  label: string         // 显示名
  type: 'input' | 'select' | 'date' | 'daterange'  // 控件类型
  options?: { label: string; value: any }[]          // select选项
  placeholder?: string
}
```

### 4.2 DataTable

**路径**: `src/components/common/DataTable.vue`

通用数据表格，内置分页和选择。

| Prop | 类型 | 说明 |
|------|------|------|
| `columns` | `Column[]` | 列配置 |
| `data` | `any[]` | 表格数据 |
| `loading` | `boolean` | 加载状态 |
| `pagination` | `{ page, size, total }` | 分页 |
| `showSelection` | `boolean` | 显示选择列 |

| Event | 参数 | 说明 |
|-------|------|------|
| `page-change` | `(page, size)` | 分页变化 |
| `selection-change` | `rows` | 选择变化 |

### 4.3 PageTitle

**路径**: `src/components/common/PageTitle.vue`

页面标题栏。

| Prop | 类型 | 说明 |
|------|------|------|
| `title` | `string` | 标题 |
| `description` | `string` | 描述 |
| `showBack` | `boolean` | 显示返回按钮 |

### 4.4 业务组件

| 组件 | 路径 | 说明 |
|------|------|------|
| `status-badge` | `business/status-badge.vue` | 动态状态标签 |
| `module-card` | `business/module-card.vue` | 流程环节卡片 |
| `process-step` | `business/process-step.vue` | 竖向流程步骤 |

---

## 5. 流程引擎类型体系

**文件**: `src/types/process-engine.ts`

### 5.1 枚举

| 枚举 | 值 | 说明 |
|------|------|------|
| `NodeStatus` | 0=未开始, 1=进行中, 2=已完成, 3=已跳过 | 节点状态 |
| `GroupStatus` | 0=锁定, 1=可办理, 2=已完成 | 组状态 |
| `OverallStatus` | 0=未开始, 1=进行中, 2=已完成 | 整体状态 |

### 5.2 学生类型

| 值 | 中文 |
|----|------|
| `undergraduate` | 本科生 |
| `postgraduate` | 研究生 |
| `doctor` | 博士生 |

### 5.3 18个标准流程节点

| 序号 | code | 名称 | 模块类型 | 必需 |
|------|------|------|---------|------|
| 1 | `info_confirm` | 信息确认 | info | 是 |
| 2 | `doc_verify` | 资料核对 | boolean | 否 |
| 3 | `finance` | 财务清算 | finance | 是 |
| 4 | `library` | 图书馆 | boolean | 是 |
| 5 | `dorm_checkout` | 退寝办理 | checkout | 是 |
| 6 | `dorm` | 宿舍清算 | boolean | 是 |
| 7 | `party` | 党团关系 | boolean | 否 |
| 8 | `household` | 户口迁移 | boolean | 否 |
| 9 | `card` | 校园卡 | boolean | 否 |
| 10 | `student_id` | 学生证 | boolean | 否 |
| 11 | `sports` | 体育器材 | boolean | 否 |
| 12 | `lab` | 实验设备 | boolean | 否 |
| 13 | `hospital` | 校医院 | boolean | 否 |
| 14 | `archive` | 档案转递 | boolean | 是 |
| 15 | `award_penalty` | 奖惩证明 | boolean | 否 |
| 16 | `internship` | 实习就业 | boolean | 否 |
| 17 | `certificate` | 证书领取 | certificate | 是 |
| 18 | `final_exit` | 离校办结 | completion | 是 |

### 5.4 核心接口

```typescript
// 流程配置
interface ProcessConfig {
  id: number; batchId: number; studentType: StudentType;
  name: string; description?: string; status: number;
  groupCount?: number; nodeCount?: number;
}

// 流程分组(组内并行，组间串行)
interface ProcessGroup {
  id: number; configId: number; name: string;
  order: number; nodes?: ProcessNode[];
}

// 流程节点
interface ProcessNode {
  id: number; groupId: number; nodeCode: string;
  name: string; isRequired: boolean; order: number;
  moduleType?: string; moduleConfig?: any;
}

// 学生流程状态视图
interface StudentProcessStatusResponse {
  studentId: number; batchId: number; configId: number;
  overallStatus: OverallStatus; currentGroupId: number | null;
  groups: GroupStatusView[];
}
```

---

## 6. 管理端弹窗组件

| 组件 | 路径 | 功能 |
|------|------|------|
| `import-dialog` | `admin/components/import-dialog.vue` | 通用导入弹窗 |
| `delay-form-dialog` | `admin/components/delay-form-dialog.vue` | 延迟离校表单 |
| `final-checkout-dialog` | `admin/components/final-checkout-dialog.vue` | 最终退寝确认 |
| `room-detail-dialog` | `admin/components/room-detail-dialog.vue` | 寝室详情 |
| `batch-checkout-dialog` | `admin/components/batch-checkout-dialog.vue` | 批量退寝 |
| `student-checkout-detail-dialog` | `admin/components/student-checkout-detail-dialog.vue` | 学生退寝详情 |
| `student-list-tab` | `admin/components/student-list-tab.vue` | 学生列表Tab |
| `department-stats-tab` | `admin/components/department-stats-tab.vue` | 院系统计Tab |
| `progress-stats-tab` | `admin/components/progress-stats-tab.vue` | 进度统计Tab |
| `batch-add-dialog` | `admin/components/batch-add-dialog.vue` | 批次新增 |
| `batch-form-dialog` | `admin/components/batch-form-dialog.vue` | 批次表单 |
| `building-form-dialog` | `admin/components/building-form-dialog.vue` | 楼栋表单 |
| `room-form-dialog` | `admin/components/room-form-dialog.vue` | 寝室表单 |
| `student-form-dialog` | `admin/components/student-form-dialog.vue` | 学生表单 |
| `service-form-dialog` | `admin/components/service-form-dialog.vue` | 服务项表单 |
| `node-selector-dialog` | `process/components/node-selector-dialog.vue` | 节点选择器 |
| `process-preview-dialog` | `process/components/process-preview-dialog.vue` | 流程预览 |

---

## 7. Mock 数据

项目使用 `vite-plugin-mock` 实现开发环境接口Mock，覆盖全部API模块。

| Mock文件 | 覆盖模块 |
|---------|---------|
| `auth.ts` | 登录/登出/获取用户信息 |
| `student.ts` | 学生列表/导入 |
| `studentInfo.ts` | 信息确认/反馈/统计 |
| `overview.ts` | 总览统计/动态/趋势 |
| `finance.ts` | 缴费项目/学生财务/支付日志 |
| `boolean.ts` | 是否环节配置/状态/审核 |
| `completion.ts` | 办结单模板/生成/确认 |
| `archive.ts` | 归档批次/学生/详情 |
| `process.ts` | 流程配置/节点/发布 |
| `homepage.ts` | 首页配置/服务/公告 |

---

## 8. 开发注意事项

### 8.1 API 版本问题

项目存在两套流程API:
- **v1**: `src/api/process-engine.ts` → 前缀 `/api/v1/process/`
- **v2**: `src/api/process.ts` → 前缀 `/process/` (request会自动加/api/v1)

> 建议: 统一使用 v2 版本 (`process.ts`)，逐步废弃 `process-engine.ts`

### 8.2 组件重复

存在同名不同大小写的组件文件:
- `src/components/business/ProcessStep.vue` (PascalCase)
- `src/components/business/process-step.vue` (kebab-case)

> 建议: 统一使用 kebab-case，删除 PascalCase 版本

### 8.3 状态管理扩展

当前仅有 `user` store，建议新增:
- `batch` store - 当前批次状态
- `process` store - 流程配置缓存
- `app` store - 全局UI状态(侧边栏、主题等)

# leaveschoolsystemH5

离校管理系统H5端 - 学生端和教师端统一项目

## 项目简介

本项目是离校管理系统的移动端H5应用，采用 UniApp + Vue3 + TypeScript 技术栈，支持学生和教师两种角色，根据登录角色自动区分功能。

## 核心设计

### 教师端扫码办理设计
| 决策项 | 方案 |
|--------|------|
| 教师权限 | 所有教师可办理所有环节 |
| 二维码类型 | 通用码 + 环节专用码 + 退寝专用码 |
| 办理流程 | 先显示学生状态 → 教师确认 → 办理 |

## 技术栈

- **框架**: UniApp (Vue3)
- **语言**: TypeScript
- **状态管理**: Pinia
- **样式**: SCSS
- **UI组件**: 原生UniApp组件
- **二维码解析**: jsQR (H5端)

## 目录结构

```
src/
├── pages/
│   ├── common/                   # 公共页面
│   │   ├── login/                # 登录页
│   │   └── role-select/          # 角色选择
│   │
│   ├── student/                  # 学生端页面
│   │   ├── home/                 # 首页
│   │   │   ├── index.vue         # 离校首页
│   │   │   └── barcode.vue       # 个人身份码(通用/环节/退寝码)
│   │   ├── process/              # 离校办理
│   │   │   ├── index.vue         # 流程总览
│   │   │   └── info-confirm.vue  # 信息确认
│   │   ├── checkout/             # 退寝服务
│   │   ├── chatbot/              # 离校小助手
│   │   └── mine/                 # 我的
│   │
│   └── teacher/                  # 教师端页面
│       ├── home/                 # 工作台首页
│       │   └── index.vue         # 办理概览、待办提醒、全局扫码
│       ├── search/               # 快速查找
│       │   └── index.vue         # 输入查询 + 扫码入口
│       ├── student-detail/       # 【核心】学生办理详情
│       │   └── index.vue         # 显示状态 + 办理操作
│       ├── process-handlers/     # 各环节专用办理页
│       │   ├── library/          # 图书馆办理
│       │   ├── finance/          # 财务办理
│       │   ├── dormitory/        # 宿舍退宿
│       │   ├── household/        # 户口迁移
│       │   ├── party/            # 团组织关系
│       │   └── success.vue       # 办理成功页
│       ├── checkout/             # 退寝办理
│       │   ├── index.vue         # 退寝概况
│       │   └── detail.vue        # 退寝确认(从扫码进入)
│       ├── report/               # 统计报表
│       └── mine/                 # 我的
│
├── composables/                  # 组合式函数
│   └── use-scan.ts               # 扫码解析 + 路由处理
│
├── api/
│   ├── request.ts                # 请求封装
│   ├── student.ts                # 学生端接口
│   └── teacher.ts                # 教师端接口
│
├── stores/                       # Pinia状态管理
└── utils/                        # 工具函数
```

## 角色功能区分

### 学生端功能

| 功能 | 说明 |
|------|------|
| 首页 | 查看离校办理进度、快捷入口 |
| 个人身份码 | 生成通用码/环节码/退寝码供教师扫码 |
| 离校办理 | 各环节办理进度跟踪 |
| 退寝服务 | 寝室信息、退寝进度、室友进度 |
| 离校小助手 | 智能问答 |
| 我的 | 个人信息、状态查看 |

**测试账号**: children / 123456  
**学号示例**: 2022010001

### 教师端功能

| 功能 | 说明 | 扫码入口 |
|------|------|----------|
| 工作台 | 办理概览、待办提醒、快捷入口 | ✅ 全局扫码按钮 |
| 快速查找 | 扫码/输入查询学生 | ✅ 搜索框旁扫码 |
| 学生办理详情 | 【核心】查看学生状态，办理各环节 | ✅ 扫码/搜索进入 |
| 图书馆办理 | 专用码进入办理图书归还 | ✅ 环节专用码 |
| 财务办理 | 专用码进入财务清算确认 | ✅ 环节专用码 |
| 团组织关系 | 专用码进入团关系转出确认 | ✅ 环节专用码 |
| 户口迁移 | 扫码办理户口迁移确认 | ✅ 环节专用码 |
| 退寝办理 | 退寝概况、扫码退寝确认 | ✅ 退寝专用码 |
| 统计报表 | 离校/退寝统计 | - |

**测试账号**: teacher / 123456

### 教师端扫码办理流程

```
┌──────────┐    ┌──────────┐    ┌─────────────────────────────┐
│ 教师扫码  │───▶│ 解析二维码│───▶│ 根据类型跳转不同页面        │
└──────────┘    └──────────┘    └─────────────────────────────┘
                                           │
           ┌───────────────────────────────┼───────────────────────────────┐
           ▼                               ▼                               ▼
    ┌──────────────┐              ┌──────────────┐              ┌──────────────┐
    │   通用码      │              │   环节专用码  │              │   退寝专用码  │
    │  (GENERAL)   │              │  (MODULE)    │              │  (CHECKOUT)  │
    └──────────────┘              └──────────────┘              └──────────────┘
           │                               ▼                               ▼
           ▼                      ┌──────────────────┐          ┌──────────────────┐
    ┌──────────────┐              │ 对应环节办理页   │          │   退寝确认页     │
    │ 学生办理详情页│              │ - 显示环节状态   │          │   - 显示状态     │
    │ - 显示全量状态│              │ - 可办理时确认   │          │   - 确认退寝     │
    │ - 各环节办理  │              │ - 一键办理       │          │                  │
    └──────────────┘              └──────────────────┘          └──────────────────┘
```

#### 办理步骤
1. **学生**在「个人身份码」页面选择码类型（通用/环节/退寝）
2. **教师**使用「扫码」功能扫描学生二维码
3. **系统**解析二维码，根据类型跳转对应页面
4. **教师**查看学生当前办理状态
5. **教师**点击可办理环节的「办理」按钮
6. **系统**弹出确认弹窗
7. **教师**确认后完成办理
8. **系统**更新学生流程状态，提示办理成功

## 开发命令

```bash
# 安装依赖
npm install

# 开发模式 (H5)
npm run dev:h5

# 构建 (H5)
npm run build:h5

# 微信小程序
npm run dev:mp-weixin
npm run build:mp-weixin
```

## 扫码功能说明

### useScan Composable

封装了跨平台扫码功能，统一API支持微信小程序和H5:

```typescript
import { useScan } from '@/composables/use-scan'

const { startScan, parseQRCode, routeByQRType } = useScan()

// 调用扫码
startScan({
  onSuccess: (qrData) => {
    // 1. 解析二维码
    const parsed = parseQRCode(qrData)
    
    // 2. 根据类型路由
    routeByQRType(parsed)
  },
  onFail: (error) => {
    console.error('扫码失败:', error)
  }
})
```

### 二维码数据格式

```typescript
interface QRCodeData {
  v: number;           // 版本号
  t: 'GENERAL' | 'MODULE' | 'CHECKOUT';  // 类型
  s: string;           // 学号
  b: number;           // 批次ID
  ts: number;          // 生成时间戳
  exp: number;         // 过期时间
  m?: string;          // 模块编码 (MODULE类型)
  n?: number;          // 节点ID (MODULE类型)
  a?: string;          // 操作类型 (CHECKOUT类型)
}
```

### 平台适配

| 平台 | 实现方式 |
|------|----------|
| 微信小程序 | `uni.scanCode` 原生API |
| H5 | 文件选择 + `jsQR` 解析二维码图片 |

## API接口

### 教师端主要接口

```typescript
// 扫码查询学生完整状态
POST /api/v1/teacher/student/scan-query
{ "qrCode": "base64_encoded_data" }

// 办理指定环节
POST /api/v1/teacher/process/complete-node
{
  "studentNo": "2022010001",
  "nodeId": 4,
  "batchId": 1,
  "remark": "图书已归还"
}

// 退寝办理(联动流程)
POST /api/v1/teacher/checkout/complete-with-process
{
  "studentNo": "2022010001",
  "batchId": 1,
  "checkItems": ["门窗完好", "水电正常"],
  "remark": "退寝办理完成"
}
```

## 页面配置

页面路由配置在 `pages.json` 中，包含：
- 页面路径和导航栏标题
- TabBar配置（学生端底部导航）
- 全局样式配置

## 开发规范

### 样式规范
- 使用 `rpx` 单位适配多屏幕
- 卡片统一样式: `background: #fff; border-radius: 16rpx; padding: 32rpx;`
- 状态色值: success(#07c160)、warning(#ff9900)、error(#ff4d4f)、primary(#007aff)

### 文件命名
- 页面目录: kebab-case (如 `process-handlers`)
- 页面文件: `index.vue`
- 组件文件: PascalCase (如 `ProcessCard.vue`)
- 工具文件: camelCase (如 `useScan.ts`)

## 测试账号

| 角色 | 账号 | 密码 |
|------|------|------|
| 学生 | children | 123456 |
| 教师 | teacher | 123456 |
| 管理员 | admin | 123456 |

## 相关文档

- [移动端模块开发文档](../../开发文档/模块开发文档/11-移动端模块.md)
- [项目整理文档](../../docs/项目整理文档.md)
- [流程引擎模块文档](../../开发文档/模块开发文档/03-流程引擎模块.md)

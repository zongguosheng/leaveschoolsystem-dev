# 离校管理系统 - PC管理端

基于 Vue 3 + TypeScript + Element Plus 的管理端前端

## 技术栈

- Vue 3 (Composition API)
- TypeScript
- Element Plus UI组件库
- Pinia 状态管理
- Vue Router 路由
- Axios HTTP请求
- Vite 构建工具
- SCSS/CSS
- Mock.js (开发时模拟API)

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器（带Mock）
npm run dev

# 类型检查
npm run type-check

# 生产构建
npm run build
```

## 项目结构

```
src/
├── api/           # API接口定义
├── assets/        # 静态资源
├── components/    # 公共组件
├── composables/   # 组合式函数
├── layouts/       # 布局组件
├── router/        # 路由配置
├── stores/        # Pinia状态管理
├── styles/        # 全局样式
├── utils/         # 工具函数
└── views/         # 页面视图
    ├── admin/     # 管理端页面
    └── common/    # 公共页面(登录、404)
```

## Mock数据

开发环境自动启用Mock，模拟后端API响应。Mock配置位于 `src/mock/` 目录。

## 测试账号

- 管理员: admin / 123456
- 教师: teacher / 123456
- 学生: children / 123456

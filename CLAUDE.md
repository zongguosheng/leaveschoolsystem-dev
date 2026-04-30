# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

离校管理系统 (Leave School Management System) - A university student graduation leave management platform with process engine supporting parallel/serial workflow configurations.

**Tech Stack:**
- Backend: Node.js + Express + TypeScript
- Database: MySQL 8.0 + Redis
- Frontend: Vue 3 + Element Plus + TypeScript
- Deployment: Docker + Docker Compose

## Development Commands

### Backend Development

```bash
cd backend

# Install dependencies
npm install

# Development mode (with auto-reload)
npm run dev

# TypeScript build check
npm run build

# Run tests
npm test

# Run integration tests only
npm run test:integration
```

### Frontend Development

```bash
cd leaveschoolsystemPC

# Install dependencies
npm install

# Development mode (with Mock.js)
npm run dev

# Production build
npm run build

# TypeScript check
npm run type-check

# ESLint linting
npm run lint
```

### Database & Infrastructure

Local MySQL and Redis are in `mysql8/` and `redis5/` directories:

```bash
# Start MySQL (Windows)
mysql8/bin/mysqld.exe

# Start Redis (Windows)
redis5/redis-server.exe redis5/redis.windows.conf

# Run database migrations (manual SQL execution)
mysql -h localhost -P 3306 -u root -p leave_system < "database/migrations/xxx.sql"
```

## Project Structure

### Backend (`backend/src/`)

```
backend/src/
├── config/          # Database, Redis configs
│   ├── database.ts
│   ├── redis.ts
│   └── index.ts
├── controllers/     # Express route handlers
│   ├── auth.controller.ts
│   ├── batch.controller.ts
│   ├── process.controller.ts
│   └── ...
├── services/        # Business logic layer
│   ├── auth.service.ts
│   ├── batch.service.ts
│   ├── processEngine.service.ts
│   └── ...
├── models/          # TypeScript type definitions
│   ├── auth.model.ts
│   ├── batch.model.ts
│   └── ...
├── routes/          # Route definitions
│   ├── auth.routes.ts
│   ├── batch.routes.ts
│   └── index.ts
├── middleware/      # Express middleware (auth, error handling, rate limiting)
│   ├── auth.middleware.ts
│   ├── errorHandler.ts
│   └── rateLimiter.ts
├── utils/           # Utility functions
│   ├── logger.ts
│   └── distributedLock.ts
└── types/           # Global type definitions
    └── process-engine.types.ts
```

### Frontend (`leaveschoolsystemPC/src/`)

```
leaveschoolsystemPC/src/
├── api/             # API request modules
├── assets/          # Static resources
├── components/      # Components
│   ├── common/      # Common components (PageTitle, DataTable)
│   └── business/    # Business components (ProcessStep, ModuleCard, StatusBadge)
├── composables/     # Vue3 composables (useAuth, useTable, etc.)
├── layouts/         # Layout components (AdminLayout)
├── mock/            # Mock.js configuration for development
├── router/          # Vue Router configuration
├── stores/          # Pinia state management
├── styles/          # Global styles (CSS variables, Element Plus overrides)
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
└── views/           # Page views
    ├── admin/       # Admin pages
    │   ├── components/  # Page-specific components
    │   ├── config/      # Config pages
    │   ├── process/     # Process config pages
    │   └── system/      # System management pages
    ├── student/     # Student pages
    └── common/      # Common pages (Login, 404)
```

### Documentation (`docs/`, `开发文档/`)

```
docs/
├── 项目整理文档.md          # Feature pages, roles, permissions
├── process-page-generator.md
├── backend/
│   ├── api-spec.md
│   ├── database-design.md
│   └── business-logic.md
└── mobile/
    └── architecture.md

开发文档/
├── 开发速查手册.md            # Quick reference for dev
├── PC端开发文档.md
├── PC端接口文档.md
├── H5端接口文档.md
├── 组件复用速查表.md
└── 模块开发文档/              # Module-specific docs
    ├── 01-系统管理模块.md
    ├── 02-离校批次管理模块.md
    ├── 03-流程引擎模块.md
    └── ...
```

## Architecture Patterns

### Backend Layer Dependencies

Dependencies must be unidirectional:
```
Controller → Service → Model
```

- **Controllers** handle HTTP requests/responses and parameter validation
- **Services** contain business logic and transaction management
- **Models** define TypeScript interfaces and types

### Process Engine Architecture

The system uses a **Group-based Parallel Pattern** for workflow configuration:
- **Groups** contain nodes that execute in parallel (students can complete in any order)
- **Groups themselves** execute serially (all nodes in Group N must complete before Group N+1 unlocks)
- Nodes can be marked as required or optional

Key files:
- `backend/src/services/processEngine.service.ts` - Core engine logic
- `backend/src/services/processConfig.service.ts` - Configuration management
- `backend/src/types/process-engine.types.ts` - Type definitions

### Database Conventions

All new tables must include these fields:
```sql
`id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
`create_user` BIGINT DEFAULT NULL COMMENT '创建者',
`create_time` DATETIME DEFAULT NULL COMMENT '创建时间',
`update_time` DATETIME DEFAULT NULL COMMENT '更新时间',
`deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
```

## Frontend Development Standards

### Naming Conventions

| Type | Rule | Example |
|------|------|---------|
| Vue component files | kebab-case | `student-list.vue` |
| TypeScript files | kebab-case | `use-student.ts` |
| Variables/functions | camelCase | `getUserList()` |
| Constants | UPPER_SNAKE_CASE | `API_BASE_URL` |
| Types/Interfaces | PascalCase | `interface UserState` |
| CSS classes | kebab-case | `.page-header` |

### Vue Component Structure

```vue
<template>
  <div class="component-name">
    <!-- template -->
  </div>
</template>

<script setup lang="ts">
// 1. Vue核心 → 2. 第三方 → 3. 本地工具
import { ref } from 'vue'
import type { FormInstance } from 'element-plus'
import { useUserStore } from '@/stores/user'

// Props/Emits 类型定义
interface Props { title: string }
interface Emits { (e: 'submit', data: any): void }

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 响应式状态
const loading = ref(false)
</script>

<style scoped>
.component-name { padding: var(--spacing-md); }
</style>
```

### CSS Variables

| Usage | Variable |
|-------|----------|
| Spacing | `var(--spacing-sm)`, `var(--spacing-md)`, `var(--spacing-lg)` |
| Border radius | `var(--radius-small)`, `var(--radius-medium)` |
| Input/Button height | `var(--input-height)`, `var(--button-height)` |

### UI Standards

- **Table column order (left to right):** Select column → Primary key → Data columns → Status column → Action column
- **Filter arrangement:** Fixed dropdowns first, keyword search last
- **Action button order:** View → Edit → Others → Delete (dangerous last)

## Testing Accounts

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | 123456 |
| Teacher | teacher | 123456 |
| Student | children | 123456 |

## Environment Variables

Backend uses `.env` file (see `backend/.env.example`):
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` - MySQL
- `REDIS_HOST`, `REDIS_PORT` - Redis
- `JWT_SECRET` - Authentication
- `PORT` - Server port (default: 3000)

Frontend uses `.env.development` and `.env.production`:
- `VITE_API_BASE_URL` - Backend API URL
- `VITE_USE_MOCK` - Enable Mock.js in development

## Development Workflow Guidelines

1. **Search existing code first** - Use `Glob` and `Grep` to find patterns before writing new code
2. **Develop by functional closure** - Each task includes DB + API + frontend (if applicable)
3. **Verify before declaring completion** - Must actually start service and test APIs, not just compilation

### Task Development Checklist

Before starting:
- [ ] Search existing code for similar implementations
- [ ] Check documentation in `开发文档/` for module specs

After completion (must verify):
- [ ] `npm run build` passes
- [ ] Service starts: `npm run dev`
- [ ] Actually call APIs to verify (not just code review)
- [ ] Get human confirmation before declaring done

## Important Rules

### Must Get Human Confirmation
- Deleting database tables or fields
- Modifying existing API signatures
- Adding new third-party dependencies
- Changing authentication/authorization code
- Declaring task completion

### Never Do
- Declare completion based only on compilation/lint passing
- Declare completion without starting and testing the service
- Use AI self-judgment ("should work") without verification

## Key Documentation

- `docs/项目整理文档.md` - Feature pages, roles, permissions, API list
- `开发文档/开发速查手册.md` - Code standards, API docs, database design
- `开发文档/组件复用速查表.md` - Component reuse guide
- `docs/backend/api-spec.md` - Backend API specifications
- `docs/backend/database-design.md` - Database design documentation

## First Principles

以第一性原理思考，从原始需求和问题本质出发，不从惯例或模板出发：

1. **不要假设**：动机或目标不清晰时，停下来讨论
2. **路径最优**：目标清晰但路径不是最短时，直接指出并建议更好的办法
3. **追根因**：遇到问题追根因，不打补丁。每个决策都要能回答"为什么"
4. **简洁输出**：砍掉一切不改变决策的信息

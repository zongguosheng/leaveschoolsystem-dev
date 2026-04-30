# 流程配置与静态页面生成

## 功能概述

本模块实现了离校管理系统的**流程配置功能**和**静态页面生成**功能：

1. **流程配置管理** - 支持可视化的流程配置，包括分组和节点管理
2. **静态页面生成** - 根据流程配置自动生成美观的HTML展示页面

## 核心特性

### 流程配置
- ✅ 支持分组并行模式（组内并行，组间串行）
- ✅ 灵活配置流程节点（必须/可选）
- ✅ 支持多种学生类型（本科生/研究生）
- ✅ 完整的CRUD操作

### 静态页面生成
- ✅ 三种主题风格（默认/现代/简约）
- ✅ 响应式设计，支持移动端
- ✅ 可视化进度追踪
- ✅ 独立HTML文件，无需服务器即可查看

## 文件结构

```
backend/src/
├── models/
│   ├── processConfig.model.ts      # 流程配置数据模型
│   └── studentProcess.model.ts     # 学生流程状态模型
├── services/
│   ├── processConfig.service.ts    # 流程配置服务
│   ├── processEngine.service.ts    # 流程引擎服务
│   └── processPageGenerator.service.ts  # 静态页面生成器
├── controllers/
│   └── process.controller.ts       # 流程控制器
└── routes/
    └── process.routes.ts           # 流程路由

database/migrations/
└── 03_create_process_tables.sql    # 流程引擎数据库表

backend/scripts/
└── demo-process-generator.ts       # 演示脚本
```

## API接口

### 流程配置管理

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/process/configs` | 创建流程配置 |
| GET | `/api/process/configs/list` | 获取流程配置列表 |
| GET | `/api/process/configs/:batchId/:studentType` | 根据批次和类型获取配置 |
| PUT | `/api/process/configs/:id` | 更新流程配置 |
| DELETE | `/api/process/configs/:id` | 删除流程配置 |

### 静态页面生成

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/process/configs/:id/generate-page` | 生成流程展示页面 |
| POST | `/api/process/configs/:id/preview` | 生成预览页面 |
| GET | `/api/process/node-code-options` | 获取节点代码选项 |

### 页面生成请求参数

```json
POST /api/process/configs/1/generate-page
{
  "theme": "default",     // 主题: default | modern | simple
  "title": "自定义标题"    // 页面标题（可选）
}
```

## 快速开始

### 1. 创建流程配置

```bash
curl -X POST http://localhost:3000/api/process/configs \
  -H "Content-Type: application/json" \
  -d '{
    "batchId": 1,
    "studentType": "undergraduate",
    "name": "本科生离校流程",
    "description": "2026届本科生离校办理流程",
    "groups": [
      {
        "name": "基础确认",
        "order": 1,
        "nodes": [
          {
            "nodeCode": "info_confirm",
            "name": "信息确认",
            "isRequired": true,
            "order": 1
          }
        ]
      },
      {
        "name": "清算办理",
        "order": 2,
        "nodes": [
          {
            "nodeCode": "finance",
            "name": "财务清算",
            "isRequired": true,
            "order": 1
          },
          {
            "nodeCode": "library",
            "name": "图书归还",
            "isRequired": true,
            "order": 2
          }
        ]
      }
    ]
  }'
```

### 2. 生成静态页面

```bash
curl -X POST http://localhost:3000/api/process/configs/1/generate-page \
  -H "Content-Type: application/json" \
  -d '{
    "theme": "modern",
    "title": "2026届本科生离校办理"
  }'
```

响应：
```json
{
  "code": 200,
  "message": "页面生成成功",
  "data": {
    "filePath": "D:/work/leaveschoolsystem/public/process-pages/process-1-undergraduate-1713245678900.html",
    "url": "/process-pages/process-1-undergraduate-1713245678900.html"
  }
}
```

### 3. 运行演示脚本

```bash
cd backend
npx ts-node scripts/demo-process-generator.ts
```

## 主题展示

### 默认主题 (default)
- 渐变背景头部
- 时间线式布局
- 圆角分组卡片
- 彩色节点图标

### 现代主题 (modern)
- 紫色渐变背景
- 阴影效果增强
- 边框高亮动画
- 更具现代感

### 简约主题 (simple)
- 扁平化设计
- 简洁线条
- 最小装饰
- 快速加载

## 节点代码列表

| 代码 | 名称 | 图标 |
|------|------|------|
| info_confirm | 信息确认 | 👤 |
| doc_verify | 资料核对 | 📄 |
| photo_collect | 照片采集 | 📷 |
| finance | 财务清算 | 💳 |
| library | 图书归还 | 📚 |
| dorm | 宿舍清算 | 🏠 |
| dorm_checkout | 退寝申请 | 🚪 |
| certificate | 证书领取 | 📜 |
| final_exit | 离校办结 | ✅ |

## 数据库表结构

### process_config - 流程配置表
- id, batch_id, student_type, name, description, status

### process_group - 流程分组表
- id, config_id, name, order, description

### process_node - 流程节点表
- id, group_id, node_code, name, is_required, icon, order

### student_process_status - 学生流程状态表
- id, student_id, config_id, node_id, status, started_at, completed_at

## 前端集成

生成的静态页面可以直接在浏览器中打开，也可以通过iframe嵌入到管理系统中：

```html
<iframe src="/process-pages/process-1-undergraduate-xxx.html" width="100%" height="800px" frameborder="0">
</iframe>
```

## 注意事项

1. **输出目录** - 生成的页面默认保存在 `./public/process-pages/` 目录下
2. **文件命名** - 文件名格式: `process-{configId}-{studentType}-{timestamp}.html`
3. **依赖** - 生成的页面是纯静态HTML，不依赖任何外部资源
4. **响应式** - 页面已适配移动端，在各种屏幕尺寸下均可正常显示

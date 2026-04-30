
---

## 办结单模块

### 1. 创建办结单模板

**请求**

```http
POST /completion/templates
```

**请求体**

```json
{
  "batchId": 1,
  "name": "标准办结单模板",
  "content": "<html>...</html>",
  "variables": [
    { "key": "studentName", "label": "学生姓名", "type": "text" },
    { "key": "department", "label": "院系", "type": "text" },
    { "key": "completionDate", "label": "办结日期", "type": "date" }
  ],
  "isDefault": true
}
```

### 2. 获取模板列表

**请求**

```http
GET /completion/templates/batch/{batchId}
```

### 3. 更新模板

**请求**

```http
PUT /completion/templates/{templateId}
```

### 4. 删除模板

**请求**

```http
DELETE /completion/templates/{templateId}
```

### 5. 生成就结单

**请求**

```http
POST /completion
```

**请求体**

```json
{
  "batchId": 1,
  "studentId": 1,
  "templateId": 1
}
```

**响应**

```json
{
  "id": 1,
  "completionNo": "202406010001",
  "studentId": 1,
  "studentName": "张三",
  "department": "计算机学院",
  "major": "软件工程",
  "content": "...",
  "qrCode": "data:image/png;base64,...",
  "status": 0,
  "createTime": "2024-06-01 10:00:00"
}
```

### 6. 获取学生办结单

**请求**

```http
GET /completion/batch/{batchId}/student/{studentId}
```

**响应**

```json
{
  "id": 1,
  "completionNo": "202406010001",
  "studentId": 1,
  "studentName": "张三",
  "department": "计算机学院",
  "major": "软件工程",
  "className": "软工2101",
  "content": "HTML内容",
  "qrCode": "base64二维码",
  "status": 1,
  "statusText": "已确认",
  "confirmTime": "2024-06-01 10:30:00",
  "printCount": 0,
  "createTime": "2024-06-01 10:00:00"
}
```

### 7. 确认办结单

**请求**

```http
POST /completion/{completionId}/confirm
```

### 8. 记录打印

**请求**

```http
POST /completion/{completionId}/print
```

### 9. 获取批次统计

**请求**

```http
GET /completion/batch/{batchId}/statistics
```

**响应**

```json
{
  "totalStudents": 3500,
  "generatedCount": 3000,
  "confirmedCount": 2800,
  "printedCount": 2500,
  "completionRate": 80
}
```

### 10. 获取状态选项

**请求**

```http
GET /completion/status-options
```

**响应**

```json
[
  { "value": 0, "label": "待生成" },
  { "value": 1, "label": "待确认" },
  { "value": 2, "label": "已确认" },
  { "value": 3, "label": "已打印" }
]
```

---

## 首页配置

### 1. 创建首页配置

**请求**

```http
POST /homepage
```

**请求体**

```json
{
  "batchId": 1,
  "title": "2024届毕业生离校系统",
  "subtitle": "欢迎使用离校管理系统",
  "backgroundImage": "/images/bg.jpg",
  "themeColor": "#409EFF",
  "services": [
    {
      "name": "我的流程",
      "icon": "Flow",
      "link": "/my-process",
      "order": 1
    }
  ],
  "announcements": [
    {
      "title": "离校办理通知",
      "content": "请尽快完成各环节办理",
      "type": "notice",
      "order": 1
    }
  ]
}
```

### 2. 获取首页配置

**请求**

```http
GET /homepage/batch/{batchId}
```

**响应**

```json
{
  "id": 1,
  "batchId": 1,
  "title": "2024届毕业生离校系统",
  "subtitle": "欢迎使用离校管理系统",
  "backgroundImage": "/images/bg.jpg",
  "themeColor": "#409EFF",
  "services": [
    {
      "id": 1,
      "name": "我的流程",
      "icon": "Flow",
      "link": "/my-process",
      "badge": 3,
      "order": 1
    }
  ],
  "announcements": [
    {
      "id": 1,
      "title": "离校办理通知",
      "content": "请尽快完成各环节办理",
      "type": "notice",
      "createTime": "2024-01-15 10:00:00"
    }
  ],
  "createTime": "2024-01-15 10:00:00",
  "updateTime": "2024-01-20 15:30:00"
}
```

### 3. 更新配置

**请求**

```http
PUT /homepage/{id}
```

### 4. 删除配置

**请求**

```http
DELETE /homepage/{id}
```

### 5. 添加服务

**请求**

```http
POST /homepage/{configId}/services
```

### 6. 更新服务

**请求**

```http
PUT /homepage/services/{serviceId}
```

### 7. 删除服务

**请求**

```http
DELETE /homepage/services/{serviceId}
```

### 8. 添加公告

**请求**

```http
POST /homepage/{configId}/announcements
```

### 9. 更新公告

**请求**

```http
PUT /homepage/announcements/{announcementId}
```

### 10. 删除公告

**请求**

```http
DELETE /homepage/announcements/{announcementId}
```

---

## 小助手模块

### 1. 保存小助手配置

**请求**

```http
POST /chatbot/config
```

**请求体**

```json
{
  "batchId": 1,
  "name": "离校小助手",
  "avatar": "/images/chatbot.png",
  "welcomeMessage": "您好！我是离校小助手，有什么可以帮助您的吗？",
  "isAiEnabled": true,
  "aiConfig": {
    "model": "gpt-3.5",
    "temperature": 0.7,
    "maxTokens": 500
  }
}
```

### 2. 获取配置

**请求**

```http
GET /chatbot/config/batch/{batchId}
```

### 3. 获取完整配置

**请求**

```http
GET /chatbot/config/batch/{batchId}/full
```

**响应**

```json
{
  "config": {
    "id": 1,
    "name": "离校小助手",
    "avatar": "/images/chatbot.png",
    "welcomeMessage": "您好！我是离校小助手..."
  },
  "categories": [
    {
      "id": 1,
      "name": "办理流程",
      "order": 1
    }
  ],
  "knowledges": [
    {
      "id": 1,
      "categoryId": 1,
      "title": "如何办理退寝？",
      "content": "退寝办理需要...",
      "keywords": ["退寝", "宿舍"]
    }
  ],
  "faqs": [
    {
      "id": 1,
      "question": "离校流程有哪些？",
      "answer": "离校流程包括...",
      "order": 1
    }
  ],
  "quickQuestions": [
    {
      "id": 1,
      "question": "我的流程进度",
      "order": 1
    }
  ]
}
```

### 4. 创建分类

**请求**

```http
POST /chatbot/categories
```

### 5. 获取分类列表

**请求**

```http
GET /chatbot/categories/batch/{batchId}
```

### 6. 更新分类

**请求**

```http
PUT /chatbot/categories/{categoryId}
```

### 7. 删除分类

**请求**

```http
DELETE /chatbot/categories/{categoryId}
```

### 8. 创建知识条目

**请求**

```http
POST /chatbot/knowledge
```

### 9. 获取知识库列表

**请求**

```http
GET /chatbot/knowledge/batch/{batchId}?categoryId=&keyword=
```

### 10. 更新知识

**请求**

```http
PUT /chatbot/knowledge/{knowledgeId}
```

### 11. 删除知识

**请求**

```http
DELETE /chatbot/knowledge/{knowledgeId}
```

### 12. 创建FAQ

**请求**

```http
POST /chatbot/faq
```

### 13. 获取FAQ列表

**请求**

```http
GET /chatbot/faq/batch/{batchId}
```

### 14. 更新FAQ

**请求**

```http
PUT /chatbot/faq/{faqId}
```

### 15. 删除FAQ

**请求**

```http
DELETE /chatbot/faq/{faqId}
```

### 16. 创建快捷问题

**请求**

```http
POST /chatbot/quick-questions
```

### 17. 获取快捷问题

**请求**

```http
GET /chatbot/quick-questions/batch/{batchId}
```

### 18. 更新快捷问题

**请求**

```http
PUT /chatbot/quick-questions/{questionId}
```

### 19. 删除快捷问题

**请求**

```http
DELETE /chatbot/quick-questions/{questionId}
```

### 20. 智能搜索

**请求**

```http
GET /chatbot/search/batch/{batchId}?keyword=退寝
```

**响应**

```json
{
  "faqs": [
    {
      "id": 1,
      "question": "如何办理退寝？",
      "answer": "退寝办理需要..."
    }
  ],
  "knowledges": [
    {
      "id": 1,
      "title": "退寝办理指南",
      "content": "..."
    }
  ],
  "suggestion": "您可能想问：如何办理退寝？"
}
```

---

## 数据概览

### 1. 获取完整总览数据

**请求**

```http
GET /overview/batch/{batchId}/full
```

**响应**

```json
{
  "batchInfo": {
    "id": 1,
    "name": "2024届毕业生离校",
    "status": 1,
    "startTime": "2024-06-01",
    "endTime": "2024-07-01"
  },
  "statistics": {
    "totalStudents": 3500,
    "completedStudents": 1200,
    "inProgressStudents": 1500,
    "notStartedStudents": 800,
    "completionRate": 34
  },
  "byNode": [
    {
      "nodeCode": "info_confirm",
      "nodeName": "信息确认",
      "completed": 3500,
      "pending": 0,
      "completionRate": 100
    }
  ],
  "byDepartment": [
    {
      "department": "计算机学院",
      "total": 500,
      "completed": 200,
      "rate": 40
    }
  ],
  "recentActivities": [
    {
      "id": 1,
      "studentName": "张三",
      "action": "完成了财务清算",
      "time": "2024-06-01 10:00:00"
    }
  ],
  "dailyTrend": [
    {
      "date": "2024-06-01",
      "completed": 100,
      "newStarted": 50
    }
  ]
}
```

### 2. 获取批次整体统计

**请求**

```http
GET /overview/batch/{batchId}/overview
```

### 3. 获取各环节统计

**请求**

```http
GET /overview/batch/{batchId}/nodes
```

### 4. 获取院系统计

**请求**

```http
GET /overview/batch/{batchId}/departments
```

### 5. 获取最近办理动态

**请求**

```http
GET /overview/batch/{batchId}/activities?limit=10
```

### 6. 获取办理趋势

**请求**

```http
GET /overview/batch/{batchId}/trend?startDate=2024-06-01&endDate=2024-06-30
```

---

## 归档管理

### 1. 获取归档批次列表

**请求**

```http
GET /batches/archived/list?page=1&size=20&keyword=
```

### 2. 获取归档学生数据

**请求**

```http
GET /batches/archived/{batchId}/students?page=1&size=20&keyword=
```

### 3. 获取归档批次详情

**请求**

```http
GET /batches/archived/{batchId}/detail
```

### 4. 导出归档数据

**请求**

```http
GET /batches/archived/{batchId}/export?format=excel
```

**响应**: 文件下载

---

## 角色权限管理

### 角色管理

#### 1. 创建角色

**请求**

```http
POST /role-menu/roles
```

**请求体**

```json
{
  "code": "admin",
  "name": "系统管理员",
  "description": "拥有全部权限",
  "dataScope": 1,
  "status": 1,
  "sort": 0
}
```

#### 2. 获取角色列表

**请求**

```http
GET /role-menu/roles
```

**响应**

```json
[
  {
    "id": 1,
    "code": "admin",
    "name": "系统管理员",
    "description": "拥有全部权限",
    "dataScope": 1,
    "dataScopeText": "全部数据",
    "status": 1,
    "sort": 0,
    "createTime": "2024-01-15 10:00:00"
  }
]
```

#### 3. 获取角色详情

**请求**

```http
GET /role-menu/roles/{roleId}
```

#### 4. 更新角色

**请求**

```http
PUT /role-menu/roles/{roleId}
```

#### 5. 删除角色

**请求**

```http
DELETE /role-menu/roles/{roleId}
```

#### 6. 分配角色菜单

**请求**

```http
POST /role-menu/roles/{roleId}/menus
```

**请求体**

```json
{
  "menuIds": [1, 2, 3, 11, 12]
}
```

#### 7. 获取角色菜单

**请求**

```http
GET /role-menu/roles/{roleId}/menus
```

#### 8. 获取角色权限标识

**请求**

```http
GET /role-menu/roles/{roleId}/permissions
```

### 菜单管理

#### 1. 创建菜单

**请求**

```http
POST /role-menu/menus
```

**请求体**

```json
{
  "parentId": 0,
  "name": "系统管理",
  "path": "/system",
  "component": "Layout",
  "icon": "Setting",
  "menuType": 1,
  "permission": "",
  "sortOrder": 1,
  "visible": true,
  "status": 1
}
```

#### 2. 获取菜单列表

**请求**

```http
GET /role-menu/menus
```

#### 3. 获取菜单树

**请求**

```http
GET /role-menu/menus/tree
```

**响应**

```json
[
  {
    "id": 1,
    "name": "系统管理",
    "path": "/system",
    "icon": "Setting",
    "children": [
      {
        "id": 11,
        "name": "用户管理",
        "path": "/system/users",
        "icon": "User"
      }
    ]
  }
]
```

#### 4. 更新菜单

**请求**

```http
PUT /role-menu/menus/{menuId}
```

#### 5. 删除菜单

**请求**

```http
DELETE /role-menu/menus/{menuId}
```

### 用户角色

#### 1. 分配用户角色

**请求**

```http
POST /role-menu/users/{userId}/roles
```

**请求体**

```json
{
  "roleIds": [1, 2]
}
```

#### 2. 获取用户角色

**请求**

```http
GET /role-menu/users/{userId}/roles
```

#### 3. 获取用户权限

**请求**

```http
GET /role-menu/users/{userId}/permissions
```

#### 4. 获取用户菜单

**请求**

```http
GET /role-menu/users/{userId}/menus
```

#### 5. 获取当前用户角色信息

**请求**

```http
GET /role-menu/user/role-info
```

### 数据选项

#### 1. 获取菜单类型选项

**请求**

```http
GET /role-menu/menu-type-options
```

**响应**

```json
[
  { "value": 1, "label": "目录" },
  { "value": 2, "label": "菜单" },
  { "value": 3, "label": "按钮" }
]
```

#### 2. 获取数据范围选项

**请求**

```http
GET /role-menu/data-scope-options
```

**响应**

```json
[
  { "value": 1, "label": "全部数据" },
  { "value": 2, "label": "本部门" },
  { "value": 3, "label": "本部门及以下" },
  { "value": 4, "label": "仅本人" },
  { "value": 5, "label": "自定义" }
]
```

---

## 附录

### 通用枚举值

#### 状态枚举

| 值 | 含义 |
|---|------|
| 0 | 禁用/未开始/草稿 |
| 1 | 启用/进行中/已发布 |
| 2 | 已完成/已归档 |
| 3 | 已跳过/其他 |

#### 学生类型

| 值 | 含义 |
|---|------|
| undergraduate | 本科生 |
| postgraduate | 研究生 |
| doctor | 博士生 |

#### 性别

| 值 | 含义 |
|---|------|
| male | 男 |
| female | 女 |
| other | 其他 |

### 错误码定义

| 错误码 | 说明 |
|-------|------|
| 200 | 成功 |
| 400001 | 参数校验失败 |
| 400002 | 数据已存在 |
| 400003 | 数据不存在 |
| 400004 | 状态不允许操作 |
| 401001 | Token过期 |
| 401002 | Token无效 |
| 403001 | 无权限访问 |
| 500001 | 服务器内部错误 |
| 500002 | 数据库操作失败 |

### 数据权限说明

根据用户角色的 `dataScope` 字段控制数据可见范围：

1. **全部数据** (1): 可查看所有数据
2. **本部门** (2): 只能查看本部门数据
3. **本部门及以下** (3): 查看本部门及下级部门数据
4. **仅本人** (4): 只能查看自己的数据
5. **自定义** (5): 通过自定义部门列表控制

# 离校管理系统 - PC端接口文档

> 基础路径: `/api/v1` | 认证方式: `Authorization: Bearer {token}`
> 最后更新: 2026-04-22

---

## 通用说明

### 响应结构

```json
{
  "code": 200,
  "message": "success",
  "data": {},
  "timestamp": 1682123456789
}
```

### 错误码

| code | 说明 |
|------|------|
| 200 | 成功 |
| 400 | 参数错误 |
| 401 | 未登录/Token过期 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器错误 |

### 分页参数

所有列表接口支持统一分页参数:

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `page` | number | 1 | 页码 |
| `size` | number | 20 | 每页条数 |

分页响应结构:
```json
{
  "list": [],
  "pagination": {
    "page": 1,
    "size": 20,
    "total": 100,
    "pages": 5
  }
}
```

---

## 1. 认证模块 (auth)

### 1.1 登录

`POST /auth/login`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户名 |
| password | string | 是 | 密码 |

**响应数据**:
```typescript
{
  token: string          // JWT令牌
  expiresIn: number      // 过期时间(秒)
  userInfo: {
    id: number
    username: string
    name: string
    role: 'admin' | 'teacher' | 'student'
    avatar?: string
  }
}
```

### 1.2 登出

`POST /auth/logout`

无请求参数。无响应数据。

### 1.3 获取当前用户信息

`GET /auth/profile`

**响应数据**:
```typescript
{
  id: number
  username: string
  name: string
  role: 'admin' | 'teacher' | 'student'
  avatar?: string
}
```

---

## 2. 批次管理 (batches)

### 2.1 获取批次列表

`GET /batches/list`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码 |
| size | number | 否 | 每页条数 |
| keyword | string | 否 | 关键字搜索 |
| status | number | 否 | 状态筛选 |

**响应数据**:
```typescript
{
  list: Batch[]
  pagination: { page, size, total, pages }
}
```

**Batch 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 批次ID |
| name | string | 批次名称 |
| startDate | string | 开始日期 |
| endDate | string | 结束日期 |
| status | number | 状态 |
| studentTypes | string[] | 学生类型 |
| studentCount | number | 学生总数 |
| completedCount | number | 已完成数 |
| description | string | 描述 |
| createTime | string | 创建时间 |
| updateTime | string | 更新时间 |

### 2.2 获取批次详情

`GET /batches/{id}`

**响应数据**: `Batch`

### 2.3 创建批次

`POST /batches`

**请求参数**: `Partial<Batch>`

**响应数据**: `{ id: number }`

### 2.4 更新批次

`PUT /batches/{id}`

**请求参数**: `Partial<Batch>`

### 2.5 删除批次

`DELETE /batches/{id}`

### 2.6 获取批次状态选项

`GET /batches/status-options`

**响应数据**: `{ value: number; label: string }[]`

### 2.7 获取学生类型选项

`GET /batches/student-type-options`

**响应数据**: `{ value: number; label: string }[]`

### 2.8 获取批次统计

`GET /batches/{id}/statistics`

**响应数据**: 批次统计对象

### 2.9 获取批次学生列表

`GET /batches/{batchId}/students`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码 |
| size | number | 否 | 每页条数 |
| keyword | string | 否 | 关键字 |
| status | number | 否 | 状态 |

**响应数据**: `{ list: Student[]; pagination }`

### 2.10 导入批次学生

`POST /batches/{batchId}/students`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| students | any[] | 是 | 学生数据数组 |

**响应数据**: `{ count: number }`

### 2.11 更新批次学生

`PUT /batches/{batchId}/students/{studentId}`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentName | string | 否 | 姓名 |
| department | string | 否 | 院系 |
| major | string | 否 | 专业 |
| className | string | 否 | 班级 |
| status | number | 否 | 状态 |

### 2.12 移除批次学生

`DELETE /batches/{batchId}/students/{studentId}`

---

## 3. 学生管理 (students)

### 3.1 获取学生列表

`GET /students`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码 |
| size | number | 否 | 每页条数 |
| keyword | string | 否 | 关键字 |
| department | string | 否 | 院系 |
| status | string | 否 | 状态 |

**Student 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 学生ID |
| studentNo | string | 学号 |
| name | string | 姓名 |
| gender | string | 性别 |
| department | string | 院系 |
| major | string | 专业 |
| className | string | 班级 |
| phone | string | 手机号 |
| status | string | 状态编码 |
| statusText | string | 状态文本 |
| progress | number | 办理进度(0-100) |
| createTime | string | 创建时间 |

### 3.2 导入学生

`POST /students/import`

**请求参数**: FormData (Excel文件)

---

## 4. 信息确认 (student-info)

### 4.1 获取学生详细信息

`GET /student-info/batch/{batchId}/student/{studentId}`

**StudentInfo 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 记录ID |
| batchId | number | 批次ID |
| studentId | number | 学生ID |
| studentNo | string | 学号 |
| studentName | string | 姓名 |
| studentType | string | 学生类型 |
| gender | string | 性别 |
| phone | string | 手机 |
| email | string | 邮箱 |
| idCard | string | 身份证号 |
| department | string | 院系 |
| major | string | 专业 |
| className | string | 班级 |
| status | number | 确认状态 |
| progress | number | 进度 |
| infoConfirmStatus | number | 信息确认状态 |
| infoConfirmStatusText | string | 确认状态文本 |
| infoConfirmTime | string | 确认时间 |
| infoConfirmRemark | string | 确认备注 |

### 4.2 确认学生信息

`POST /student-info/batch/{batchId}/student/{studentId}/confirm`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phone | string | 否 | 更新手机号 |
| email | string | 否 | 更新邮箱 |
| remark | string | 否 | 备注 |

### 4.3 提交信息反馈(异议)

`POST /student-info/batch/{batchId}/student/{studentId}/feedback`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| issueType | string | 是 | 问题类型 |
| issueContent | string | 是 | 问题内容 |
| suggestedValue | string | 否 | 建议值 |

### 4.4 管理员更新学生信息

`PUT /student-info/batch/{batchId}/student/{studentId}`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentName | string | 否 | 姓名 |
| phone | string | 否 | 手机 |
| email | string | 否 | 邮箱 |
| idCard | string | 否 | 身份证号 |
| department | string | 否 | 院系 |
| major | string | 否 | 专业 |
| className | string | 否 | 班级 |

### 4.5 获取确认记录

`GET /student-info/batch/{batchId}/logs`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentId | number | 否 | 学生ID |
| limit | number | 否 | 限制条数 |

**响应数据**: `StudentInfoConfirmLog[]`

### 4.6 获取批次确认统计

`GET /student-info/batch/{batchId}/stats`

**BatchConfirmStats 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| total | number | 总人数 |
| confirmed | number | 已确认 |
| notConfirmed | number | 未确认 |
| hasIssue | number | 有异议 |
| confirmRate | number | 确认率 |

### 4.7 获取确认状态选项

`GET /student-info/status-options`

**响应数据**: `{ value: number; label: string }[]`

---

## 5. 流程配置 (process)

### 5.1 获取流程配置列表

`GET /process/configs/list`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| batchId | number | 否 | 批次ID |

**ProcessConfig 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 配置ID |
| batchId | number | 批次ID |
| studentType | string | 学生类型 |
| name | string | 配置名称 |
| description | string | 描述 |
| status | number | 状态 |
| configStatus | number | 配置状态 |
| createdAt | string | 创建时间 |
| updatedAt | string | 更新时间 |

### 5.2 获取流程配置详情

`GET /process/configs/{id}`

### 5.3 创建流程配置

`POST /process/configs`

### 5.4 更新流程配置

`PUT /process/configs/{id}`

### 5.5 删除流程配置

`DELETE /process/configs/{id}`

### 5.6 发布流程配置

`POST /process/configs/{id}/publish`

### 5.7 归档流程配置

`POST /process/configs/{id}/archive`

### 5.8 获取配置状态选项

`GET /process/configs/status-options`

### 5.9 获取节点代码选项

`GET /process/node-code-options`

### 5.10 获取节点设置列表

`GET /process/node-settings`

**查询参数**: `batchId` (可选)

### 5.11 保存节点设置

`POST /process/node-settings`

### 5.12 删除节点设置

`DELETE /process/node-settings/{id}`

### 5.13 获取办理方式选项

`GET /process/handle-type-options`

---

## 6. 流程引擎 (process-engine, v1版)

> 注意: 此模块前缀为 `/api/v1/process/`，建议逐步迁移至 process 模块

### 6.1 获取流程配置列表

`GET /api/v1/process/configs`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| batchId | number | 否 | 批次ID |
| studentType | string | 否 | 学生类型 |
| page | number | 否 | 页码 |
| size | number | 否 | 每页条数 |

### 6.2 获取流程配置详情

`GET /api/v1/process/configs/{id}`

### 6.3 创建流程配置

`POST /api/v1/process/configs`

**CreateProcessConfigRequest 结构**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| batchId | number | 是 | 批次ID |
| studentType | StudentType | 是 | 学生类型 |
| name | string | 是 | 配置名称 |
| description | string | 否 | 描述 |
| groups | CreateGroupRequest[] | 是 | 分组列表 |

**CreateGroupRequest 结构**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 分组名称 |
| order | number | 是 | 排序 |
| description | string | 否 | 描述 |
| nodes | CreateNodeRequest[] | 是 | 节点列表 |

**CreateNodeRequest 结构**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| nodeCode | string | 是 | 节点代码 |
| name | string | 是 | 节点名称 |
| isRequired | boolean | 是 | 是否必需 |
| order | number | 是 | 排序 |
| description | string | 否 | 描述 |
| icon | string | 否 | 图标 |
| moduleType | string | 否 | 模块类型 |
| moduleConfig | any | 否 | 模块配置 |

### 6.4 更新流程配置

`PUT /api/v1/process/configs/{id}`

### 6.5 删除流程配置

`DELETE /api/v1/process/configs/{id}`

### 6.6 获取学生流程状态

`GET /api/v1/process/student/{studentId}/status`

**查询参数**: `batchId`

**StudentProcessStatusResponse 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| studentId | number | 学生ID |
| batchId | number | 批次ID |
| configId | number | 配置ID |
| overallStatus | OverallStatus | 整体状态 |
| currentGroupId | number \| null | 当前组ID |
| groups | GroupStatusView[] | 各组状态 |

**GroupStatusView 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| groupId | number | 组ID |
| groupName | string | 组名 |
| order | number | 排序 |
| status | GroupStatus | 组状态(0=锁定,1=可办理,2=已完成) |
| statusText | string | 状态文本 |
| completedCount | number | 已完成节点数 |
| totalCount | number | 总节点数 |
| canProcess | boolean | 是否可办理 |
| lockedReason | string | 锁定原因 |
| nodes | NodeStatusView[] | 节点状态列表 |

**NodeStatusView 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| nodeId | number | 节点ID |
| nodeCode | string | 节点代码 |
| name | string | 节点名称 |
| isRequired | boolean | 是否必需 |
| status | NodeStatus | 状态(0=未开始,1=进行中,2=已完成,3=已跳过) |
| statusText | string | 状态文本 |
| canProcess | boolean | 是否可办理 |
| startedAt | string | 开始时间 |
| completedAt | string | 完成时间 |

### 6.7 开始办理节点

`POST /api/v1/process/nodes/{nodeId}/start`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentId | number | 是 | 学生ID |
| batchId | number | 是 | 批次ID |

### 6.8 完成节点

`POST /api/v1/process/nodes/{nodeId}/complete`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentId | number | 是 | 学生ID |
| batchId | number | 是 | 批次ID |
| remark | string | 否 | 备注 |

**响应数据 CompleteNodeResult**:
| 字段 | 类型 | 说明 |
|------|------|------|
| completedNodeId | number | 已完成节点ID |
| nextUnlockNodes | number[] | 解锁的下一批节点 |
| groupCompleted | boolean | 当前组是否完成 |
| overallProgress | number | 总体进度(0-100) |

### 6.9 跳过节点

`POST /api/v1/process/nodes/{nodeId}/skip`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentId | number | 是 | 学生ID |
| batchId | number | 是 | 批次ID |
| reason | string | 否 | 跳过原因 |

### 6.10 重置节点

`POST /api/v1/process/nodes/{nodeId}/reset`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentId | number | 是 | 学生ID |
| batchId | number | 是 | 批次ID |
| reason | string | 否 | 重置原因 |

### 6.11 初始化学生流程

`POST /api/v1/process/init`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentId | number | 是 | 学生ID |
| batchId | number | 是 | 批次ID |
| studentType | string | 是 | 学生类型 |

---

## 7. 财务模块 (finance)

### 7.1 创建缴费项目

`POST /finance/items`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| batchId | number | 是 | 批次ID |
| code | string | 是 | 项目编码 |
| name | string | 是 | 项目名称 |
| description | string | 否 | 描述 |
| isRequired | boolean | 否 | 是否必需 |
| sortOrder | number | 否 | 排序 |

### 7.2 获取缴费项目列表

`GET /finance/items/batch/{batchId}`

**查询参数**: `includeDisabled` (boolean, 可选)

**FinanceItem 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 项目ID |
| batchId | number | 批次ID |
| code | string | 编码 |
| name | string | 名称 |
| description | string | 描述 |
| isRequired | boolean | 是否必需 |
| status | number | 状态 |
| sortOrder | number | 排序 |

### 7.3 更新缴费项目

`PUT /finance/items/{itemId}`

### 7.4 删除缴费项目

`DELETE /finance/items/{itemId}`

### 7.5 获取学生财务记录

`GET /finance/batch/{batchId}/student/{studentId}`

**StudentFinance 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 记录ID |
| batchId | number | 批次ID |
| studentId | number | 学生ID |
| itemId | number | 项目ID |
| itemName | string | 项目名称 |
| itemCode | string | 项目编码 |
| amount | number | 应缴金额 |
| paidAmount | number | 已缴金额 |
| status | number | 状态 |
| statusText | string | 状态文本 |
| payTime | string | 缴费时间 |
| payMethod | string | 缴费方式 |
| payOrderNo | string | 订单号 |
| remark | string | 备注 |

### 7.6 获取学生财务汇总

`GET /finance/batch/{batchId}/student/{studentId}/summary`

**StudentFinanceSummary 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| studentId | number | 学生ID |
| studentName | string | 姓名 |
| studentNo | string | 学号 |
| totalAmount | number | 应缴总额 |
| totalPaid | number | 已缴总额 |
| totalUnpaid | number | 未缴总额 |
| itemCount | number | 项目数 |
| unpaidCount | number | 未缴项目数 |
| status | number | 状态 |
| statusText | string | 状态文本 |

### 7.7 初始化学生财务

`POST /finance/init`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| batchId | number | 是 | 批次ID |
| itemId | number | 是 | 项目ID |
| defaultAmount | number | 是 | 默认金额 |

### 7.8 学生缴费

`POST /finance/batch/{batchId}/student/{studentId}/item/{itemId}/pay`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| amount | number | 是 | 缴费金额 |
| payMethod | string | 否 | 缴费方式 |
| payOrderNo | string | 否 | 订单号 |
| remark | string | 否 | 备注 |

### 7.9 减免学生费用

`POST /finance/batch/{batchId}/student/{studentId}/item/{itemId}/waive`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| remark | string | 否 | 减免原因 |

### 7.10 获取批次财务统计

`GET /finance/batch/{batchId}/statistics`

**FinanceStatistics 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| totalStudents | number | 总人数 |
| clearedStudents | number | 已清缴人数 |
| unclearedStudents | number | 未清缴人数 |
| totalAmount | number | 应缴总额 |
| totalPaid | number | 已缴总额 |
| totalUnpaid | number | 未缴总额 |
| itemStats | ItemStat[] | 各项目统计 |

### 7.11 获取缴费日志

`GET /finance/batch/{batchId}/logs`

**查询参数**: `studentId`, `limit`

### 7.12 获取财务状态选项

`GET /finance/status-options`

---

## 8. 是否环节模块 (boolean)

### 8.1 创建环节配置

`POST /boolean/configs`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| batchId | number | 是 | 批次ID |
| code | string | 是 | 环节编码 |
| name | string | 是 | 环节名称 |
| description | string | 否 | 描述 |
| linkType | number | 否 | 环节类型 |
| dataSource | string | 否 | 数据源 |
| isRequired | boolean | 否 | 是否必需 |
| sortOrder | number | 否 | 排序 |

### 8.2 获取环节配置列表

`GET /boolean/configs/batch/{batchId}`

**查询参数**: `includeDisabled` (boolean, 可选)

**BooleanLinkConfig 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 环节ID |
| batchId | number | 批次ID |
| code | string | 编码 |
| name | string | 名称 |
| description | string | 描述 |
| linkType | number | 类型(1=人工,2=自动,3=混合) |
| linkTypeText | string | 类型文本 |
| dataSource | string | 数据源 |
| isRequired | boolean | 是否必需 |
| sortOrder | number | 排序 |
| status | number | 状态 |

### 8.3 更新环节配置

`PUT /boolean/configs/{linkId}`

### 8.4 删除环节配置

`DELETE /boolean/configs/{linkId}`

### 8.5 初始化学生环节状态

`POST /boolean/batch/{batchId}/init`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentIds | number[] | 是 | 学生ID数组 |

### 8.6 获取学生环节状态

`GET /boolean/batch/{batchId}/student/{studentId}`

**StudentBooleanStatus 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 记录ID |
| batchId | number | 批次ID |
| studentId | number | 学生ID |
| linkId | number | 环节ID |
| linkName | string | 环节名称 |
| linkCode | string | 环节编码 |
| linkType | number | 环节类型 |
| status | number | 状态 |
| statusText | string | 状态文本 |
| autoResult | boolean | 自动判定结果 |
| auditResult | boolean | 人工审核结果 |
| auditTime | string | 审核时间 |
| auditor | string | 审核人 |
| auditRemark | string | 审核备注 |

### 8.7 更新自动判定结果

`PUT /boolean/batch/{batchId}/student/{studentId}/link/{linkId}/auto`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| result | boolean | 是 | 判定结果 |

### 8.8 审核环节状态

`POST /boolean/batch/{batchId}/student/{studentId}/link/{linkId}/audit`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| action | number | 是 | 审核动作(通过/不通过) |
| remark | string | 否 | 备注 |

### 8.9 批量审核

`POST /boolean/batch/{batchId}/batch-audit`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| linkId | number | 是 | 环节ID |
| studentIds | number[] | 是 | 学生ID数组 |
| action | number | 是 | 审核动作 |
| remark | string | 否 | 备注 |

**响应数据**: `{ success: number; failed: number }`

### 8.10 获取学生环节汇总

`GET /boolean/batch/{batchId}/student/{studentId}/summary`

**StudentBooleanSummary 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| studentId | number | 学生ID |
| studentName | string | 姓名 |
| studentNo | string | 学号 |
| department | string | 院系 |
| major | string | 专业 |
| totalLinks | number | 环节总数 |
| passedCount | number | 已通过数 |
| rejectedCount | number | 未通过数 |
| pendingCount | number | 待审核数 |
| uncheckedCount | number | 未检查数 |
| completionRate | number | 完成率 |
| overallStatus | number | 整体状态 |

### 8.11 获取批次环节统计

`GET /boolean/batch/{batchId}/statistics`

**BooleanStatistics 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| totalStudents | number | 总人数 |
| allPassedStudents | number | 全部通过人数 |
| hasRejectedStudents | number | 有未通过人数 |
| pendingStudents | number | 待审核人数 |
| linkStats | LinkStat[] | 各环节统计 |

### 8.12 获取环节学生列表

`GET /boolean/batch/{batchId}/students`

**查询参数**: `status`, `linkId`, `page`, `size`

### 8.13 获取审核日志

`GET /boolean/batch/{batchId}/logs`

**查询参数**: `studentId`, `linkId`, `limit`

### 8.14 获取环节状态选项

`GET /boolean/status-options`

### 8.15 获取环节类型选项

`GET /boolean/link-type-options`

---

## 9. 办结单模块 (completion)

### 9.1 创建办结单模板

`POST /completion/templates`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| batchId | number | 是 | 批次ID |
| name | string | 是 | 模板名称 |
| content | string | 否 | 模板内容 |
| header | string | 否 | 页眉 |
| footer | string | 否 | 页脚 |
| sealUrl | string | 否 | 印章图片URL |
| isDefault | boolean | 否 | 是否默认模板 |

### 9.2 获取模板列表

`GET /completion/templates/batch/{batchId}`

**CompletionTemplate 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 模板ID |
| batchId | number | 批次ID |
| name | string | 模板名称 |
| content | string | 内容 |
| header | string | 页眉 |
| footer | string | 页脚 |
| sealUrl | string | 印章URL |
| isDefault | boolean | 是否默认 |
| status | number | 状态 |

### 9.3 更新模板

`PUT /completion/templates/{templateId}`

### 9.4 删除模板

`DELETE /completion/templates/{templateId}`

### 9.5 生成办结单

`POST /completion`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| batchId | number | 是 | 批次ID |
| studentId | number | 是 | 学生ID |
| templateId | number | 否 | 模板ID |
| completionData | CompletionData | 是 | 办结数据 |

**CompletionData 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| studentName | string | 姓名 |
| studentNo | string | 学号 |
| department | string | 院系 |
| major | string | 专业 |
| infoConfirmStatus | string | 信息确认状态 |
| financeStatus | string | 财务状态 |
| libraryStatus | string | 图书馆状态 |
| dormitoryStatus | string | 退寝状态 |
| certificateStatus | string | 证书状态 |
| completionTime | string | 办结时间 |

### 9.6 获取学生办结单

`GET /completion/batch/{batchId}/student/{studentId}`

**StudentCompletion 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 办结单ID |
| batchId | number | 批次ID |
| studentId | number | 学生ID |
| completionNo | string | 办结单编号 |
| templateId | number | 模板ID |
| templateName | string | 模板名称 |
| status | number | 状态 |
| statusText | string | 状态文本 |
| completionData | CompletionData | 办结数据 |
| pdfUrl | string | PDF链接 |
| completedAt | string | 生成时间 |
| confirmedAt | string | 确认时间 |
| printedAt | string | 打印时间 |

### 9.7 确认办结单

`POST /completion/{completionId}/confirm`

### 9.8 记录打印

`POST /completion/{completionId}/print`

### 9.9 获取办结单内容

`GET /completion/{completionId}/content`

**响应数据**: `{ content: string }`

### 9.10 获取批次办结统计

`GET /completion/batch/{batchId}/statistics`

**CompletionStatistics 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| totalStudents | number | 总人数 |
| notGenerated | number | 未生成 |
| generated | number | 已生成 |
| confirmed | number | 已确认 |
| printed | number | 已打印 |
| completionRate | number | 完成率 |

### 9.11 获取办结单列表

`GET /completion/batch/{batchId}/list`

**查询参数**: `status`, `page`, `size`

### 9.12 获取办结单状态选项

`GET /completion/status-options`

---

## 10. 楼栋/寝室管理 (buildings)

### 10.1 获取楼栋列表

`GET /buildings/list`

**Building 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 楼栋ID |
| name | string | 楼栋名称 |
| code | string | 编码 |
| campus | string | 校区 |
| type | number | 类型 |
| address | string | 地址 |
| longitude | number | 经度 |
| latitude | number | 纬度 |
| managerName | string | 管理员 |
| managerPhone | string | 管理员电话 |
| totalDorms | number | 寝室总数 |
| totalBeds | number | 床位总数 |
| occupiedBeds | number | 已入住床位 |
| status | number | 状态 |

### 10.2 获取楼栋详情

`GET /buildings/{id}`

### 10.3 创建楼栋

`POST /buildings`

### 10.4 更新楼栋

`PUT /buildings/{id}`

### 10.5 删除楼栋

`DELETE /buildings/{id}`

### 10.6 获取楼栋类型选项

`GET /buildings/type-options`

### 10.7 获取寝室列表

`GET /buildings/dormitories/list`

**Dormitory 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 寝室ID |
| buildingId | number | 楼栋ID |
| buildingName | string | 楼栋名称 |
| roomNo | string | 房间号 |
| floor | number | 楼层 |
| capacity | number | 容量 |
| occupiedCount | number | 已入住数 |
| status | number | 状态 |

### 10.8 创建寝室

`POST /buildings/dormitories`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| buildingId | number | 是 | 楼栋ID |
| roomNo | string | 是 | 房间号 |
| capacity | number | 是 | 容量 |

### 10.9 删除寝室

`DELETE /buildings/dormitories/{id}`

### 10.10 获取寝室状态选项

`GET /buildings/dormitories/status-options`

### 10.11 分配学生寝室

`POST /buildings/student-dorm/assign`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studentId | number | 是 | 学生ID |
| studentNo | string | 是 | 学号 |
| studentName | string | 否 | 姓名 |
| dormitoryId | number | 是 | 寝室ID |
| checkInDate | string | 是 | 入住日期 |

### 10.12 学生退寝

`POST /buildings/student-dorm/{id}/checkout`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| checkOutDate | string | 是 | 退寝日期 |
| checkOutType | number | 是 | 退寝类型 |
| operatorId | number | 否 | 操作人ID |
| remark | string | 否 | 备注 |

### 10.13 获取学生住宿列表

`GET /buildings/student-dorm/list`

**StudentDorm 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 记录ID |
| studentId | number | 学生ID |
| studentNo | string | 学号 |
| studentName | string | 姓名 |
| dormitoryId | number | 寝室ID |
| dormitoryRoomNo | string | 房间号 |
| buildingName | string | 楼栋名称 |
| checkInDate | string | 入住日期 |
| checkOutDate | string | 退寝日期 |
| checkOutType | number | 退寝类型 |
| status | number | 状态 |

---

## 11. 小助手模块 (chatbot)

### 11.1 保存机器人配置

`POST /chatbot/config`

**ChatbotConfig 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 配置ID |
| batchId | number | 批次ID |
| name | string | 机器人名称 |
| welcomeMessage | string | 欢迎语 |
| avatar | string | 头像URL |
| position | 'left' \| 'right' | 位置 |
| autoOpen | boolean | 自动打开 |
| showHistory | boolean | 显示历史 |
| isDefault | boolean | 是否默认 |
| status | number | 状态 |

### 11.2 获取机器人配置

`GET /chatbot/config/batch/{batchId}`

### 11.3 获取完整配置(学生端)

`GET /chatbot/config/batch/{batchId}/full`

**ChatbotFullConfig 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| config | ChatbotConfig | 机器人配置 |
| categories | ChatbotCategory[] | 分类列表 |
| hotFaqs | ChatbotFaq[] | 热门问题 |
| quickQuestions | ChatbotQuickQuestion[] | 快捷问题 |

### 11.4 创建分类

`POST /chatbot/categories`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| batchId | number | 是 | 批次ID |
| name | string | 是 | 分类名称 |
| description | string | 否 | 描述 |
| icon | string | 否 | 图标 |
| sortOrder | number | 否 | 排序 |

### 11.5 获取分类列表

`GET /chatbot/categories/batch/{batchId}`

### 11.6 更新分类

`PUT /chatbot/categories/{categoryId}`

### 11.7 删除分类

`DELETE /chatbot/categories/{categoryId}`

### 11.8 创建知识库条目

`POST /chatbot/knowledge`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| batchId | number | 是 | 批次ID |
| categoryId | number | 否 | 分类ID |
| title | string | 是 | 标题 |
| content | string | 是 | 内容 |
| keywords | string | 否 | 关键词 |
| sortOrder | number | 否 | 排序 |

### 11.9 获取知识库列表

`GET /chatbot/knowledge/batch/{batchId}`

**查询参数**: `categoryId`, `keyword`, `page`, `size`

### 11.10 获取知识库详情

`GET /chatbot/knowledge/{knowledgeId}`

### 11.11 更新知识库

`PUT /chatbot/knowledge/{knowledgeId}`

### 11.12 删除知识库

`DELETE /chatbot/knowledge/{knowledgeId}`

### 11.13 创建FAQ

`POST /chatbot/faq`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| batchId | number | 是 | 批次ID |
| question | string | 是 | 问题 |
| answer | string | 是 | 答案 |
| category | string | 否 | 分类 |
| hot | boolean | 否 | 是否热门 |
| sortOrder | number | 否 | 排序 |

### 11.14 获取FAQ列表

`GET /chatbot/faq/batch/{batchId}`

**查询参数**: `category`, `hot`, `keyword`, `page`, `size`

### 11.15 更新FAQ

`PUT /chatbot/faq/{faqId}`

### 11.16 删除FAQ

`DELETE /chatbot/faq/{faqId}`

### 11.17 创建快捷问题

`POST /chatbot/quick-questions`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| batchId | number | 是 | 批次ID |
| question | string | 是 | 问题文本 |
| sortOrder | number | 否 | 排序 |

### 11.18 获取快捷问题列表

`GET /chatbot/quick-questions/batch/{batchId}`

### 11.19 更新快捷问题

`PUT /chatbot/quick-questions/{questionId}`

### 11.20 删除快捷问题

`DELETE /chatbot/quick-questions/{questionId}`

### 11.21 智能搜索

`GET /chatbot/search/batch/{batchId}`

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| keyword | string | 是 | 搜索关键词 |
| limit | number | 否 | 返回条数 |

**ChatbotSearchResult 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| type | 'knowledge' \| 'faq' | 结果类型 |
| id | number | 条目ID |
| title | string | 标题 |
| content | string | 内容 |
| category | string | 分类 |
| relevance | number | 相关度 |

---

## 12. 首页配置 (homepage)

### 12.1 创建首页配置

`POST /homepage`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| batchId | number | 是 | 批次ID |
| title | string | 是 | 标题 |
| welcome | string | 否 | 欢迎语 |
| showBanner | boolean | 否 | 显示Banner |
| showProgress | boolean | 否 | 显示进度 |
| showStats | boolean | 否 | 显示统计 |
| isDefault | boolean | 否 | 是否默认 |

### 12.2 获取配置详情

`GET /homepage/{id}`

**HomepageFullConfig 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| config | HomepageConfig | 基础配置 |
| services | HomepageService[] | 服务列表 |
| announcements | HomepageAnnouncement[] | 公告列表 |

### 12.3 获取批次首页配置

`GET /homepage/batch/{batchId}`

### 12.4 获取配置列表

`GET /homepage/list`

**查询参数**: `page`, `size`, `batchId`, `status`

### 12.5 更新配置

`PUT /homepage/{id}`

### 12.6 删除配置

`DELETE /homepage/{id}`

### 12.7 添加服务

`POST /homepage/{configId}/services`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 服务名称 |
| icon | string | 否 | 图标 |
| description | string | 否 | 描述 |
| type | 'internal' \| 'external' | 是 | 类型 |
| link | string | 是 | 链接 |
| visible | boolean | 否 | 是否可见 |
| sortOrder | number | 否 | 排序 |

### 12.8 更新服务

`PUT /homepage/services/{serviceId}`

### 12.9 删除服务

`DELETE /homepage/services/{serviceId}`

### 12.10 添加公告

`POST /homepage/{configId}/announcements`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| title | string | 是 | 公告标题 |
| content | string | 否 | 公告内容 |
| position | 'top' \| 'banner' \| 'popup' | 否 | 位置 |
| startTime | string | 否 | 开始时间 |
| endTime | string | 否 | 结束时间 |
| isActive | boolean | 否 | 是否激活 |
| sortOrder | number | 否 | 排序 |

### 12.11 更新公告

`PUT /homepage/announcements/{announcementId}`

### 12.12 删除公告

`DELETE /homepage/announcements/{announcementId}`

---

## 13. 总览统计 (overview)

### 13.1 获取完整总览数据

`GET /overview/batch/{batchId}/full`

**FullOverview 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| overview | BatchOverview | 整体概览 |
| nodeStats | NodeStatistics[] | 各环节统计 |
| departmentStats | DepartmentStatistics[] | 院系统计 |
| recentActivities | RecentActivity[] | 最近动态 |

### 13.2 获取批次整体统计

`GET /overview/batch/{batchId}/overview`

**BatchOverview 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| totalStudents | number | 总人数 |
| notStarted | number | 未开始 |
| inProgress | number | 进行中 |
| completed | number | 已完成 |
| completionRate | number | 完成率 |
| avgProgress | number | 平均进度 |

### 13.3 获取各环节统计

`GET /overview/batch/{batchId}/nodes`

**NodeStatistics 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| nodeCode | string | 节点代码 |
| nodeName | string | 节点名称 |
| total | number | 总数 |
| completed | number | 已完成 |
| inProgress | number | 进行中 |
| notStarted | number | 未开始 |
| completionRate | number | 完成率 |

### 13.4 获取院系统计

`GET /overview/batch/{batchId}/departments`

**DepartmentStatistics 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| department | string | 院系 |
| total | number | 总数 |
| completed | number | 已完成 |
| inProgress | number | 进行中 |
| notStarted | number | 未开始 |
| completionRate | number | 完成率 |
| avgProgress | number | 平均进度 |

### 13.5 获取最近动态

`GET /overview/batch/{batchId}/activities`

**查询参数**: `limit` (number, 可选)

**RecentActivity 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| studentName | string | 学生姓名 |
| studentNo | string | 学号 |
| action | string | 操作 |
| nodeName | string | 节点名 |
| time | string | 时间 |

### 13.6 获取办理趋势

`GET /overview/batch/{batchId}/trend`

**查询参数**: `days` (number, 可选)

**DailyTrend 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| date | string | 日期 |
| completed | number | 完成数 |
| started | number | 开始数 |

---

## 14. 归档查询 (archive)

### 14.1 获取归档批次列表

`GET /batches/archived/list`

**查询参数**: `page`, `size`, `keyword`, `year`

**ArchivedBatch 结构**: 同 Batch

### 14.2 获取归档批次学生

`GET /batches/archived/{batchId}/students`

**查询参数**: `page`, `size`, `keyword`, `status`, `department`

### 14.3 获取归档批次详情

`GET /batches/archived/{batchId}/detail`

**ArchivedBatchDetail 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| batch | ArchivedBatch | 批次信息 |
| statistics | object | 统计(totalStudents, completed, notCompleted, completionRate) |
| departmentStats | object[] | 院系统计(department, count, completed) |

### 14.4 导出归档学生数据

`GET /batches/archived/{batchId}/export`

**响应**: Blob (Excel文件)

---

## 15. 角色菜单权限 (role-menu)

### 15.1 创建菜单

`POST /role-menu/menus`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| parentId | number | 否 | 父菜单ID |
| name | string | 是 | 菜单名称 |
| title | string | 否 | 标题 |
| icon | string | 否 | 图标 |
| path | string | 否 | 路由路径 |
| component | string | 否 | 组件路径 |
| permission | string | 否 | 权限标识 |
| menuType | number | 否 | 类型(1=目录,2=菜单,3=按钮) |
| sortOrder | number | 否 | 排序 |

### 15.2 获取菜单列表

`GET /role-menu/menus`

**查询参数**: `status`, `menuType`

### 15.3 获取菜单树

`GET /role-menu/menus/tree`

### 15.4 更新菜单

`PUT /role-menu/menus/{menuId}`

### 15.5 删除菜单

`DELETE /role-menu/menus/{menuId}`

### 15.6 创建角色

`POST /role-menu/roles`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| code | string | 是 | 角色编码 |
| name | string | 是 | 角色名称 |
| description | string | 否 | 描述 |
| dataScope | number | 否 | 数据范围(1=全部,2=本部门,3=本部门及以下,4=仅本人,5=自定义) |
| sortOrder | number | 否 | 排序 |

### 15.7 获取角色列表

`GET /role-menu/roles`

**查询参数**: `status`

### 15.8 获取角色详情

`GET /role-menu/roles/{roleId}`

### 15.9 更新角色

`PUT /role-menu/roles/{roleId}`

### 15.10 删除角色

`DELETE /role-menu/roles/{roleId}`

### 15.11 分配角色菜单权限

`POST /role-menu/roles/{roleId}/menus`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| menuIds | number[] | 是 | 菜单ID数组 |

### 15.12 获取角色菜单权限

`GET /role-menu/roles/{roleId}/menus`

**响应数据**: `number[]` (菜单ID数组)

### 15.13 获取角色权限标识

`GET /role-menu/roles/{roleId}/permissions`

**响应数据**: `string[]` (权限标识数组)

### 15.14 分配用户角色

`POST /role-menu/users/{userId}/roles`

**请求参数**:
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| roleIds | number[] | 是 | 角色ID数组 |

### 15.15 获取用户角色

`GET /role-menu/users/{userId}/roles`

### 15.16 获取用户权限

`GET /role-menu/users/{userId}/permissions`

### 15.17 获取用户菜单

`GET /role-menu/users/{userId}/menus`

### 15.18 获取当前用户角色信息

`GET /role-menu/user/role-info`

**UserRoleInfo 结构**:
| 字段 | 类型 | 说明 |
|------|------|------|
| roles | SystemRole[] | 角色列表 |
| permissions | string[] | 权限标识列表 |
| menus | SystemMenu[] | 菜单列表 |

### 15.19 获取菜单类型选项

`GET /role-menu/menu-type-options`

### 15.20 获取数据范围选项

`GET /role-menu/data-scope-options`

---

## 接口统计

| 模块 | 接口数 | 前缀 |
|------|--------|------|
| 认证 | 3 | /auth |
| 批次管理 | 12 | /batches |
| 学生管理 | 2 | /students |
| 信息确认 | 7 | /student-info |
| 流程配置(v2) | 13 | /process |
| 流程引擎(v1) | 11 | /api/v1/process |
| 财务 | 12 | /finance |
| 是否环节 | 15 | /boolean |
| 办结单 | 12 | /completion |
| 楼栋/寝室 | 13 | /buildings |
| 小助手 | 21 | /chatbot |
| 首页配置 | 12 | /homepage |
| 总览统计 | 6 | /overview |
| 归档查询 | 4 | /batches/archived |
| 角色菜单 | 20 | /role-menu |
| **合计** | **163** | |

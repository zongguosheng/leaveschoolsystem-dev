# 流程引擎API文档

## 基础信息

- **Base URL**: `/api/process`
- **认证**: 需要 JWT Token

## 接口列表

### 1. 创建流程配置

```
POST /configs
```

**权限**: admin, super_admin

**请求体**:
```json
{
  "batchId": 1,
  "studentType": "undergraduate",
  "name": "本科生离校流程",
  "description": "2026届本科生离校流程",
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
    }
  ]
}
```

**响应**:
```json
{
  "code": 200,
  "message": "流程配置创建成功",
  "data": {
    "id": 1
  }
}
```

### 2. 获取流程配置

```
GET /configs/:batchId/:studentType
```

**响应**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "id": 1,
    "batchId": 1,
    "studentType": "undergraduate",
    "name": "本科生离校流程",
    "groups": [...]
  }
}
```

### 3. 获取学生办理进度

```
GET /progress/:studentId
```

**响应**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "studentId": 1,
    "configId": 1,
    "overallStatus": 1,
    "currentGroupId": 2,
    "groups": [...]
  }
}
```

### 4. 更新节点状态

```
POST /status/:studentId/:nodeId
```

**请求体**:
```json
{
  "status": 2,
  "remark": "已完成确认"
}
```

**状态值**:
- 0: 未开始
- 1: 进行中
- 2: 已完成
- 3: 已跳过

## 错误码

| 错误码 | 说明 |
|-------|------|
| 400 | 请求参数错误 |
| 401 | 未认证 |
| 403 | 权限不足 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

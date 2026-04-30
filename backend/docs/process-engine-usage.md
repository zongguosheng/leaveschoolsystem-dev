# 流程引擎使用说明

## 概述

流程引擎采用**分组并行**模式：
- 同一分组内的节点可以并行办理
- 分组之间按顺序推进，前一分组完成后才能进入下一分组

## 快速开始

### 1. 创建流程配置

```bash
curl -X POST http://localhost:3000/api/process/configs \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "batchId": 1,
    "studentType": "undergraduate",
    "name": "2026届本科生离校流程",
    "groups": [
      {
        "name": "基础确认",
        "order": 1,
        "nodes": [
          {"nodeCode": "info_confirm", "name": "信息确认", "isRequired": true, "order": 1},
          {"nodeCode": "doc_verify", "name": "资料核对", "isRequired": false, "order": 2}
        ]
      },
      {
        "name": "清算办理",
        "order": 2,
        "nodes": [
          {"nodeCode": "finance", "name": "财务清算", "isRequired": true, "order": 1},
          {"nodeCode": "library", "name": "图书归还", "isRequired": true, "order": 2},
          {"nodeCode": "dorm", "name": "宿舍清算", "isRequired": true, "order": 3}
        ]
      },
      {
        "name": "最终办理",
        "order": 3,
        "nodes": [
          {"nodeCode": "certificate", "name": "证书领取", "isRequired": true, "order": 1}
        ]
      }
    ]
  }'
```

### 2. 初始化学生流程

```bash
curl -X POST http://localhost:3000/api/process/initialize \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": 1,
    "batchId": 1
  }'
```

### 3. 查询学生进度

```bash
curl http://localhost:3000/api/process/progress/1 \
  -H "Authorization: Bearer <token>"
```

## 节点状态说明

| 状态值 | 状态名 | 说明 |
|-------|-------|------|
| 0 | 未开始 | 初始状态 |
| 1 | 进行中 | 学生已开始办理但未完成 |
| 2 | 已完成 | 节点办理完成 |
| 3 | 已跳过 | 可选节点被跳过 |

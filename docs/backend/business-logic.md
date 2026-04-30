# 离校管理系统核心业务逻辑文档

## 目录

1. [流程引擎核心逻辑](#流程引擎核心逻辑)
2. [财务清算逻辑](#财务清算逻辑)
3. [Boolean环节判定逻辑](#boolean环节判定逻辑)
4. [办结单生成逻辑](#办结单生成逻辑)
5. [权限控制逻辑](#权限控制逻辑)
6. [数据归档逻辑](#数据归档逻辑)

---

## 流程引擎核心逻辑

### 1. 流程引擎架构

```
流程配置 (Process Config)
    ├── 分组1 (Group) - 并行执行
    │   ├── 节点A (Node) - 可并行
    │   └── 节点B (Node) - 可并行
    ├── 分组2 (Group) - 串行（分组1完成后解锁）
    │   ├── 节点C (Node)
    │   └── 节点D (Node)
    └── 分组3 (Group) - 串行（分组2完成后解锁）
        └── 节点E (Node)
```

**核心概念:**
- **Group-based Parallel Pattern**: 组内并行，组间串行
- **节点状态**: 未开始 → 进行中 → 已完成/已跳过
- **分组状态**: 锁定 → 可办理 → 已完成

### 2. 流程初始化逻辑

```typescript
function initStudentProcess(studentId, batchId, studentType) {
  // 1. 查找适用流程配置
  const config = findProcessConfig(batchId, studentType);
  if (!config) throw new Error('未找到适用的流程配置');
  
  // 2. 检查是否已初始化
  const existingStatus = findStudentProcessStatus(studentId, batchId);
  if (existingStatus) throw new Error('流程已初始化');
  
  // 3. 创建流程状态记录
  const groups = config.groups.map((group, index) => {
    const isFirstGroup = index === 0;
    return {
      groupId: group.id,
      groupName: group.name,
      order: group.order,
      status: isFirstGroup ? PROCESSABLE : LOCKED,
      statusText: isFirstGroup ? '可办理' : '锁定',
      completedCount: 0,
      totalCount: group.nodes.length,
      canProcess: isFirstGroup,
      lockedReason: isFirstGroup ? null : '请先完成前面的分组',
      nodes: group.nodes.map(node => ({
        nodeId: node.id,
        nodeCode: node.nodeCode,
        name: node.name,
        isRequired: node.isRequired,
        status: NOT_STARTED,
        statusText: '未开始',
        canProcess: isFirstGroup,
        startedAt: null,
        completedAt: null
      }))
    };
  });
  
  // 4. 保存学生流程状态
  return saveStudentProcessStatus({
    studentId,
    batchId,
    configId: config.id,
    overallStatus: NOT_STARTED,
    currentGroupId: groups[0]?.groupId || null,
    groups
  });
}
```

### 3. 节点状态流转逻辑

```typescript
// 状态流转图
const stateTransitions = {
  [NOT_STARTED]: {
    allowedActions: ['start'],
    nextStates: {
      start: IN_PROGRESS
    }
  },
  [IN_PROGRESS]: {
    allowedActions: ['complete', 'skip', 'reset'],
    nextStates: {
      complete: COMPLETED,
      skip: SKIPPED,
      reset: NOT_STARTED
    }
  },
  [COMPLETED]: {
    allowedActions: ['reset'],
    nextStates: {
      reset: NOT_STARTED
    }
  },
  [SKIPPED]: {
    allowedActions: ['reset'],
    nextStates: {
      reset: NOT_STARTED
    }
  }
};

// 开始办理节点
function startNode(studentId, batchId, nodeId, operator) {
  const status = getStudentProcessStatus(studentId, batchId);
  const node = findNodeInStatus(status, nodeId);
  
  // 校验
  validateNodeCanStart(node);
  validateGroupCanProcess(status, node.groupId);
  
  // 更新状态
  node.status = IN_PROGRESS;
  node.statusText = '进行中';
  node.startedAt = now();
  node.canProcess = false;
  
  // 更新整体状态
  status.overallStatus = IN_PROGRESS;
  
  // 记录日志
  logOperation({
    studentId, batchId, nodeId,
    operationType: 'start',
    beforeStatus: NOT_STARTED,
    afterStatus: IN_PROGRESS,
    operator
  });
  
  return save(status);
}

// 完成节点
function completeNode(studentId, batchId, nodeId, remark, operator) {
  const status = getStudentProcessStatus(studentId, batchId);
  const node = findNodeInStatus(status, nodeId);
  const group = findGroupByNode(status, nodeId);
  
  // 校验
  if (node.status !== IN_PROGRESS) {
    throw new Error('节点未开始办理');
  }
  
  // 更新节点状态
  node.status = COMPLETED;
  node.statusText = '已完成';
  node.completedAt = now();
  node.canProcess = false;
  node.remark = remark;
  
  // 检查分组是否完成
  group.completedCount = group.nodes.filter(
    n => n.status === COMPLETED || n.status === SKIPPED
  ).length;
  
  const requiredNodes = group.nodes.filter(n => n.isRequired);
  const requiredCompleted = requiredNodes.filter(n => n.status === COMPLETED).length;
  const groupCompleted = requiredNodes.length === requiredCompleted;
  
  if (groupCompleted) {
    // 分组完成，解锁下一组
    group.status = COMPLETED;
    group.statusText = '已完成';
    group.canProcess = false;
    
    unlockNextGroup(status, group.groupId);
  }
  
  // 检查整体是否完成
  const allGroupsCompleted = status.groups.every(g => g.status === COMPLETED);
  if (allGroupsCompleted) {
    status.overallStatus = COMPLETED;
  }
  
  // 记录日志
  logOperation({/* ... */});
  
  return {
    completedNodeId: nodeId,
    nextUnlockNodes: getNextUnlockNodes(status),
    groupCompleted,
    overallProgress: calculateProgress(status)
  };
}

// 跳过节点（仅限非必需节点）
function skipNode(studentId, batchId, nodeId, reason, operator) {
  const status = getStudentProcessStatus(studentId, batchId);
  const node = findNodeInStatus(status, nodeId);
  
  // 校验
  if (node.isRequired) {
    throw new Error('必需节点不能跳过');
  }
  if (node.status !== NOT_STARTED) {
    throw new Error('节点已开始办理，无法跳过');
  }
  
  // 更新状态
  node.status = SKIPPED;
  node.statusText = '已跳过';
  node.completedAt = now();
  node.remark = reason;
  
  // 更新分组完成计数
  const group = findGroupByNode(status, nodeId);
  group.completedCount++;
  
  // 记录日志
  logOperation({/* ... */});
  
  return save(status);
}

// 重置节点
function resetNode(studentId, batchId, nodeId, reason, operator) {
  const status = getStudentProcessStatus(studentId, batchId);
  const node = findNodeInStatus(status, nodeId);
  const group = findGroupByNode(status, nodeId);
  
  // 更新状态
  const beforeStatus = node.status;
  node.status = NOT_STARTED;
  node.statusText = '未开始';
  node.startedAt = null;
  node.completedAt = null;
  node.canProcess = group.canProcess;
  node.remark = reason;
  
  // 如果分组已完成，重置为可办理
  if (group.status === COMPLETED) {
    group.status = PROCESSABLE;
    group.statusText = '可办理';
  }
  
  // 更新分组完成计数
  group.completedCount = group.nodes.filter(
    n => n.status === COMPLETED || n.status === SKIPPED
  ).length;
  
  // 更新整体状态
  status.overallStatus = IN_PROGRESS;
  
  // 记录日志
  logOperation({/* ... */});
  
  return save(status);
}
```

### 4. 分组解锁逻辑

```typescript
function unlockNextGroup(status, currentGroupId) {
  const currentIndex = status.groups.findIndex(g => g.groupId === currentGroupId);
  const nextGroup = status.groups[currentIndex + 1];
  
  if (!nextGroup) return; // 已是最后一个分组
  
  // 解锁下一组
  nextGroup.status = PROCESSABLE;
  nextGroup.statusText = '可办理';
  nextGroup.canProcess = true;
  nextGroup.lockedReason = null;
  
  // 解锁该组所有节点
  nextGroup.nodes.forEach(node => {
    node.canProcess = true;
  });
  
  // 更新当前分组ID
  status.currentGroupId = nextGroup.groupId;
}

function calculateProgress(status) {
  const totalNodes = status.groups.reduce(
    (sum, g) => sum + g.nodes.length, 0
  );
  const completedNodes = status.groups.reduce(
    (sum, g) => sum + g.nodes.filter(
      n => n.status === COMPLETED || n.status === SKIPPED
    ).length, 0
  );
  return totalNodes > 0 ? Math.round((completedNodes / totalNodes) * 100) : 0;
}
```

### 5. 流程执行时序图

```
学生          前端           后端           数据库
 |             |              |              |
 |--开始办理--> |              |              |
 |             |--startNode--> |              |
 |             |              |--查询状态-->   |
 |             |              |              |
 |             |              |<--返回状态-- |
 |             |              |              |
 |             |              |--校验权限     |
 |             |              |--校验状态     |
 |             |              |              |
 |             |              |--更新状态-->  |
 |             |              |              |
 |             |              |<--更新成功-- |
 |             |              |              |
 |             |              |--记录日志-->  |
 |             |              |              |
 |             |<--返回结果-- |              |
 |<--更新UI--  |              |              |
```

---

## 财务清算逻辑

### 1. 费用计算逻辑

```typescript
// 学生费用汇总
interface StudentFinanceSummary {
  totalItems: number;      // 总项目数
  clearedItems: number;    // 已缴清项目数
  pendingItems: number;    // 待缴清项目数
  totalAmount: number;     // 应缴总金额
  paidAmount: number;      // 已缴金额
  pendingAmount: number;   // 待缴金额
  isAllCleared: boolean;   // 是否全部缴清
}

function calculateStudentFinance(studentId, batchId) {
  const items = getStudentFinanceItems(studentId, batchId);
  
  const summary: StudentFinanceSummary = {
    totalItems: items.length,
    clearedItems: items.filter(i => i.status === CLEARED).length,
    pendingItems: items.filter(i => i.status !== CLEARED).length,
    totalAmount: items.reduce((sum, i) => sum + i.amount, 0),
    paidAmount: items.reduce((sum, i) => sum + i.paid, 0),
    pendingAmount: 0,
    isAllCleared: items.every(i => i.status === CLEARED)
  };
  
  summary.pendingAmount = summary.totalAmount - summary.paidAmount;
  
  return summary;
}
```

### 2. 缴费处理逻辑

```typescript
// 处理缴费
function processPayment(studentId, batchId, itemId, paymentInfo) {
  const item = getFinanceItem(studentId, batchId, itemId);
  
  // 校验
  if (item.status === CLEARED) {
    throw new Error('该项目已缴清');
  }
  
  // 计算可缴金额
  const payable = item.amount - item.paid - item.waived;
  if (paymentInfo.amount > payable) {
    throw new Error('缴费金额超过待缴金额');
  }
  
  // 更新缴费记录
  item.paid += paymentInfo.amount;
  
  // 检查是否缴清
  if (item.paid + item.waived >= item.amount) {
    item.status = CLEARED;
    item.statusText = '已缴清';
    item.payTime = now();
  } else {
    item.status = IN_PROGRESS;
    item.statusText = '进行中';
  }
  
  // 记录缴费日志
  logPayment({
    studentId, batchId, itemId,
    operationType: 'pay',
    amount: paymentInfo.amount,
    payMethod: paymentInfo.method,
    beforePaid: item.paid - paymentInfo.amount,
    afterPaid: item.paid,
    operator: paymentInfo.operator
  });
  
  // 更新学生流程状态（如果财务节点进行中）
  updateProcessNodeIfNeeded(studentId, batchId, 'finance');
  
  return item;
}

// 费用减免
function waiveFee(studentId, batchId, itemId, waiveInfo) {
  const item = getFinanceItem(studentId, batchId, itemId);
  
  // 校验
  const maxWaivable = item.amount - item.paid - item.waived;
  if (waiveInfo.amount > maxWaivable) {
    throw new Error('减免金额超过可减免金额');
  }
  
  // 更新减免
  item.waived += waiveInfo.amount;
  
  // 检查是否缴清
  if (item.paid + item.waived >= item.amount) {
    item.status = WAIVED;  // 特殊状态：已减免
    item.statusText = '已减免';
  }
  
  // 记录减免日志
  logPayment({
    operationType: 'waive',
    amount: waiveInfo.amount,
    reason: waiveInfo.reason
  });
  
  return item;
}
```

### 3. 自动对账逻辑

```typescript
// 自动对账（对接财务系统）
async function autoReconcile(batchId) {
  const students = getBatchStudents(batchId);
  
  for (const student of students) {
    const financeItems = getStudentFinanceItems(student.id, batchId);
    
    for (const item of financeItems) {
      if (item.status === CLEARED) continue;
      
      // 查询财务系统
      const externalRecord = await queryFinanceSystem({
        studentNo: student.studentNo,
        itemCode: item.itemCode
      });
      
      if (externalRecord && externalRecord.paid > item.paid) {
        // 自动更新缴费记录
        await syncPaymentFromExternal(student.id, batchId, item.id, externalRecord);
      }
    }
  }
}
```

---

## Boolean环节判定逻辑

### 1. 自动判定规则

```typescript
// 各类环节的自动判定配置
const autoCheckRules = {
  library: {
    // 图书馆环节
    dataSource: 'library_system',  // 数据源
    query: {
      endpoint: '/api/library/check',
      params: ['studentNo']
    },
    passCondition: {
      bookCount: 0,      // 在借图书数
      overdueCount: 0,   // 逾期数
      fineAmount: 0      // 欠费金额
    }
  },
  
  card: {
    // 校园卡环节
    dataSource: 'card_system',
    passCondition: {
      balance: '>= 0',   // 余额非负
      unreturned: 0      // 未归还设备
    }
  },
  
  lab: {
    // 实验室环节
    dataSource: 'lab_system',
    passCondition: {
      deviceCount: 0,    // 未归还设备
      damagedCount: 0    // 损坏设备
    }
  }
};

// 执行自动判定
async function executeAutoCheck(studentId, batchId, linkId) {
  const link = getLinkConfig(linkId);
  const student = getStudent(studentId);
  
  if (!link.autoCheck) {
    return { canAuto: false, reason: '未启用自动判定' };
  }
  
  const rule = autoCheckRules[link.linkType];
  if (!rule) {
    return { canAuto: false, reason: '未配置判定规则' };
  }
  
  try {
    // 查询外部系统
    const externalData = await queryExternalSystem(rule.dataSource, {
      studentNo: student.studentNo
    });
    
    // 判定结果
    const passed = evaluateCondition(rule.passCondition, externalData);
    
    // 更新状态
    await updateBooleanStatus(studentId, batchId, linkId, {
      autoResult: passed,
      autoData: externalData,
      status: passed ? PASSED : PENDING
    });
    
    return {
      canAuto: true,
      passed,
      data: externalData
    };
  } catch (error) {
    return {
      canAuto: false,
      reason: error.message
    };
  }
}

// 评估条件
function evaluateCondition(condition, data) {
  for (const [key, expected] of Object.entries(condition)) {
    const actual = data[key];
    
    if (typeof expected === 'number') {
      if (actual !== expected) return false;
    } else if (typeof expected === 'string' && expected.startsWith('>=')) {
      const threshold = parseFloat(expected.slice(2));
      if (actual < threshold) return false;
    }
  }
  return true;
}
```

### 2. 环节审核逻辑

```typescript
// 审核环节
function auditBooleanLink(studentId, batchId, linkId, auditInfo) {
  const status = getBooleanStatus(studentId, batchId, linkId);
  
  // 校验
  if (status.status !== PENDING && status.status !== NOT_STARTED) {
    throw new Error('当前状态不允许审核');
  }
  
  // 更新状态
  status.status = auditInfo.result ? PASSED : REJECTED;
  status.auditResult = auditInfo.result;
  status.auditRemark = auditInfo.remark;
  status.auditorId = auditInfo.operator.id;
  status.auditorName = auditInfo.operator.name;
  status.auditTime = now();
  
  // 如果通过且是自动判定，记录自动数据
  if (auditInfo.result && status.autoResult !== null) {
    status.finalResult = 'auto_passed';
  }
  
  return save(status);
}

// 批量审核
async function batchAuditLinks(batchId, linkId, studentIds, auditInfo) {
  const results = [];
  
  for (const studentId of studentIds) {
    try {
      const result = await auditBooleanLink(studentId, batchId, linkId, auditInfo);
      results.push({ studentId, success: true, data: result });
    } catch (error) {
      results.push({ studentId, success: false, error: error.message });
    }
  }
  
  return {
    total: studentIds.length,
    success: results.filter(r => r.success).length,
    failed: results.filter(r => !r.success).length,
    details: results
  };
}
```

---

## 办结单生成逻辑

### 1. 模板渲染逻辑

```typescript
// 办结单变量定义
const completionVariables = [
  { key: 'studentName', label: '学生姓名', type: 'string' },
  { key: 'studentNo', label: '学号', type: 'string' },
  { key: 'department', label: '院系', type: 'string' },
  { key: 'major', label: '专业', type: 'string' },
  { key: 'className', label: '班级', type: 'string' },
  { key: 'idCard', label: '身份证号', type: 'string' },
  { key: 'completionDate', label: '办结日期', type: 'date' },
  { key: 'completionNo', label: '办结单号', type: 'string' },
  { key: 'qrCode', label: '二维码', type: 'qrcode' },
  { key: 'completedNodes', label: '已完成环节', type: 'array' },
  { key: 'signature', label: '电子签名', type: 'image' }
];

// 生成办结单
async function generateCompletion(studentId, batchId, templateId) {
  // 1. 检查是否可以生成
  const canGenerate = await checkCanGenerateCompletion(studentId, batchId);
  if (!canGenerate.passed) {
    throw new Error(canGenerate.reason);
  }
  
  // 2. 获取模板
  const template = getCompletionTemplate(templateId);
  
  // 3. 获取学生数据
  const student = getStudent(studentId);
  const batch = getBatch(batchId);
  const processStatus = getStudentProcessStatus(studentId, batchId);
  
  // 4. 构建变量数据
  const variables = {
    studentName: student.name,
    studentNo: student.studentNo,
    department: student.department,
    major: student.major,
    className: student.className,
    idCard: maskIdCard(student.idCard),
    completionDate: formatDate(now()),
    completionNo: generateCompletionNo(batchId, studentId),
    completedNodes: processStatus.groups.flatMap(g => 
      g.nodes.filter(n => n.status === COMPLETED)
    ),
    signature: null  // 待学生确认后添加
  };
  
  // 5. 渲染模板
  const content = renderTemplate(template.content, variables);
  
  // 6. 生成二维码
  const qrCodeData = await generateQRCode({
    completionNo: variables.completionNo,
    studentId,
    batchId,
    timestamp: now().getTime()
  });
  
  // 7. 保存办结单
  const completion = await saveCompletion({
    completionNo: variables.completionNo,
    batchId,
    studentId,
    templateId,
    content: injectQRCode(content, qrCodeData),
    qrCode: qrCodeData,
    status: PENDING_CONFIRM,
    createTime: now()
  });
  
  return completion;
}

// 检查是否可以生成
async function checkCanGenerateCompletion(studentId, batchId) {
  const processStatus = getStudentProcessStatus(studentId, batchId);
  
  // 检查所有必需节点是否完成
  const allRequiredCompleted = processStatus.groups.every(group => 
    group.nodes.every(node => 
      !node.isRequired || node.status === COMPLETED
    )
  );
  
  if (!allRequiredCompleted) {
    return {
      passed: false,
      reason: '尚有未完成环节'
    };
  }
  
  return { passed: true };
}

// 生成办结单号
function generateCompletionNo(batchId, studentId) {
  const prefix = 'LS';
  const date = formatDate(now(), 'yyyyMMdd');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}${date}${random}`;
}
```

### 2. 电子签名逻辑

```typescript
// 添加电子签名
function addElectronicSignature(completionId, signatureData) {
  const completion = getCompletion(completionId);
  
  // 校验状态
  if (completion.status !== PENDING_CONFIRM) {
    throw new Error('办结单状态不正确');
  }
  
  // 验证签名数据
  validateSignature(signatureData);
  
  // 更新办结单
  completion.signature = signatureData;
  completion.status = CONFIRMED;
  completion.confirmTime = now();
  
  return save(completion);
}

// 验证签名
function validateSignature(signatureData) {
  // 1. 格式校验
  if (!signatureData.startsWith('data:image')) {
    throw new Error('签名格式不正确');
  }
  
  // 2. 大小校验
  const size = calculateBase64Size(signatureData);
  if (size > 2 * 1024 * 1024) {  // 2MB
    throw new Error('签名图片过大');
  }
  
  return true;
}
```

---

## 权限控制逻辑

### 1. RBAC权限模型

```typescript
// 权限控制流程
function checkPermission(userId, permission, resource) {
  // 1. 获取用户角色
  const userRoles = getUserRoles(userId);
  
  // 2. 获取角色权限
  const permissions = new Set();
  for (const role of userRoles) {
    if (role.status === DISABLED) continue;
    const rolePermissions = getRolePermissions(role.id);
    rolePermissions.forEach(p => permissions.add(p));
  }
  
  // 3. 检查权限
  if (permissions.has('*') || permissions.has(permission)) {
    return { allowed: true };
  }
  
  // 4. 检查数据范围
  const dataScope = getUserDataScope(userId);
  const canAccess = checkDataScope(dataScope, userId, resource);
  
  return {
    allowed: canAccess,
    reason: canAccess ? null : '无数据权限'
  };
}

// 数据范围校验
function checkDataScope(dataScope, userId, resource) {
  switch (dataScope) {
    case ALL_DATA:
      return true;
    case SELF_DEPT:
      return resource.departmentId === getUserDept(userId);
    case SELF_DEPT_AND_BELOW:
      return isSubDepartment(resource.departmentId, getUserDept(userId));
    case SELF_ONLY:
      return resource.userId === userId;
    case CUSTOM:
      const allowedDepts = getCustomDepts(userId);
      return allowedDepts.includes(resource.departmentId);
    default:
      return false;
  }
}
```

---

## 数据归档逻辑

### 1. 归档流程

```typescript
// 归档批次
async function archiveBatch(batchId, operator) {
  const batch = getBatch(batchId);
  
  // 1. 校验状态
  if (batch.status !== ENDED) {
    throw new Error('批次未结束，无法归档');
  }
  
  // 2. 数据归档
  await archiveBatchData(batchId);
  
  // 3. 更新批次状态
  batch.status = ARCHIVED;
  batch.archiveTime = now();
  batch.archiverId = operator.id;
  
  // 4. 记录归档日志
  logArchive({
    batchId,
    operator,
    archiveTime: now()
  });
  
  return save(batch);
}

// 归档数据
async function archiveBatchData(batchId) {
  const tables = [
    'batch_students',
    'student_process_status',
    'student_finances',
    'student_boolean_status',
    'checkout_records',
    'completions',
    'process_operation_logs',
    'finance_payment_logs'
  ];
  
  for (const table of tables) {
    await archiveTableData(table, batchId);
  }
}

// 归档单表数据
async function archiveTableData(tableName, batchId) {
  // 1. 查询数据
  const data = await query(`SELECT * FROM ${tableName} WHERE batch_id = ?`, [batchId]);
  
  // 2. 写入归档表
  const archiveTable = `archived_${tableName}`;
  await batchInsert(archiveTable, data);
  
  // 3. 可选：删除原表数据（软删除）
  await query(`UPDATE ${tableName} SET deleted = 1 WHERE batch_id = ?`, [batchId]);
}
```

---

## 性能优化建议

### 1. 数据库优化

```sql
-- 热点查询优化
-- 学生流程状态查询
CREATE INDEX idx_sps_student_batch_status 
ON student_process_status(student_id, batch_id, status);

-- 环节状态查询
CREATE INDEX idx_sbs_student_batch_status 
ON student_boolean_status(student_id, batch_id, status);

-- 统计查询优化
CREATE INDEX idx_bs_batch_status 
ON batch_students(batch_id, status);
```

### 2. 缓存策略

```typescript
// Redis缓存策略
const cacheStrategy = {
  // 流程配置缓存（读多写少）
  processConfig: { ttl: 3600, key: 'process:config:{id}' },
  
  // 学生流程状态缓存
  studentProcess: { ttl: 300, key: 'process:status:{studentId}:{batchId}' },
  
  // 统计数据缓存
  statistics: { ttl: 180, key: 'stats:{batchId}:{type}' },
  
  // 用户权限缓存
  userPermissions: { ttl: 1800, key: 'auth:permissions:{userId}' }
};
```

### 3. 批量处理

```typescript
// 批量初始化学生流程
async function batchInitStudentProcess(batchId, studentIds) {
  const batchSize = 100;
  const chunks = chunkArray(studentIds, batchSize);
  
  for (const chunk of chunks) {
    await Promise.all(
      chunk.map(id => initStudentProcess(id, batchId))
    );
  }
}
```

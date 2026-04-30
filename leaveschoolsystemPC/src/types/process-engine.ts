/**
 * 流程引擎类型定义
 */

// 节点状态枚举
export enum NodeStatus {
  NOT_STARTED = 0,   // 未开始
  IN_PROGRESS = 1,   // 进行中
  COMPLETED = 2,     // 已完成
  SKIPPED = 3        // 已跳过
}

// 组状态枚举
export enum GroupStatus {
  LOCKED = 0,        // 锁定
  PROCESSABLE = 1,   // 可办理
  COMPLETED = 2      // 已完成
}

// 整体状态枚举
export enum OverallStatus {
  NOT_STARTED = 0,   // 未开始
  IN_PROGRESS = 1,   // 进行中
  COMPLETED = 2      // 已完成
}

// 学生类型
export type StudentType = 'undergraduate' | 'postgraduate' | 'doctor';

export const StudentTypeMap: Record<StudentType, string> = {
  undergraduate: '本科生',
  postgraduate: '研究生',
  doctor: '博士生'
};

// 节点状态文本
export const NodeStatusMap: Record<NodeStatus, string> = {
  [NodeStatus.NOT_STARTED]: '未开始',
  [NodeStatus.IN_PROGRESS]: '进行中',
  [NodeStatus.COMPLETED]: '已完成',
  [NodeStatus.SKIPPED]: '已跳过'
};

// 组状态文本
export const GroupStatusMap: Record<GroupStatus, string> = {
  [GroupStatus.LOCKED]: '锁定',
  [GroupStatus.PROCESSABLE]: '可办理',
  [GroupStatus.COMPLETED]: '已完成'
};

// 流程配置
export interface ProcessConfig {
  id: number;
  batchId: number;
  studentType: StudentType;
  name: string;
  description?: string;
  status: number;
  createUser?: number;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
  // 统计字段
  groupCount?: number;
  nodeCount?: number;
}

// 流程分组
export interface ProcessGroup {
  id: number;
  configId: number;
  name: string;
  order: number;
  description?: string;
  nodes?: ProcessNode[];
  createTime?: string;
  updateTime?: string;
}

export interface ModuleConfig {
  // 模块配置通用字段
  [key: string]: unknown
}

// 流程节点
export interface ProcessNode {
  id: number;
  groupId: number;
  nodeCode: string;
  name: string;
  description?: string;
  icon?: string;
  isRequired: boolean;
  order: number;
  moduleType?: string;
  moduleConfig?: ModuleConfig;
  createTime?: string;
  updateTime?: string;
}

// 学生流程状态
export interface StudentProcessStatus {
  id: number;
  studentId: number;
  batchId: number;
  configId: number;
  nodeId: number;
  status: NodeStatus;
  remark?: string;
  startedAt?: string;
  completedAt?: string;
  createTime?: string;
  updateTime?: string;
}

// 节点状态视图
export interface NodeStatusView {
  nodeId: number;
  nodeCode: string;
  name: string;
  isRequired: boolean;
  status: NodeStatus;
  statusText: string;
  canProcess: boolean;
  startedAt?: string;
  completedAt?: string;
}

// 组状态视图
export interface GroupStatusView {
  groupId: number;
  groupName: string;
  order: number;
  status: GroupStatus;
  statusText: string;
  completedCount: number;
  totalCount: number;
  canProcess: boolean;
  lockedReason?: string;
  nodes: NodeStatusView[];
}

// 学生流程状态响应
export interface StudentProcessStatusResponse {
  studentId: number;
  batchId: number;
  configId: number;
  overallStatus: OverallStatus;
  currentGroupId: number | null;
  groups: GroupStatusView[];
}

// 完成节点结果
export interface CompleteNodeResult {
  completedNodeId: number;
  nextUnlockNodes: number[];
  groupCompleted: boolean;
  overallProgress: number;
}

// 创建流程配置请求
export interface CreateProcessConfigRequest {
  batchId: number;
  studentType: StudentType;
  name: string;
  description?: string;
  groups: CreateGroupRequest[];
}

// 创建分组请求
export interface CreateGroupRequest {
  name: string;
  order: number;
  description?: string;
  nodes: CreateNodeRequest[];
}

// 创建节点请求
export interface CreateNodeRequest {
  nodeCode: string;
  name: string;
  description?: string;
  icon?: string;
  isRequired: boolean;
  order: number;
  moduleType?: string;
  moduleConfig?: ModuleConfig;
}

// 更新流程配置请求
export interface UpdateProcessConfigRequest {
  name?: string;
  description?: string;
  status?: number;
  groups?: UpdateGroupRequest[];
}

// 更新分组请求
export interface UpdateGroupRequest {
  id?: number;
  name: string;
  order: number;
  description?: string;
  nodes: UpdateNodeRequest[];
}

// 更新节点请求
export interface UpdateNodeRequest {
  id?: number;
  nodeCode: string;
  name: string;
  description?: string;
  icon?: string;
  isRequired: boolean;
  order: number;
  moduleType?: string;
  moduleConfig?: ModuleConfig;
}

// 流程配置列表响应
export interface ProcessConfigListResponse {
  list: ProcessConfig[];
  total: number;
  page: number;
  size: number;
}

// 12个标准模块节点
export const StandardNodes = [
  { code: 'info_confirm', name: '信息确认', moduleType: 'info', required: true },
  { code: 'doc_verify', name: '资料核对', moduleType: 'boolean', required: false },
  { code: 'finance', name: '财务清算', moduleType: 'finance', required: true },
  { code: 'library', name: '图书馆', moduleType: 'boolean', required: true },
  { code: 'dorm_checkout', name: '退寝办理', moduleType: 'checkout', required: true },
  { code: 'dorm', name: '宿舍清算', moduleType: 'boolean', required: true },
  { code: 'party', name: '党团关系', moduleType: 'boolean', required: false },
  { code: 'household', name: '户口迁移', moduleType: 'boolean', required: false },
  { code: 'card', name: '校园卡', moduleType: 'boolean', required: false },
  { code: 'student_id', name: '学生证', moduleType: 'boolean', required: false },
  { code: 'sports', name: '体育器材', moduleType: 'boolean', required: false },
  { code: 'lab', name: '实验设备', moduleType: 'boolean', required: false },
  { code: 'hospital', name: '校医院', moduleType: 'boolean', required: false },
  { code: 'archive', name: '档案转递', moduleType: 'boolean', required: true },
  { code: 'award_penalty', name: '奖惩证明', moduleType: 'boolean', required: false },
  { code: 'internship', name: '实习就业', moduleType: 'boolean', required: false },
  { code: 'certificate', name: '证书领取', moduleType: 'certificate', required: true },
  { code: 'final_exit', name: '离校办结', moduleType: 'completion', required: true }
] as const;

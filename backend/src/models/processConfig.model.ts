export interface ProcessConfig {
  id: number;
  batchId: number;
  studentType: string;
  name: string;
  description?: string;
  status: number;
  configStatus: ConfigStatus;
  createdAt: Date;
  updatedAt: Date;
  deleted: number;
}

// 配置状态枚举
export enum ConfigStatus {
  DRAFT = 0,
  PUBLISHED = 1,
  ARCHIVED = 2
}

// 节点办理方式枚举
export enum HandleType {
  AUTO = 1,
  STUDENT = 2,
  TEACHER = 3
}

export interface ProcessGroup {
  id: number;
  configId: number;
  name: string;
  order: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  deleted: number;
}

export interface ProcessNode {
  id: number;
  groupId: number;
  nodeCode: string;
  name: string;
  description?: string;
  isRequired: boolean;
  icon?: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
  deleted: number;
}

export interface ProcessConfigWithGroups extends ProcessConfig {
  groups: ProcessGroupWithNodes[];
}

export interface ProcessGroupWithNodes extends ProcessGroup {
  nodes: ProcessNode[];
}

// 节点状态枚举
export enum NodeStatus {
  NOT_STARTED = 0,
  IN_PROGRESS = 1,
  COMPLETED = 2,
  SKIPPED = 3
}

// 学生类型枚举
export enum StudentType {
  UNDERGRADUATE = 'undergraduate',
  POSTGRADUATE = 'postgraduate'
}

// 分组状态枚举
export enum GroupStatus {
  LOCKED = 0,        // 锁定（前置分组未完成）
  AVAILABLE = 1,     // 可办理
  COMPLETED = 2      // 已完成
}

// 总体状态枚举
export enum OverallStatus {
  NOT_STARTED = 0,   // 未开始
  IN_PROGRESS = 1,   // 进行中
  COMPLETED = 2      // 已完成
}

// 创建流程配置请求
export interface CreateProcessConfigRequest {
  batchId: number;
  studentType: string;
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
  isRequired: boolean;
  icon?: string;
  order: number;
}

// 更新流程配置请求
export interface UpdateProcessConfigRequest {
  name?: string;
  description?: string;
  status?: number;
}

// 节点状态文本映射
export const NodeStatusText: Record<NodeStatus, string> = {
  [NodeStatus.NOT_STARTED]: '未开始',
  [NodeStatus.IN_PROGRESS]: '进行中',
  [NodeStatus.COMPLETED]: '已完成',
  [NodeStatus.SKIPPED]: '已跳过'
};

// 分组状态文本映射
export const GroupStatusText: Record<GroupStatus, string> = {
  [GroupStatus.LOCKED]: '锁定',
  [GroupStatus.AVAILABLE]: '可办理',
  [GroupStatus.COMPLETED]: '已完成'
};

// 总体状态文本映射
export const OverallStatusText: Record<OverallStatus, string> = {
  [OverallStatus.NOT_STARTED]: '未开始',
  [OverallStatus.IN_PROGRESS]: '进行中',
  [OverallStatus.COMPLETED]: '已完成'
};

// 节点代码图标映射（用于前端展示）
export const NodeCodeIcon: Record<string, string> = {
  'info_confirm': 'UserOutlined',
  'finance': 'CreditCardOutlined',
  'library': 'BookOutlined',
  'dorm': 'HomeOutlined',
  'dorm_checkout': 'LogoutOutlined',
  'certificate': 'FileTextOutlined',
  'final_exit': 'CheckCircleOutlined',
  'doc_verify': 'FileSearchOutlined',
  'photo_collect': 'CameraOutlined'
};

// 节点代码颜色映射
export const NodeCodeColor: Record<string, string> = {
  'info_confirm': '#1890ff',
  'finance': '#52c41a',
  'library': '#722ed1',
  'dorm': '#fa8c16',
  'dorm_checkout': '#eb2f96',
  'certificate': '#13c2c2',
  'final_exit': '#52c41a',
  'doc_verify': '#1890ff',
  'photo_collect': '#faad14'
};

// 节点办理方式配置
export interface ProcessNodeSetting {
  id: number;
  nodeCode: string;
  batchId?: number;
  handleType: HandleType;
  configJson?: any;
  description?: string;
  createUser?: number;
  createTime: string;
  updateTime: string;
  deleted: number;
}

// 配置状态文本映射
export const ConfigStatusText: Record<ConfigStatus, string> = {
  [ConfigStatus.DRAFT]: '草稿',
  [ConfigStatus.PUBLISHED]: '已发布',
  [ConfigStatus.ARCHIVED]: '已归档'
};

// 办理方式文本映射
export const HandleTypeText: Record<HandleType, string> = {
  [HandleType.AUTO]: '自动',
  [HandleType.STUDENT]: '学生自办',
  [HandleType.TEACHER]: '教师办理'
};

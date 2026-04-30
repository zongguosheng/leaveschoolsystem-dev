import { NodeStatus } from './processConfig.model';

export interface StudentProcessStatus {
  id: number;
  studentId: number;
  configId: number;
  nodeId: number;
  status: NodeStatus;
  remark?: string;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface StudentProcessProgress {
  studentId: number;
  configId: number;
  overallStatus: number; // 0未开始 1进行中 2已完成
  currentGroupId?: number;
  groups: GroupProgress[];
}

export interface GroupProgress {
  groupId: number;
  groupName: string;
  order: number;
  status: number; // 0锁定 1可办理 2已完成
  nodes: NodeProgress[];
}

export interface NodeProgress {
  nodeId: number;
  nodeCode: string;
  name: string;
  isRequired: boolean;
  status: NodeStatus;
  canProcess: boolean;
  startedAt?: Date;
  completedAt?: Date;
}

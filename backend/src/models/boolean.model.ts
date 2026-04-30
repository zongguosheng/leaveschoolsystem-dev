// backend/src/models/boolean.model.ts

export interface BooleanLinkConfig {
  id: number;
  batchId: number;
  code: string;
  name: string;
  description?: string;
  linkType: BooleanLinkType;
  dataSource?: string;
  isRequired: boolean;
  sortOrder: number;
  status: number;
  createUser?: number;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export enum BooleanLinkType {
  SYSTEM = 1,    // 系统判断
  MANUAL = 2     // 人工审核
}

export const BooleanLinkTypeText: Record<BooleanLinkType, string> = {
  [BooleanLinkType.SYSTEM]: '系统判断',
  [BooleanLinkType.MANUAL]: '人工审核'
};

export interface StudentBooleanStatus {
  id: number;
  batchId: number;
  studentId: number;
  linkId: number;
  linkName?: string;      // 关联字段
  linkCode?: string;      // 关联字段
  linkType?: number;      // 关联字段
  status: BooleanStatus;
  autoResult?: boolean;   // 系统判断结果
  auditResult?: boolean;  // 人工审核结果
  auditTime?: string;
  auditor?: string;
  auditRemark?: string;
  createTime?: string;
  updateTime?: string;
}

export enum BooleanStatus {
  UNCHECKED = 0,   // 未检查
  PASSED = 1,      // 通过
  REJECTED = 2,    // 不通过
  PENDING = 3      // 待审核
}

export const BooleanStatusText: Record<BooleanStatus, string> = {
  [BooleanStatus.UNCHECKED]: '未检查',
  [BooleanStatus.PASSED]: '通过',
  [BooleanStatus.REJECTED]: '不通过',
  [BooleanStatus.PENDING]: '待审核'
};

export interface BooleanAuditLog {
  id: number;
  batchId: number;
  studentId: number;
  linkId: number;
  linkName?: string;
  action: AuditAction;
  beforeStatus?: BooleanStatus;
  afterStatus?: BooleanStatus;
  operator?: string;
  remark?: string;
  createTime?: string;
}

export enum AuditAction {
  PASS = 1,      // 通过
  REJECT = 2,    // 驳回
  RESET = 3      // 重置
}

export const AuditActionText: Record<AuditAction, string> = {
  [AuditAction.PASS]: '通过',
  [AuditAction.REJECT]: '驳回',
  [AuditAction.RESET]: '重置'
};

export interface StudentBooleanSummary {
  studentId: number;
  studentName?: string;
  studentNo?: string;
  department?: string;
  major?: string;
  totalLinks: number;
  passedCount: number;
  rejectedCount: number;
  pendingCount: number;
  uncheckedCount: number;
  completionRate: number;
  overallStatus: BooleanStatus;
}

export interface BooleanStatistics {
  totalStudents: number;
  allPassedStudents: number;    // 全部通过学生数
  hasRejectedStudents: number;  // 有不通过学生数
  pendingStudents: number;      // 有待审核学生数
  linkStats: {
    linkId: number;
    linkName: string;
    passedCount: number;
    rejectedCount: number;
    pendingCount: number;
    uncheckedCount: number;
  }[];
}

export interface BatchAuditParams {
  batchId: number;
  linkId: number;
  studentIds: number[];
  action: AuditAction;
  remark?: string;
}

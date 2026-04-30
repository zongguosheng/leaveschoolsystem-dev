// backend/src/models/completion.model.ts

export interface CompletionTemplate {
  id: number;
  batchId: number;
  name: string;
  content?: string;
  header?: string;
  footer?: string;
  sealUrl?: string;
  isDefault: boolean;
  status: number;
  createUser?: number;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export interface StudentCompletion {
  id: number;
  batchId: number;
  studentId: number;
  completionNo: string;
  templateId?: number;
  status: CompletionStatus;
  completionData?: CompletionData;
  pdfUrl?: string;
  completedAt?: string;
  confirmedAt?: string;
  printedAt?: string;
  remark?: string;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export enum CompletionStatus {
  NOT_GENERATED = 0,  // 未生成
  GENERATED = 1,      // 已生成
  CONFIRMED = 2,      // 已确认
  PRINTED = 3         // 已打印
}

export const CompletionStatusText: Record<CompletionStatus, string> = {
  [CompletionStatus.NOT_GENERATED]: '未生成',
  [CompletionStatus.GENERATED]: '已生成',
  [CompletionStatus.CONFIRMED]: '已确认',
  [CompletionStatus.PRINTED]: '已打印'
};

export interface CompletionData {
  studentName: string;
  studentNo: string;
  department: string;
  major: string;
  infoConfirmStatus: string;
  financeStatus: string;
  libraryStatus: string;
  dormitoryStatus: string;
  certificateStatus: string;
  completionTime: string;
}

export interface CompletionLog {
  id: number;
  batchId: number;
  studentId: number;
  completionId: number;
  action: 'generate' | 'confirm' | 'print' | 'download';
  operator?: string;
  ipAddress?: string;
  remark?: string;
  createTime?: string;
}

export interface CompletionStatistics {
  totalStudents: number;
  notGenerated: number;
  generated: number;
  confirmed: number;
  printed: number;
  completionRate: number;
}

export interface GenerateCompletionParams {
  batchId: number;
  studentId: number;
  templateId?: number;
  completionData: CompletionData;
}

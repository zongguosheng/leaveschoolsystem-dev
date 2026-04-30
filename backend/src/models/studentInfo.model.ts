// backend/src/models/studentInfo.model.ts

export interface StudentInfo {
  id: number;
  batchId: number;
  studentId: number;
  studentNo: string;
  studentName: string;
  studentType: string;
  gender?: string;
  phone?: string;
  email?: string;
  idCard?: string;
  department: string;
  major: string;
  className: string;
  status: number;
  progress: number;
  infoConfirmStatus: InfoConfirmStatus;
  infoConfirmTime?: string;
  infoConfirmRemark?: string;
  createTime?: string;
  updateTime?: string;
}

export enum InfoConfirmStatus {
  NOT_CONFIRMED = 0,  // 未确认
  CONFIRMED = 1,      // 已确认
  HAS_ISSUE = 2       // 有异议
}

export const InfoConfirmStatusText: Record<InfoConfirmStatus, string> = {
  [InfoConfirmStatus.NOT_CONFIRMED]: '未确认',
  [InfoConfirmStatus.CONFIRMED]: '已确认',
  [InfoConfirmStatus.HAS_ISSUE]: '有异议'
};

export interface StudentInfoConfirmLog {
  id: number;
  batchId: number;
  studentId: number;
  action: 'confirm' | 'feedback';
  beforeData?: any;
  afterData?: any;
  remark?: string;
  createUser?: number;
  createTime?: string;
}

export interface StudentInfoUpdateData {
  studentName?: string;
  phone?: string;
  email?: string;
  idCard?: string;
  department?: string;
  major?: string;
  className?: string;
}

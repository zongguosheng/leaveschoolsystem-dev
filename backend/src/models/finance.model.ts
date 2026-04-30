// backend/src/models/finance.model.ts

export interface FinanceItem {
  id: number;
  batchId: number;
  code: string;
  name: string;
  description?: string;
  isRequired: boolean;
  status: number;
  sortOrder: number;
  createUser?: number;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export interface StudentFinance {
  id: number;
  batchId: number;
  studentId: number;
  itemId: number;
  itemName?: string; // 关联字段
  itemCode?: string; // 关联字段
  amount: number;
  paidAmount: number;
  status: FinanceStatus;
  payTime?: string;
  payMethod?: string;
  payOrderNo?: string;
  remark?: string;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export enum FinanceStatus {
  UNPAID = 0,      // 未缴
  PARTIAL = 1,     // 部分缴
  PAID = 2,        // 已缴清
  WAIVED = 3       // 已免除
}

export const FinanceStatusText: Record<FinanceStatus, string> = {
  [FinanceStatus.UNPAID]: '未缴',
  [FinanceStatus.PARTIAL]: '部分缴',
  [FinanceStatus.PAID]: '已缴清',
  [FinanceStatus.WAIVED]: '已免除'
};

export interface FinancePaymentLog {
  id: number;
  batchId: number;
  studentId: number;
  itemId: number;
  itemName?: string;
  amount: number;
  payMethod?: string;
  payOrderNo?: string;
  operator?: string;
  remark?: string;
  createTime?: string;
}

export interface StudentFinanceSummary {
  studentId: number;
  studentName?: string;
  studentNo?: string;
  totalAmount: number;
  totalPaid: number;
  totalUnpaid: number;
  itemCount: number;
  unpaidCount: number;
  status: FinanceStatus;
}

export interface FinanceStatistics {
  totalStudents: number;
  clearedStudents: number;  // 已清账学生数
  unclearedStudents: number; // 未清账学生数
  totalAmount: number;
  totalPaid: number;
  totalUnpaid: number;
  itemStats: {
    itemId: number;
    itemName: string;
    totalAmount: number;
    paidAmount: number;
    unpaidAmount: number;
  }[];
}

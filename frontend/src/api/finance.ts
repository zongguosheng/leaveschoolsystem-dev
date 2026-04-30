import request from '@/utils/request'

export interface FinanceItem {
  id: number
  batchId: number
  code: string
  name: string
  description?: string
  isRequired: boolean
  status: number
  sortOrder: number
  createTime?: string
  updateTime?: string
}

export interface StudentFinance {
  id: number
  batchId: number
  studentId: number
  itemId: number
  itemName?: string
  itemCode?: string
  amount: number
  paidAmount: number
  status: number
  statusText?: string
  payTime?: string
  payMethod?: string
  payOrderNo?: string
  remark?: string
  createTime?: string
  updateTime?: string
}

export interface StudentFinanceSummary {
  studentId: number
  studentName?: string
  studentNo?: string
  totalAmount: number
  totalPaid: number
  totalUnpaid: number
  itemCount: number
  unpaidCount: number
  status: number
  statusText?: string
}

export interface FinancePaymentLog {
  id: number
  batchId: number
  studentId: number
  itemId: number
  itemName?: string
  amount: number
  payMethod?: string
  payOrderNo?: string
  operator?: string
  remark?: string
  createTime?: string
}

export interface FinanceStatistics {
  totalStudents: number
  clearedStudents: number
  unclearedStudents: number
  totalAmount: number
  totalPaid: number
  totalUnpaid: number
  itemStats: {
    itemId: number
    itemName: string
    totalAmount: number
    paidAmount: number
    unpaidAmount: number
  }[]
}

// ========== 缴费项目管理 ==========

export const createFinanceItem = (data: {
  batchId: number
  code: string
  name: string
  description?: string
  isRequired?: boolean
  sortOrder?: number
}) => {
  return request.post<{ id: number }>('/finance/items', data)
}

export const getFinanceItems = (batchId: number, includeDisabled?: boolean) => {
  return request.get<FinanceItem[]>(`/finance/items/batch/${batchId}`, {
    params: { includeDisabled }
  })
}

export const updateFinanceItem = (itemId: number, data: Partial<FinanceItem>) => {
  return request.put(`/finance/items/${itemId}`, data)
}

export const deleteFinanceItem = (itemId: number) => {
  return request.delete(`/finance/items/${itemId}`)
}

// ========== 学生财务记录 ==========

export const getStudentFinances = (batchId: number, studentId: number) => {
  return request.get<StudentFinance[]>(`/finance/batch/${batchId}/student/${studentId}`)
}

export const getStudentFinanceSummary = (batchId: number, studentId: number) => {
  return request.get<StudentFinanceSummary>(`/finance/batch/${batchId}/student/${studentId}/summary`)
}

export const initStudentFinances = (data: {
  batchId: number
  itemId: number
  defaultAmount: number
}) => {
  return request.post('/finance/init', data)
}

export const payStudentFinance = (
  batchId: number,
  studentId: number,
  itemId: number,
  data: {
    amount: number
    payMethod?: string
    payOrderNo?: string
    remark?: string
  }
) => {
  return request.post(`/finance/batch/${batchId}/student/${studentId}/item/${itemId}/pay`, data)
}

export const waiveStudentFinance = (
  batchId: number,
  studentId: number,
  itemId: number,
  remark?: string
) => {
  return request.post(`/finance/batch/${batchId}/student/${studentId}/item/${itemId}/waive`, { remark })
}

// ========== 统计查询 ==========

export const getBatchFinanceStatistics = (batchId: number) => {
  return request.get<FinanceStatistics>(`/finance/batch/${batchId}/statistics`)
}

export const getPaymentLogs = (
  batchId: number,
  params?: {
    studentId?: number
    limit?: number
  }
) => {
  return request.get<FinancePaymentLog[]>(`/finance/batch/${batchId}/logs`, { params })
}

export const getFinanceStatusOptions = () => {
  return request.get<{ value: number; label: string }[]>('/finance/status-options')
}

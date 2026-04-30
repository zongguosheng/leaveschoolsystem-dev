import request from '@/utils/request'

export interface BooleanLinkConfig {
  id: number
  batchId: number
  code: string
  name: string
  description?: string
  linkType: number
  linkTypeText?: string
  dataSource?: string
  isRequired: boolean
  sortOrder: number
  status: number
  createTime?: string
  updateTime?: string
}

export interface StudentBooleanStatus {
  id: number
  batchId: number
  studentId: number
  linkId: number
  linkName?: string
  linkCode?: string
  linkType?: number
  status: number
  statusText?: string
  autoResult?: boolean
  auditResult?: boolean
  auditTime?: string
  auditor?: string
  auditRemark?: string
  createTime?: string
  updateTime?: string
}

export interface BooleanAuditLog {
  id: number
  batchId: number
  studentId: number
  linkId: number
  linkName?: string
  action: number
  actionText?: string
  beforeStatus?: number
  beforeStatusText?: string
  afterStatus?: number
  afterStatusText?: string
  operator?: string
  remark?: string
  createTime?: string
}

export interface StudentBooleanSummary {
  studentId: number
  studentName?: string
  studentNo?: string
  department?: string
  major?: string
  totalLinks: number
  passedCount: number
  rejectedCount: number
  pendingCount: number
  uncheckedCount: number
  completionRate: number
  overallStatus: number
  overallStatusText?: string
}

export interface BooleanStatistics {
  totalStudents: number
  allPassedStudents: number
  hasRejectedStudents: number
  pendingStudents: number
  linkStats: {
    linkId: number
    linkName: string
    passedCount: number
    rejectedCount: number
    pendingCount: number
    uncheckedCount: number
  }[]
}

// ========== 环节配置管理 ==========

export const createBooleanLinkConfig = (data: {
  batchId: number
  code: string
  name: string
  description?: string
  linkType?: number
  dataSource?: string
  isRequired?: boolean
  sortOrder?: number
}) => {
  return request.post<{ id: number }>('/boolean/configs', data)
}

export const getBooleanLinkConfigs = (batchId: number, includeDisabled?: boolean) => {
  return request.get<BooleanLinkConfig[]>(`/boolean/configs/batch/${batchId}`, {
    params: { includeDisabled }
  })
}

export const updateBooleanLinkConfig = (linkId: number, data: Partial<BooleanLinkConfig>) => {
  return request.put(`/boolean/configs/${linkId}`, data)
}

export const deleteBooleanLinkConfig = (linkId: number) => {
  return request.delete(`/boolean/configs/${linkId}`)
}

// ========== 学生环节状态管理 ==========

export const initStudentBooleanStatuses = (batchId: number, data: { studentIds: number[] }) => {
  return request.post(`/boolean/batch/${batchId}/init`, data)
}

export const getStudentBooleanStatuses = (batchId: number, studentId: number) => {
  return request.get<StudentBooleanStatus[]>(`/boolean/batch/${batchId}/student/${studentId}`)
}

export const updateAutoResult = (
  batchId: number,
  studentId: number,
  linkId: number,
  data: { result: boolean }
) => {
  return request.put(`/boolean/batch/${batchId}/student/${studentId}/link/${linkId}/auto`, data)
}

export const auditBooleanStatus = (
  batchId: number,
  studentId: number,
  linkId: number,
  data: { action: number; remark?: string }
) => {
  return request.post(`/boolean/batch/${batchId}/student/${studentId}/link/${linkId}/audit`, data)
}

export const batchAuditBooleanStatus = (
  batchId: number,
  data: {
    linkId: number
    studentIds: number[]
    action: number
    remark?: string
  }
) => {
  return request.post<{ success: number; failed: number }>(`/boolean/batch/${batchId}/batch-audit`, data)
}

// ========== 统计查询 ==========

export const getStudentBooleanSummary = (batchId: number, studentId: number) => {
  return request.get<StudentBooleanSummary>(`/boolean/batch/${batchId}/student/${studentId}/summary`)
}

export const getBatchBooleanStatistics = (batchId: number) => {
  return request.get<BooleanStatistics>(`/boolean/batch/${batchId}/statistics`)
}

export const getBooleanStudentList = (
  batchId: number,
  params?: {
    status?: number
    linkId?: number
    page?: number
    size?: number
  }
) => {
  return request.get<{
    list: StudentBooleanSummary[]
    pagination: {
      page: number
      size: number
      total: number
      pages: number
    }
  }>(`/boolean/batch/${batchId}/students`, { params })
}

export const getBooleanAuditLogs = (
  batchId: number,
  params?: {
    studentId?: number
    linkId?: number
    limit?: number
  }
) => {
  return request.get<BooleanAuditLog[]>(`/boolean/batch/${batchId}/logs`, { params })
}

export const getBooleanStatusOptions = () => {
  return request.get<{ value: number; label: string }[]>('/boolean/status-options')
}

export const getBooleanLinkTypeOptions = () => {
  return request.get<{ value: number; label: string }[]>('/boolean/link-type-options')
}

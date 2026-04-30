import request from '@/utils/request'

export interface StudentInfo {
  id: number
  batchId: number
  studentId: number
  studentNo: string
  studentName: string
  studentType: string
  gender?: string
  phone?: string
  email?: string
  idCard?: string
  department: string
  major: string
  className: string
  status: number
  progress: number
  infoConfirmStatus: number
  infoConfirmStatusText?: string
  infoConfirmTime?: string
  infoConfirmRemark?: string
  createTime?: string
  updateTime?: string
}

export interface StudentInfoConfirmLog {
  id: number
  batchId: number
  studentId: number
  action: 'confirm' | 'feedback' | 'admin_update'
  beforeData?: Record<string, unknown>
  afterData?: Record<string, unknown>
  remark?: string
  createUser?: number
  createTime?: string
}

export interface BatchConfirmStats {
  total: number
  confirmed: number
  notConfirmed: number
  hasIssue: number
  confirmRate: number
}

// 获取学生详细信息
export const getStudentInfo = (batchId: number, studentId: number) => {
  return request.get<StudentInfo>(`/student-info/batch/${batchId}/student/${studentId}`)
}

// 确认学生信息
export const confirmStudentInfo = (
  batchId: number,
  studentId: number,
  data: {
    phone?: string
    email?: string
    remark?: string
  }
) => {
  return request.post(`/student-info/batch/${batchId}/student/${studentId}/confirm`, data)
}

// 提交信息反馈（有异议）
export const submitInfoFeedback = (
  batchId: number,
  studentId: number,
  data: {
    issueType: string
    issueContent: string
    suggestedValue?: string
  }
) => {
  return request.post(`/student-info/batch/${batchId}/student/${studentId}/feedback`, data)
}

// 管理员更新学生信息
export const updateStudentInfoByAdmin = (
  batchId: number,
  studentId: number,
  data: {
    studentName?: string
    phone?: string
    email?: string
    idCard?: string
    department?: string
    major?: string
    className?: string
  }
) => {
  return request.put(`/student-info/batch/${batchId}/student/${studentId}`, data)
}

// 获取确认记录
export const getConfirmLogs = (
  batchId: number,
  params?: {
    studentId?: number
    limit?: number
  }
) => {
  return request.get<StudentInfoConfirmLog[]>(`/student-info/batch/${batchId}/logs`, { params })
}

// 获取批次确认统计
export const getBatchConfirmStats = (batchId: number) => {
  return request.get<BatchConfirmStats>(`/student-info/batch/${batchId}/stats`)
}

// 获取确认状态选项
export const getConfirmStatusOptions = () => {
  return request.get<{ value: number; label: string }[]>(`/student-info/status-options`)
}

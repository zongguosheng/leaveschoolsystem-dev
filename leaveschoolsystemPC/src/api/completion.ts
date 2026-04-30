import request from '@/utils/request'

export interface CompletionTemplate {
  id: number
  batchId: number
  name: string
  content?: string
  header?: string
  footer?: string
  sealUrl?: string
  isDefault: boolean
  status: number
  createTime?: string
  updateTime?: string
}

export interface CompletionData {
  studentName: string
  studentNo: string
  department: string
  major: string
  infoConfirmStatus: string
  financeStatus: string
  libraryStatus: string
  dormitoryStatus: string
  certificateStatus: string
  completionTime: string
}

export interface StudentCompletion {
  id: number
  batchId: number
  studentId: number
  completionNo: string
  templateId?: number
  templateName?: string
  status: number
  statusText?: string
  completionData?: CompletionData
  pdfUrl?: string
  completedAt?: string
  confirmedAt?: string
  printedAt?: string
  remark?: string
  createTime?: string
  updateTime?: string
}

export interface CompletionStatistics {
  totalStudents: number
  notGenerated: number
  generated: number
  confirmed: number
  printed: number
  completionRate: number
}

export interface CompletionListItem extends StudentCompletion {
  studentNo?: string
  studentName?: string
  department?: string
  major?: string
}

export interface CompletionListResult {
  list: CompletionListItem[]
  pagination: {
    page: number
    size: number
    total: number
    pages: number
  }
}

// ========== 模板管理 ==========

export const createCompletionTemplate = (data: {
  batchId: number
  name: string
  content?: string
  header?: string
  footer?: string
  sealUrl?: string
  isDefault?: boolean
}) => {
  return request.post<{ id: number }>('/completion/templates', data)
}

export const getCompletionTemplates = (batchId: number) => {
  return request.get<CompletionTemplate[]>(`/completion/templates/batch/${batchId}`)
}

export const updateCompletionTemplate = (templateId: number, data: Partial<CompletionTemplate>) => {
  return request.put(`/completion/templates/${templateId}`, data)
}

export const deleteCompletionTemplate = (templateId: number) => {
  return request.delete(`/completion/templates/${templateId}`)
}

// ========== 办结单管理 ==========

export const generateCompletion = (data: {
  batchId: number
  studentId: number
  templateId?: number
  completionData: CompletionData
}) => {
  return request.post<{ id: number }>('/completion', data)
}

export const getStudentCompletion = (batchId: number, studentId: number) => {
  return request.get<StudentCompletion>(`/completion/batch/${batchId}/student/${studentId}`)
}

export const confirmCompletion = (completionId: number) => {
  return request.post(`/completion/${completionId}/confirm`)
}

export const recordCompletionPrint = (completionId: number) => {
  return request.post(`/completion/${completionId}/print`)
}

export const getCompletionContent = (completionId: number) => {
  return request.get<{ content: string }>(`/completion/${completionId}/content`)
}

// ========== 统计查询 ==========

export const getBatchCompletionStatistics = (batchId: number) => {
  return request.get<CompletionStatistics>(`/completion/batch/${batchId}/statistics`)
}

export const getCompletionList = (
  batchId: number,
  params?: {
    status?: number
    page?: number
    size?: number
  }
) => {
  return request.get<CompletionListResult>(`/completion/batch/${batchId}/list`, { params })
}

export const getCompletionStatusOptions = () => {
  return request.get<{ value: number; label: string }[]>('/completion/status-options')
}

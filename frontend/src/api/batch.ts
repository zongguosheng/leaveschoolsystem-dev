import request from '@/utils/request'

export interface Batch {
  id: number
  name: string
  startDate: string
  endDate: string
  status: number
  studentTypes: string[]
  studentCount: number
  completedCount?: number
  description?: string
  createTime?: string
  updateTime?: string
}

export interface BatchParams {
  page?: number
  size?: number
  keyword?: string
  status?: number
}

export const getBatchList = (params: BatchParams = {}) => {
  return request.get<{ list: Batch[]; pagination: any }>('/batches/list', { params })
}

export const getBatchById = (id: number) => {
  return request.get<Batch>(`/batches/${id}`)
}

export const createBatch = (data: Partial<Batch>) => {
  return request.post<{ id: number }>('/batches', data)
}

export const updateBatch = (id: number, data: Partial<Batch>) => {
  return request.put(`/batches/${id}`, data)
}

export const deleteBatch = (id: number) => {
  return request.delete(`/batches/${id}`)
}

export const getBatchStatusOptions = () => {
  return request.get<any[]>('/batches/status-options')
}

export const getStudentTypeOptions = () => {
  return request.get<any[]>('/batches/student-type-options')
}

export const getBatchStatistics = (id: number) => {
  return request.get<any>(`/batches/${id}/statistics`)
}

// 批次学生管理
export const getBatchStudents = (batchId: number, params: {
  page?: number
  size?: number
  keyword?: string
  status?: number
} = {}) => {
  return request.get<{ list: any[]; pagination: any }>(`/batches/${batchId}/students`, { params })
}

export const importBatchStudents = (batchId: number, students: any[]) => {
  return request.post<{ count: number }>(`/batches/${batchId}/students`, { students })
}

export const updateBatchStudent = (batchId: number, studentId: number, data: {
  studentName?: string
  department?: string
  major?: string
  className?: string
  status?: number
}) => {
  return request.put(`/batches/${batchId}/students/${studentId}`, data)
}

export const removeBatchStudent = (batchId: number, studentId: number) => {
  return request.delete(`/batches/${batchId}/students/${studentId}`)
}

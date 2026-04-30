import request from '@/utils/request'
import type { ListResponse, PaginationParams, OptionItem } from '@/types'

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

export interface BatchStatistics {
  totalStudents: number
  completedStudents: number
  completionRate: number
  inProgressStudents: number
  notStartedStudents: number
}

export interface BatchStudent {
  id: number
  studentId: number
  studentName: string
  studentNo: string
  department: string
  major: string
  className: string
  status: number
  createTime?: string
}

export interface BatchParams extends PaginationParams {
  keyword?: string
  status?: number
}

export const getBatchList = (params: BatchParams = {}) => {
  return request.get<ListResponse<Batch>>('/batches/list', { params })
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
  return request.get<OptionItem[]>('/batches/status-options')
}

export const getStudentTypeOptions = () => {
  return request.get<OptionItem[]>('/batches/student-type-options')
}

export const getBatchStatistics = (id: number) => {
  return request.get<BatchStatistics>(`/batches/${id}/statistics`)
}

// 批次学生管理
export interface BatchStudentParams extends PaginationParams {
  keyword?: string
  status?: number
}

export const getBatchStudents = (batchId: number, params: BatchStudentParams = {}) => {
  return request.get<ListResponse<BatchStudent>>(`/batches/${batchId}/students`, { params })
}

export const importBatchStudents = (batchId: number, students: BatchStudent[]) => {
  return request.post<{ count: number }>(`/batches/${batchId}/students`, { students })
}

export interface BatchStudentUpdateData {
  studentName?: string
  department?: string
  major?: string
  className?: string
  status?: number
}

export const updateBatchStudent = (batchId: number, studentId: number, data: BatchStudentUpdateData) => {
  return request.put(`/batches/${batchId}/students/${studentId}`, data)
}

export const removeBatchStudent = (batchId: number, studentId: number) => {
  return request.delete(`/batches/${batchId}/students/${studentId}`)
}

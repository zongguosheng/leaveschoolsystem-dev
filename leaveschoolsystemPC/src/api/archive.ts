import request from '@/utils/request'
import type { ListResponse, PaginationParams } from '@/types'

export interface ArchivedBatch {
  id: number
  name: string
  startDate: string
  endDate: string
  status: number
  studentTypes: string[]
  studentCount: number
  completedCount: number
  description?: string
  createTime?: string
  updateTime?: string
}

export interface ArchivedBatchParams extends PaginationParams {
  keyword?: string
  year?: string
}

export interface ArchivedBatchStudent {
  id: number
  batchId: number
  studentId: number
  studentNo: string
  studentName: string
  studentType: string
  department: string
  major: string
  className: string
  status: number
  progress: number
  createTime?: string
  updateTime?: string
}

export interface ArchivedBatchStudentParams extends PaginationParams {
  keyword?: string
  status?: number
  department?: string
}

export interface ArchivedBatchDetail {
  batch: ArchivedBatch
  statistics: {
    totalStudents: number
    completed: number
    notCompleted: number
    completionRate: number
  }
  departmentStats: { department: string; count: number; completed: number }[]
}

// 获取归档批次列表
export const getArchivedBatchList = (params: ArchivedBatchParams = {}) => {
  return request.get<ListResponse<ArchivedBatch>>('/batches/archived/list', { params })
}

// 获取归档批次学生数据
export const getArchivedBatchStudents = (batchId: number, params: ArchivedBatchStudentParams = {}) => {
  return request.get<ListResponse<ArchivedBatchStudent>>(`/batches/archived/${batchId}/students`, { params })
}

// 获取归档批次详情
export const getArchivedBatchDetail = (batchId: number) => {
  return request.get<ArchivedBatchDetail>(`/batches/archived/${batchId}/detail`)
}

// 导出归档批次学生数据
export const exportArchivedBatchStudents = (batchId: number) => {
  return request.get(`/batches/archived/${batchId}/export`, {
    responseType: 'blob'
  })
}

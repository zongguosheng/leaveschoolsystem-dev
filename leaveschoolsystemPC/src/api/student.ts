import request from '@/utils/request'
import type { ListResponse, PaginationParams } from '@/types'

export interface Student {
  id: number
  studentNo: string
  name: string
  gender: string
  department: string
  major: string
  className: string
  phone: string
  status: string
  statusText: string
  progress: number
  createTime?: string
}

export interface StudentParams extends PaginationParams {
  keyword?: string
  department?: string
  status?: string
}

export const getStudentList = (params: StudentParams = {}) => {
  return request.get<ListResponse<Student>>('/students', { params })
}

export interface ImportStudentsData {
  file?: File
  batchId?: number
  students?: Partial<Student>[]
}

export const importStudents = (data: ImportStudentsData) => {
  return request.post('/students/import', data)
}

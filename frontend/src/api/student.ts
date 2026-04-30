import request from '@/utils/request'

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

export interface StudentParams {
  page?: number
  size?: number
  keyword?: string
  department?: string
  status?: string
}

export const getStudentList = (params: StudentParams = {}) => {
  return request.get<{ list: Student[]; pagination: any }>('/students', { params })
}

export const importStudents = (data: any) => {
  return request.post('/students/import', data)
}

// frontend/src/api/building.ts

import request from '@/utils/request'

export interface Building {
  id: number
  name: string
  code: string
  campus?: string
  type: number
  address?: string
  longitude?: number
  latitude?: number
  managerName?: string
  managerPhone?: string
  totalDorms: number
  totalBeds: number
  occupiedBeds: number
  status: number
  createTime?: string
  updateTime?: string
}

export interface Dormitory {
  id: number
  buildingId: number
  buildingName?: string
  roomNo: string
  floor?: number
  capacity: number
  occupiedCount: number
  status: number
  createTime?: string
}

export interface StudentDorm {
  id: number
  studentId: number
  studentNo: string
  studentName?: string
  dormitoryId: number
  dormitoryRoomNo?: string
  buildingName?: string
  checkInDate: string
  checkOutDate?: string
  checkOutType?: number
  status: number
}

export const getBuildingList = (params: any = {}) => {
  return request.get<{ list: Building[]; pagination: any }>('/buildings/list', { params })
}

export const getBuildingById = (id: number) => {
  return request.get<Building>(`/buildings/${id}`)
}

export const createBuilding = (data: Partial<Building>) => {
  return request.post<{ id: number }>('/buildings', data)
}

export const updateBuilding = (id: number, data: Partial<Building>) => {
  return request.put(`/buildings/${id}`, data)
}

export const deleteBuilding = (id: number) => {
  return request.delete(`/buildings/${id}`)
}

export const getBuildingTypeOptions = () => {
  return request.get<any[]>('/buildings/type-options')
}

export const getDormitoryList = (params: any = {}) => {
  return request.get<{ list: Dormitory[]; pagination: any }>('/buildings/dormitories/list', { params })
}

export const createDormitory = (data: { buildingId: number; roomNo: string; capacity: number }) => {
  return request.post<{ id: number }>('/buildings/dormitories', data)
}

export const deleteDormitory = (id: number) => {
  return request.delete(`/buildings/dormitories/${id}`)
}

export const getDormitoryStatusOptions = () => {
  return request.get<any[]>('/buildings/dormitories/status-options')
}

export const assignStudent = (data: {
  studentId: number
  studentNo: string
  studentName?: string
  dormitoryId: number
  checkInDate: string
}) => {
  return request.post('/buildings/student-dorm/assign', data)
}

export const checkoutStudent = (id: number, data: {
  checkOutDate: string
  checkOutType: number
  operatorId?: number
  remark?: string
}) => {
  return request.post(`/buildings/student-dorm/${id}/checkout`, data)
}

export const getStudentDormList = (params: any = {}) => {
  return request.get<{ list: StudentDorm[]; pagination: any }>('/buildings/student-dorm/list', { params })
}

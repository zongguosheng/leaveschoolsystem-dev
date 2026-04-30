// frontend/src/api/building.ts

import request from '@/utils/request'
import type { ListResponse, PaginationParams, OptionItem } from '@/types'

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

export interface BuildingParams extends PaginationParams {
  keyword?: string
  campus?: string
  type?: number
  status?: number
}

export const getBuildingList = (params: BuildingParams = {}) => {
  return request.get<ListResponse<Building>>('/buildings/list', { params })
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
  return request.get<OptionItem[]>('/buildings/type-options')
}

export interface DormitoryParams extends PaginationParams {
  keyword?: string
  buildingId?: number
  floor?: number
  status?: number
}

export const getDormitoryList = (params: DormitoryParams = {}) => {
  return request.get<ListResponse<Dormitory>>('/buildings/dormitories/list', { params })
}

export const createDormitory = (data: { buildingId: number; roomNo: string; capacity: number }) => {
  return request.post<{ id: number }>('/buildings/dormitories', data)
}

export const deleteDormitory = (id: number) => {
  return request.delete(`/buildings/dormitories/${id}`)
}

export const getDormitoryStatusOptions = () => {
  return request.get<OptionItem[]>('/buildings/dormitories/status-options')
}

export interface StudentDormParams extends PaginationParams {
  keyword?: string
  studentNo?: string
  studentName?: string
  dormitoryId?: number
  buildingId?: number
  status?: number
}

export const getStudentDormList = (params: StudentDormParams = {}) => {
  return request.get<ListResponse<StudentDorm>>('/buildings/student-dorm/list', { params })
}

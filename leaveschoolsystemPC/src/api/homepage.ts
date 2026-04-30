import request from '@/utils/request'
import type { ListResponse, PaginationParams } from '@/types'

export interface HomepageConfig {
  id: number
  batchId: number
  title: string
  welcome: string
  showBanner: boolean
  showProgress: boolean
  showStats: boolean
  isDefault: boolean
  status: number
  createTime?: string
  updateTime?: string
}

export interface HomepageService {
  id: number
  configId: number
  name: string
  icon: string
  description?: string
  type: 'internal' | 'external'
  link: string
  visible: boolean
  sortOrder: number
}

export interface HomepageAnnouncement {
  id: number
  configId: number
  title: string
  content?: string
  position: 'top' | 'banner' | 'popup'
  startTime?: string
  endTime?: string
  isActive: boolean
  sortOrder: number
}

export interface HomepageFullConfig {
  config: HomepageConfig
  services: HomepageService[]
  announcements: HomepageAnnouncement[]
}

export interface HomepageQueryParams extends PaginationParams {
  batchId?: number
  status?: number
}

// 创建首页配置
export const createHomepageConfig = (data: {
  batchId: number
  title: string
  welcome?: string
  showBanner?: boolean
  showProgress?: boolean
  showStats?: boolean
  isDefault?: boolean
}) => {
  return request.post<{ id: number }>('/homepage', data)
}

// 获取配置详情
export const getHomepageConfigById = (id: number) => {
  return request.get<HomepageFullConfig>(`/homepage/${id}`)
}

// 获取批次的首页配置
export const getHomepageConfigByBatch = (batchId: number) => {
  return request.get<HomepageFullConfig>(`/homepage/batch/${batchId}`)
}

// 获取配置列表
export const getHomepageConfigList = (params: HomepageQueryParams = {}) => {
  return request.get<ListResponse<HomepageConfig>>('/homepage/list', { params })
}

// 更新配置
export const updateHomepageConfig = (id: number, data: Partial<HomepageConfig>) => {
  return request.put(`/homepage/${id}`, data)
}

// 删除配置
export const deleteHomepageConfig = (id: number) => {
  return request.delete(`/homepage/${id}`)
}

// 添加服务
export const addHomepageService = (configId: number, data: {
  name: string
  icon?: string
  description?: string
  type: 'internal' | 'external'
  link: string
  visible?: boolean
  sortOrder?: number
}) => {
  return request.post<{ id: number }>(`/homepage/${configId}/services`, data)
}

// 更新服务
export const updateHomepageService = (serviceId: number, data: Partial<HomepageService>) => {
  return request.put(`/homepage/services/${serviceId}`, data)
}

// 删除服务
export const deleteHomepageService = (serviceId: number) => {
  return request.delete(`/homepage/services/${serviceId}`)
}

// 添加公告
export const addHomepageAnnouncement = (configId: number, data: {
  title: string
  content?: string
  position?: 'top' | 'banner' | 'popup'
  startTime?: string
  endTime?: string
  isActive?: boolean
  sortOrder?: number
}) => {
  return request.post<{ id: number }>(`/homepage/${configId}/announcements`, data)
}

// 更新公告
export const updateHomepageAnnouncement = (announcementId: number, data: Partial<HomepageAnnouncement>) => {
  return request.put(`/homepage/announcements/${announcementId}`, data)
}

// 删除公告
export const deleteHomepageAnnouncement = (announcementId: number) => {
  return request.delete(`/homepage/announcements/${announcementId}`)
}

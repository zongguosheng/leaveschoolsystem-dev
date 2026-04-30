import request from '@/utils/request'
import type { OptionItem } from '@/types'

export interface ProcessConfig {
  id: number
  batchId: number
  studentType: string
  name: string
  description?: string
  status: number
  configStatus: number
  createdAt?: string
  updatedAt?: string
}

export interface ProcessGroup {
  id: number
  configId: number
  name: string
  order: number
  description?: string
  nodes: ProcessNode[]
}

export interface ProcessNode {
  id: number
  groupId: number
  nodeCode: string
  name: string
  description?: string
  isRequired: boolean
  icon?: string
  order: number
}

export interface CreateProcessData {
  batchId: number
  studentType: string
  name: string
  description?: string
  groups?: ProcessGroup[]
}

export interface UpdateProcessData {
  name?: string
  description?: string
  status?: number
  groups?: ProcessGroup[]
}

// 获取流程配置列表
export const getProcessList = (params: { batchId?: number } = {}) => {
  return request.get<{ list: ProcessConfig[] }>('/process/configs/list', { params })
}

// 获取单个流程配置
export const getProcessById = (id: number) => {
  return request.get<ProcessConfig>(`/process/configs/${id}`)
}

// 创建流程配置
export const createProcess = (data: CreateProcessData) => {
  return request.post<{ id: number }>('/process/configs', data)
}

// 更新流程配置
export const updateProcess = (id: number, data: UpdateProcessData) => {
  return request.put(`/process/configs/${id}`, data)
}

// 删除流程配置
export const deleteProcess = (id: number) => {
  return request.delete(`/process/configs/${id}`)
}

// 发布流程配置
export const publishProcess = (id: number) => {
  return request.post(`/process/configs/${id}/publish`)
}

// 归档流程配置
export const archiveProcess = (id: number) => {
  return request.post(`/process/configs/${id}/archive`)
}

// 保存流程配置（自动判断创建或更新）
export const saveProcess = (data: CreateProcessData & { id?: number }) => {
  if (data.id) {
    return updateProcess(data.id, data)
  }
  return createProcess(data)
}
export const getConfigStatusOptions = () => {
  return request.get<OptionItem[]>('/process/configs/status-options')
}

// 获取节点代码选项
export const getNodeCodeOptions = () => {
  return request.get<OptionItem[]>('/process/node-code-options')
}

// 获取节点设置列表
export const getNodeSettings = (batchId?: number) => {
  return request.get<OptionItem[]>('/process/node-settings', { params: { batchId } })
}

export interface NodeSettingData {
  nodeCode: string
  name: string
  handleType: 'online' | 'offline' | 'both'
  handleLocation?: string
  contactPerson?: string
  contactPhone?: string
  requiredMaterials?: string[]
  remark?: string
}

// 保存节点设置
export const saveNodeSetting = (data: NodeSettingData) => {
  return request.post('/process/node-settings', data)
}

// 删除节点设置
export const deleteNodeSetting = (id: number) => {
  return request.delete(`/process/node-settings/${id}`)
}

// 获取办理方式选项
export const getHandleTypeOptions = () => {
  return request.get<OptionItem[]>('/process/handle-type-options')
}

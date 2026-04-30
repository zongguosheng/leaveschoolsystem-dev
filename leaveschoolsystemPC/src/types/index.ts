/**
 * 公共类型定义
 */

// 分页请求参数
export interface PaginationParams {
  page?: number
  size?: number
}

// 分页响应结构
export interface PaginationData {
  page: number
  size: number
  total: number
  totalPages: number
}

// 带分页的列表响应
export interface ListResponse<T> {
  list: T[]
  pagination: PaginationData
}

// 通用选项类型
export interface OptionItem {
  label: string
  value: string | number
  disabled?: boolean
}

// 通用树形节点
export interface TreeNode {
  id: number | string
  label: string
  children?: TreeNode[]
  disabled?: boolean
}

// API 通用响应（用于 request.ts 中的 any）
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

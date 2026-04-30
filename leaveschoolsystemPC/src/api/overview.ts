import request from '@/utils/request'

export interface BatchOverview {
  totalStudents: number
  notStarted: number
  inProgress: number
  completed: number
  completionRate: number
  avgProgress: number
}

export interface NodeStatistics {
  nodeCode: string
  nodeName: string
  total: number
  completed: number
  inProgress: number
  notStarted: number
  completionRate: number
}

export interface DepartmentStatistics {
  department: string
  total: number
  completed: number
  inProgress: number
  notStarted: number
  completionRate: number
  avgProgress: number
}

export interface RecentActivity {
  studentName: string
  studentNo: string
  action: string
  nodeName?: string
  time: string
}

export interface DailyTrend {
  date: string
  completed: number
  started: number
}

export interface FullOverview {
  overview: BatchOverview
  nodeStats: NodeStatistics[]
  departmentStats: DepartmentStatistics[]
  recentActivities: RecentActivity[]
}

// 获取完整总览数据
export const getFullOverview = (batchId: number) => {
  return request.get<FullOverview>(`/overview/batch/${batchId}/full`)
}

// 获取批次整体办理统计
export const getBatchOverview = (batchId: number) => {
  return request.get<BatchOverview>(`/overview/batch/${batchId}/overview`)
}

// 获取各环节办理统计
export const getNodeStatistics = (batchId: number) => {
  return request.get<NodeStatistics[]>(`/overview/batch/${batchId}/nodes`)
}

// 按学院统计办理情况
export const getDepartmentStatistics = (batchId: number) => {
  return request.get<DepartmentStatistics[]>(`/overview/batch/${batchId}/departments`)
}

// 获取最近办理动态
export const getRecentActivities = (batchId: number, limit?: number) => {
  return request.get<RecentActivity[]>(`/overview/batch/${batchId}/activities`, {
    params: { limit }
  })
}

// 获取办理趋势
export const getDailyTrend = (batchId: number, days?: number) => {
  return request.get<DailyTrend[]>(`/overview/batch/${batchId}/trend`, {
    params: { days }
  })
}

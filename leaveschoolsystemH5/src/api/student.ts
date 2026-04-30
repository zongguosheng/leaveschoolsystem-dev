import { api } from './request'

export interface StudentProcessInfo {
  processId: string
  processName: string
  overallStatus: string
  overallStatusText: string
  progress: number
  completedNodes: number
  totalNodes: number
  currentGroup: {
    groupId: string
    name: string
    nodes: Array<{
      nodeId: string
      name: string
      icon: string
      status: string
      statusText: string
      required: boolean
    }>
  }
}

export const studentApi = {
  // 获取学生离校流程数据
  getProcess: () => {
    return api.get<StudentProcessInfo>('/student/process')
  },

  // 获取退寝信息
  getCheckoutInfo: () => {
    return api.get('/student/checkout')
  },

  // 获取办结单
  getCompletion: () => {
    return api.get('/student/completion')
  }
}

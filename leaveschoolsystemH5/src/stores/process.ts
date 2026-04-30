import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface ProcessNode {
  nodeId: string
  name: string
  icon: string
  status: 'pending' | 'processing' | 'completed' | 'skipped'
  statusText: string
  required: boolean
}

export interface ProcessGroup {
  groupId: string
  name: string
  nodes: ProcessNode[]
}

export interface ProcessData {
  processId: string
  processName: string
  overallStatus: 'not_started' | 'in_progress' | 'completed'
  overallStatusText: string
  progress: number
  completedNodes: number
  totalNodes: number
  currentGroup: ProcessGroup | null
  groups: ProcessGroup[]
}

export const useProcessStore = defineStore('process', () => {
  const processData = ref<ProcessData | null>(null)
  const loading = ref(false)

  const fetchProcessData = async () => {
    loading.value = true
    try {
      // TODO: 调用实际API
      const mockData: ProcessData = {
        processId: '1',
        processName: '2024届本科生离校',
        overallStatus: 'in_progress',
        overallStatusText: '办理中',
        progress: 60,
        completedNodes: 6,
        totalNodes: 10,
        currentGroup: {
          groupId: 'g2',
          name: '业务办理',
          nodes: [
            {
              nodeId: 'n3',
              name: '信息确认',
              icon: '/static/icons/info.png',
              status: 'completed',
              statusText: '已完成',
              required: true
            },
            {
              nodeId: 'n4',
              name: '财务清算',
              icon: '/static/icons/finance.png',
              status: 'processing',
              statusText: '进行中',
              required: true
            },
            {
              nodeId: 'n5',
              name: '图书归还',
              icon: '/static/icons/book.png',
              status: 'pending',
              statusText: '待办理',
              required: true
            }
          ]
        },
        groups: []
      }
      processData.value = mockData
      return mockData
    } finally {
      loading.value = false
    }
  }

  return {
    processData,
    loading,
    fetchProcessData
  }
})

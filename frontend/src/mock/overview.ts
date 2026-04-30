import type { MockMethod } from 'vite-plugin-mock'

// 模拟总览数据
const mockOverviewData: Record<number, any> = {
  1: {
    overview: {
      totalStudents: 3500,
      notStarted: 350,
      inProgress: 1750,
      completed: 1400,
      completionRate: 40,
      avgProgress: 45
    },
    nodeStats: [
      { nodeCode: 'info_confirm', nodeName: '信息确认', total: 3500, completed: 3500, inProgress: 0, notStarted: 0, completionRate: 100 },
      { nodeCode: 'finance', nodeName: '财务清算', total: 3500, completed: 2800, inProgress: 350, notStarted: 350, completionRate: 80 },
      { nodeCode: 'library', nodeName: '图书馆', total: 3500, completed: 2450, inProgress: 350, notStarted: 700, completionRate: 70 },
      { nodeCode: 'dormitory', nodeName: '退寝办理', total: 3500, completed: 1400, inProgress: 700, notStarted: 1400, completionRate: 40 },
      { nodeCode: 'certificate', nodeName: '证书领取', total: 3500, completed: 0, inProgress: 350, notStarted: 3150, completionRate: 0 },
      { nodeCode: 'completion', nodeName: '离校办结', total: 3500, completed: 0, inProgress: 0, notStarted: 3500, completionRate: 0 }
    ],
    departmentStats: [
      { department: '计算机学院', total: 800, completed: 400, inProgress: 320, notStarted: 80, completionRate: 50, avgProgress: 55 },
      { department: '电子工程学院', total: 650, completed: 260, inProgress: 325, notStarted: 65, completionRate: 40, avgProgress: 45 },
      { department: '机械工程学院', total: 720, completed: 288, inProgress: 360, notStarted: 72, completionRate: 40, avgProgress: 42 },
      { department: '经济管理学院', total: 680, completed: 272, inProgress: 340, notStarted: 68, completionRate: 40, avgProgress: 44 },
      { department: '外国语学院', total: 350, completed: 105, inProgress: 175, notStarted: 70, completionRate: 30, avgProgress: 35 },
      { department: '理学院', total: 300, completed: 75, inProgress: 150, notStarted: 75, completionRate: 25, avgProgress: 30 }
    ]
  },
  2: {
    overview: {
      totalStudents: 2800,
      notStarted: 2800,
      inProgress: 0,
      completed: 0,
      completionRate: 0,
      avgProgress: 0
    },
    nodeStats: [
      { nodeCode: 'info_confirm', nodeName: '信息确认', total: 2800, completed: 0, inProgress: 0, notStarted: 2800, completionRate: 0 },
      { nodeCode: 'finance', nodeName: '财务清算', total: 2800, completed: 0, inProgress: 0, notStarted: 2800, completionRate: 0 },
      { nodeCode: 'library', nodeName: '图书馆', total: 2800, completed: 0, inProgress: 0, notStarted: 2800, completionRate: 0 },
      { nodeCode: 'dormitory', nodeName: '退寝办理', total: 2800, completed: 0, inProgress: 0, notStarted: 2800, completionRate: 0 },
      { nodeCode: 'certificate', nodeName: '证书领取', total: 2800, completed: 0, inProgress: 0, notStarted: 2800, completionRate: 0 },
      { nodeCode: 'completion', nodeName: '离校办结', total: 2800, completed: 0, inProgress: 0, notStarted: 2800, completionRate: 0 }
    ],
    departmentStats: [
      { department: '计算机学院', total: 600, completed: 0, inProgress: 0, notStarted: 600, completionRate: 0, avgProgress: 0 },
      { department: '电子工程学院', total: 500, completed: 0, inProgress: 0, notStarted: 500, completionRate: 0, avgProgress: 0 },
      { department: '机械工程学院', total: 550, completed: 0, inProgress: 0, notStarted: 550, completionRate: 0, avgProgress: 0 },
      { department: '经济管理学院', total: 520, completed: 0, inProgress: 0, notStarted: 520, completionRate: 0, avgProgress: 0 },
      { department: '外国语学院', total: 300, completed: 0, inProgress: 0, notStarted: 300, completionRate: 0, avgProgress: 0 },
      { department: '理学院', total: 330, completed: 0, inProgress: 0, notStarted: 330, completionRate: 0, avgProgress: 0 }
    ]
  }
}

// 模拟最近办理动态
function generateRecentActivities(batchId: number, limit: number = 20): any[] {
  const names = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十']
  const actions = ['完成了', '开始办理']
  const nodes = ['信息确认', '财务清算', '图书馆', '退寝办理', '证书领取']

  return Array.from({ length: limit }, (_, i) => {
    const date = new Date()
    date.setMinutes(date.getMinutes() - i * 5)
    return {
      studentName: names[i % names.length],
      studentNo: `202101${String(i + 1).padStart(4, '0')}`,
      action: actions[i % 2],
      nodeName: nodes[i % nodes.length],
      time: date.toISOString()
    }
  })
}

// 模拟办理趋势（最近30天）
function generateDailyTrend(batchId: number, days: number = 30): any[] {
  const result = []
  const today = new Date()
  const baseCompleted = batchId === 1 ? 50 : 0

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]
    result.push({
      date: dateStr,
      completed: Math.max(0, baseCompleted + Math.floor(Math.random() * 30) - 10),
      started: Math.floor(Math.random() * 50)
    })
  }
  return result
}

export const overviewMocks: MockMethod[] = [
  // 获取完整总览数据
  {
    url: '/api/v1/overview/batch/:batchId/full',
    method: 'get',
    response: ({ params }) => {
      const batchId = Number(params.batchId)
      const data = mockOverviewData[batchId]

      if (!data) {
        return { code: 404, message: '批次不存在', data: null, timestamp: Date.now() }
      }

      return {
        code: 200,
        message: '获取成功',
        data: {
          ...data,
          recentActivities: generateRecentActivities(batchId, 10)
        },
        timestamp: Date.now()
      }
    }
  },

  // 获取批次整体办理统计
  {
    url: '/api/v1/overview/batch/:batchId/overview',
    method: 'get',
    response: ({ params }) => {
      const batchId = Number(params.batchId)
      const data = mockOverviewData[batchId]

      if (!data) {
        return { code: 404, message: '批次不存在', data: null, timestamp: Date.now() }
      }

      return {
        code: 200,
        message: '获取成功',
        data: data.overview,
        timestamp: Date.now()
      }
    }
  },

  // 获取各环节办理统计
  {
    url: '/api/v1/overview/batch/:batchId/nodes',
    method: 'get',
    response: ({ params }) => {
      const batchId = Number(params.batchId)
      const data = mockOverviewData[batchId]

      if (!data) {
        return { code: 404, message: '批次不存在', data: null, timestamp: Date.now() }
      }

      return {
        code: 200,
        message: '获取成功',
        data: data.nodeStats,
        timestamp: Date.now()
      }
    }
  },

  // 按学院统计办理情况
  {
    url: '/api/v1/overview/batch/:batchId/departments',
    method: 'get',
    response: ({ params }) => {
      const batchId = Number(params.batchId)
      const data = mockOverviewData[batchId]

      if (!data) {
        return { code: 404, message: '批次不存在', data: null, timestamp: Date.now() }
      }

      return {
        code: 200,
        message: '获取成功',
        data: data.departmentStats,
        timestamp: Date.now()
      }
    }
  },

  // 获取最近办理动态
  {
    url: '/api/v1/overview/batch/:batchId/activities',
    method: 'get',
    response: ({ params, query }) => {
      const batchId = Number(params.batchId)
      const limit = Number(query.limit) || 20

      return {
        code: 200,
        message: '获取成功',
        data: generateRecentActivities(batchId, limit),
        timestamp: Date.now()
      }
    }
  },

  // 获取办理趋势
  {
    url: '/api/v1/overview/batch/:batchId/trend',
    method: 'get',
    response: ({ params, query }) => {
      const batchId = Number(params.batchId)
      const days = Number(query.days) || 30

      return {
        code: 200,
        message: '获取成功',
        data: generateDailyTrend(batchId, days),
        timestamp: Date.now()
      }
    }
  }
]

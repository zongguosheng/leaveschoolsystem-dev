import type { MockMethod } from 'vite-plugin-mock'

// Mock 请求类型
interface MockRequest {
  url?: string
  query?: Record<string, unknown>
  body?: Record<string, unknown>
  params?: Record<string, string>
}

// 学生信息 mock 数据
const studentInfoData: Record<string, any> = {
  '1_1': {
    id: 1,
    batchId: 1,
    studentId: 1,
    studentNo: '2021001001',
    studentName: '张三',
    studentType: 'undergraduate',
    gender: '男',
    phone: '13800138001',
    email: 'zhangsan@example.com',
    idCard: '110101200001011234',
    department: '计算机学院',
    major: '软件工程',
    className: '软工2101',
    status: 1,
    progress: 20,
    infoConfirmStatus: 1,
    infoConfirmStatusText: '已确认',
    infoConfirmTime: '2026-01-15 10:30:00',
    infoConfirmRemark: '信息无误',
    createTime: '2025-12-01 10:00:00',
    updateTime: '2026-01-15 10:30:00'
  },
  '1_2': {
    id: 2,
    batchId: 1,
    studentId: 2,
    studentNo: '2021001002',
    studentName: '李四',
    studentType: 'undergraduate',
    gender: '女',
    phone: '13800138002',
    email: 'lisi@example.com',
    idCard: '110101200001021234',
    department: '计算机学院',
    major: '计算机科学',
    className: '计科2101',
    status: 0,
    progress: 0,
    infoConfirmStatus: 0,
    infoConfirmStatusText: '未确认',
    infoConfirmTime: null,
    infoConfirmRemark: null,
    createTime: '2025-12-01 10:00:00',
    updateTime: '2025-12-01 10:00:00'
  },
  '1_3': {
    id: 3,
    batchId: 1,
    studentId: 3,
    studentNo: '2021001003',
    studentName: '王五',
    studentType: 'undergraduate',
    gender: '男',
    phone: '13800138003',
    email: 'wangwu@example.com',
    idCard: '110101200001031234',
    department: '电子信息学院',
    major: '通信工程',
    className: '通信2101',
    status: 1,
    progress: 30,
    infoConfirmStatus: 2,
    infoConfirmStatusText: '有异议',
    infoConfirmTime: '2026-01-16 14:20:00',
    infoConfirmRemark: '[专业] 专业显示错误 (建议改为: 人工智能)',
    createTime: '2025-12-01 10:00:00',
    updateTime: '2026-01-16 14:20:00'
  }
}

// 确认记录
const confirmLogs: Record<string, any[]> = {
  '1_1': [
    { id: 1, batchId: 1, studentId: 1, action: 'confirm', beforeData: { phone: '13800138000', email: 'old@example.com' }, afterData: { phone: '13800138001', email: 'zhangsan@example.com' }, remark: '信息无误', createUser: 1, createTime: '2026-01-15 10:30:00' }
  ],
  '1_3': [
    { id: 2, batchId: 1, studentId: 3, action: 'feedback', remark: '[专业] 专业显示错误 (建议改为: 人工智能)', createUser: 3, createTime: '2026-01-16 14:20:00' }
  ]
}

export const studentInfoMocks: MockMethod[] = [
  // 获取学生详细信息
  {
    url: '/api/v1/student-info/batch/:batchId/student/:studentId',
    method: 'get',
    response: (request: MockRequest) => {
      // 从 URL 路径中提取参数
      const url = request.url || ''
      const match = url.match(/\/batch\/(\d+)\/student\/(\d+)/)
      if (!match) {
        return { code: 400, message: '参数错误', data: null, timestamp: Date.now() }
      }
      const batchId = match[1]
      const studentId = match[2]
      const key = `${batchId}_${studentId}`
      const data = studentInfoData[key]

      if (!data) {
        return { code: 404, message: '学生信息不存在', data: null, timestamp: Date.now() }
      }

      return {
        code: 200,
        message: '获取成功',
        data,
        timestamp: Date.now()
      }
    }
  },

  // 确认学生信息
  {
    url: '/api/v1/student-info/batch/:batchId/student/:studentId/confirm',
    method: 'post',
    response: ({ params, body }) => {
      const { batchId, studentId } = params
      const key = `${batchId}_${studentId}`

      if (!studentInfoData[key]) {
        return { code: 404, message: '学生不存在', data: null, timestamp: Date.now() }
      }

      // 更新数据
      studentInfoData[key].phone = body.phone || studentInfoData[key].phone
      studentInfoData[key].email = body.email || studentInfoData[key].email
      studentInfoData[key].infoConfirmStatus = 1
      studentInfoData[key].infoConfirmStatusText = '已确认'
      studentInfoData[key].infoConfirmTime = new Date().toISOString()
      studentInfoData[key].infoConfirmRemark = body.remark || '已确认'
      studentInfoData[key].updateTime = new Date().toISOString()

      // 添加记录
      const log = {
        id: Date.now(),
        batchId: Number(batchId),
        studentId: Number(studentId),
        action: 'confirm',
        beforeData: { phone: studentInfoData[key].phone },
        afterData: { phone: body.phone, email: body.email },
        remark: body.remark || '已确认',
        createUser: Number(studentId),
        createTime: new Date().toISOString()
      }

      if (!confirmLogs[key]) {
        confirmLogs[key] = []
      }
      confirmLogs[key].push(log)

      return {
        code: 200,
        message: '信息确认成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 提交信息反馈
  {
    url: '/api/v1/student-info/batch/:batchId/student/:studentId/feedback',
    method: 'post',
    response: ({ params, body }) => {
      const { batchId, studentId } = params
      const key = `${batchId}_${studentId}`

      if (!studentInfoData[key]) {
        return { code: 404, message: '学生不存在', data: null, timestamp: Date.now() }
      }

      const remark = `[${body.issueType}] ${body.issueContent}${body.suggestedValue ? ` (建议改为: ${body.suggestedValue})` : ''}`

      // 更新数据
      studentInfoData[key].infoConfirmStatus = 2
      studentInfoData[key].infoConfirmStatusText = '有异议'
      studentInfoData[key].infoConfirmTime = new Date().toISOString()
      studentInfoData[key].infoConfirmRemark = remark
      studentInfoData[key].updateTime = new Date().toISOString()

      // 添加记录
      const log = {
        id: Date.now(),
        batchId: Number(batchId),
        studentId: Number(studentId),
        action: 'feedback',
        remark,
        createUser: Number(studentId),
        createTime: new Date().toISOString()
      }

      if (!confirmLogs[key]) {
        confirmLogs[key] = []
      }
      confirmLogs[key].push(log)

      return {
        code: 200,
        message: '反馈提交成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 管理员更新学生信息
  {
    url: '/api/v1/student-info/batch/:batchId/student/:studentId',
    method: 'put',
    response: ({ params, body }) => {
      const { batchId, studentId } = params
      const key = `${batchId}_${studentId}`

      if (!studentInfoData[key]) {
        return { code: 404, message: '学生不存在', data: null, timestamp: Date.now() }
      }

      // 更新数据
      Object.assign(studentInfoData[key], body, {
        updateTime: new Date().toISOString()
      })

      return {
        code: 200,
        message: '更新成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 获取确认记录
  {
    url: '/api/v1/student-info/batch/:batchId/logs',
    method: 'get',
    response: ({ params, query }) => {
      const { batchId } = params
      const studentId = query.studentId

      if (studentId) {
        const key = `${batchId}_${studentId}`
        return {
          code: 200,
          message: '获取成功',
          data: confirmLogs[key] || [],
          timestamp: Date.now()
        }
      }

      // 返回批次所有记录
      const allLogs = Object.entries(confirmLogs)
        .filter(([key]) => key.startsWith(`${batchId}_`))
        .flatMap(([_, logs]) => logs)
        .sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime())

      const limit = Number(query.limit) || 50
      return {
        code: 200,
        message: '获取成功',
        data: allLogs.slice(0, limit),
        timestamp: Date.now()
      }
    }
  },

  // 获取批次确认统计
  {
    url: '/api/v1/student-info/batch/:batchId/stats',
    method: 'get',
    response: ({ params }) => {
      const { batchId } = params

      // 统计该批次的学生
      const students = Object.values(studentInfoData).filter(s => s.batchId === Number(batchId))
      const total = students.length || 3500
      const confirmed = students.filter(s => s.infoConfirmStatus === 1).length || 2800
      const notConfirmed = students.filter(s => s.infoConfirmStatus === 0).length || 500
      const hasIssue = students.filter(s => s.infoConfirmStatus === 2).length || 200

      return {
        code: 200,
        message: '获取成功',
        data: {
          total,
          confirmed,
          notConfirmed,
          hasIssue,
          confirmRate: Math.round((confirmed / total) * 100)
        },
        timestamp: Date.now()
      }
    }
  },

  // 获取确认状态选项
  {
    url: '/api/v1/student-info/status-options',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: '获取成功',
        data: [
          { value: 0, label: '未确认' },
          { value: 1, label: '已确认' },
          { value: 2, label: '有异议' }
        ],
        timestamp: Date.now()
      }
    }
  }
]

import type { MockMethod } from 'vite-plugin-mock'

// Mock 请求类型
interface MockRequest {
  url?: string
  query?: Record<string, unknown>
  body?: Record<string, unknown>
  params?: Record<string, string>
}

// 学生导入数据结构
interface StudentImportData {
  studentNo: string
  studentName?: string
  studentType?: string
  gender?: string
  department?: string
  major?: string
  className?: string
  phone?: string
}

// 内存存储
let batches = [
  {
    id: 1,
    name: '2026届春季毕业',
    startDate: '2026-01-01',
    endDate: '2026-06-30',
    status: 1,
    studentTypes: ['undergraduate', 'postgraduate'],
    description: '2026年春季毕业批次',
    studentCount: 3500,
    completedCount: 0,
    createTime: '2025-12-01 10:00:00',
    updateTime: '2025-12-01 10:00:00'
  },
  {
    id: 2,
    name: '2026届夏季毕业',
    startDate: '2026-06-01',
    endDate: '2026-08-31',
    status: 0,
    studentTypes: ['undergraduate'],
    description: '2026年夏季毕业批次',
    studentCount: 2800,
    completedCount: 0,
    createTime: '2025-12-01 10:30:00',
    updateTime: '2025-12-01 10:30:00'
  },
  {
    id: 3,
    name: '2025届冬季毕业（已归档）',
    startDate: '2025-09-01',
    endDate: '2025-12-31',
    status: 3,
    studentTypes: ['undergraduate', 'postgraduate'],
    description: '2025年冬季毕业批次',
    studentCount: 1500,
    completedCount: 1480,
    createTime: '2025-08-01 09:00:00',
    updateTime: '2025-12-31 23:59:59'
  }
]

// 批次学生存储
const batchStudents: Record<number, any[]> = {
  1: generateMockStudents(1, 50),
  2: generateMockStudents(2, 30),
  3: generateMockStudents(3, 20)
}

function generateMockStudents(batchId: number, count: number) {
  const departments = ['计算机学院', '电子工程学院', '机械工程学院', '经济管理学院']
  const majors = ['软件工程', '计算机科学', '电子信息', '机械设计', '工商管理', '会计学']
  const statuses = [0, 0, 0, 1, 1, 2]

  return Array.from({ length: count }, (_, i) => ({
    id: batchId * 10000 + i + 1,
    batchId,
    studentId: 100000 + batchId * 10000 + i + 1,
    studentNo: `2021${String(batchId).padStart(2, '0')}${String(i + 1).padStart(4, '0')}`,
    studentName: ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十'][i % 8] + (i + 1),
    studentType: i % 3 === 0 ? 'postgraduate' : 'undergraduate',
    gender: i % 2 === 0 ? '男' : '女',
    department: departments[i % 4],
    major: majors[i % 6],
    className: `2021级${(i % 4) + 1}班`,
    phone: `138${String(10000000 + i).slice(1)}`,
    status: statuses[i % 6],
    progress: statuses[i % 6] === 2 ? 100 : Math.floor(Math.random() * 80),
    createTime: '2025-12-01 10:00:00',
    updateTime: '2025-12-01 10:00:00'
  }))
}

export const batchMocks: MockMethod[] = [
  // 获取批次列表 - 新路径 /batches/list
  {
    url: '/api/v1/batches/list',
    method: 'get',
    response: ({ query }) => {
      const { page = 1, size = 20, keyword, status } = query
      let list = batches.filter(b => !b.deleted)

      if (keyword) {
        list = list.filter(b => b.name.includes(keyword))
      }
      if (status !== undefined && status !== '') {
        list = list.filter(b => b.status === Number(status))
      }

      const total = list.length
      const start = (Number(page) - 1) * Number(size)
      const end = start + Number(size)
      list = list.slice(start, end)

      return {
        code: 200,
        message: 'success',
        data: {
          list,
          pagination: {
            page: Number(page),
            size: Number(size),
            total,
            pages: Math.ceil(total / Number(size))
          }
        },
        timestamp: Date.now()
      }
    }
  },

  // 获取单个批次
  {
    url: '/api/v1/batches/:id',
    method: 'get',
    response: ({ params }) => {
      const batch = batches.find(b => b.id === Number(params.id) && !b.deleted)
      if (!batch) {
        return { code: 404, message: '批次不存在', data: null, timestamp: Date.now() }
      }
      return { code: 200, message: 'success', data: batch, timestamp: Date.now() }
    }
  },

  // 创建批次
  {
    url: '/api/v1/batches',
    method: 'post',
    response: ({ body }) => {
      const newBatch = {
        id: Date.now(),
        ...body,
        studentCount: 0,
        completedCount: 0,
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
      }
      batches.push(newBatch)
      return { code: 201, message: '批次创建成功', data: { id: newBatch.id }, timestamp: Date.now() }
    }
  },

  // 更新批次
  {
    url: '/api/v1/batches/:id',
    method: 'put',
    response: ({ params, body }) => {
      const index = batches.findIndex(b => b.id === Number(params.id))
      if (index === -1) {
        return { code: 404, message: '批次不存在', data: null, timestamp: Date.now() }
      }
      batches[index] = { ...batches[index], ...body, updateTime: new Date().toISOString() }
      return { code: 200, message: '更新成功', data: null, timestamp: Date.now() }
    }
  },

  // 删除批次
  {
    url: '/api/v1/batches/:id',
    method: 'delete',
    response: ({ params }) => {
      const index = batches.findIndex(b => b.id === Number(params.id))
      if (index === -1) {
        return { code: 404, message: '批次不存在', data: null, timestamp: Date.now() }
      }
      batches[index].deleted = 1
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },

  // 获取批次状态选项
  {
    url: '/api/v1/batches/status-options',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: 'success',
        data: [
          { value: 0, label: '未开始', color: '#909399' },
          { value: 1, label: '进行中', color: '#409EFF' },
          { value: 2, label: '已结束', color: '#67C23A' },
          { value: 3, label: '已归档', color: '#E6A23C' }
        ],
        timestamp: Date.now()
      }
    }
  },

  // 获取学生类型选项
  {
    url: '/api/v1/batches/student-type-options',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: 'success',
        data: [
          { value: 'undergraduate', label: '本科生' },
          { value: 'postgraduate', label: '研究生' },
          { value: 'phd', label: '博士生' },
          { value: 'international', label: '留学生' }
        ],
        timestamp: Date.now()
      }
    }
  },

  // 批次统计
  {
    url: '/api/v1/batches/:id/statistics',
    method: 'get',
    response: ({ params }) => {
      const batch = batches.find(b => b.id === Number(params.id))
      if (!batch) {
        return { code: 404, message: '批次不存在', data: null, timestamp: Date.now() }
      }
      return {
        code: 200,
        message: 'success',
        data: {
          totalStudents: batch.studentCount,
          notStarted: Math.floor(batch.studentCount * 0.3),
          inProgress: Math.floor(batch.studentCount * 0.5),
          completed: batch.completedCount,
          completionRate: batch.studentCount > 0 ? Math.round((batch.completedCount / batch.studentCount) * 100) : 0,
          averageProgress: Math.round((batch.completedCount / batch.studentCount) * 100) || 0
        },
        timestamp: Date.now()
      }
    }
  },

  // 兼容旧路径 /api/v1/batch
  {
    url: '/api/v1/batch',
    method: 'get',
    response: ({ query }) => {
      const { page = 1, size = 20 } = query
      const list = batches.filter(b => !b.deleted)
      return {
        code: 200,
        message: 'success',
        data: {
          list,
          pagination: {
            page: Number(page),
            size: Number(size),
            total: list.length,
            pages: Math.ceil(list.length / Number(size))
          }
        },
        timestamp: Date.now()
      }
    }
  },

  // 批次学生列表
  {
    url: '/api/v1/batches/:id/students',
    method: 'get',
    response: ({ params, query }) => {
      const batchId = Number(params.id)
      const { page = 1, size = 20, keyword, status } = query

      let list = batchStudents[batchId] || []

      // 筛选
      if (keyword) {
        list = list.filter(s =>
          s.studentName.includes(keyword) || s.studentNo.includes(keyword)
        )
      }
      if (status !== undefined && status !== '') {
        list = list.filter(s => s.status === Number(status))
      }

      const total = list.length
      const start = (Number(page) - 1) * Number(size)
      const end = start + Number(size)
      const paginatedList = list.slice(start, end)

      return {
        code: 200,
        message: '获取成功',
        data: {
          list: paginatedList,
          pagination: {
            page: Number(page),
            size: Number(size),
            total,
            pages: Math.ceil(total / Number(size))
          }
        },
        timestamp: Date.now()
      }
    }
  },

  // 导入学生到批次
  {
    url: '/api/v1/batches/:id/students',
    method: 'post',
    response: ({ params, body }) => {
      const batchId = Number(params.id)
      const { students } = body

      if (!batchStudents[batchId]) {
        batchStudents[batchId] = []
      }

      const newStudents = students.map((s: StudentImportData, i: number) => ({
        id: Date.now() + i,
        batchId,
        studentId: Date.now() + i + 100000,
        studentNo: s.studentNo,
        studentName: s.studentName || '',
        studentType: s.studentType || 'undergraduate',
        gender: s.gender || '男',
        department: s.department || '',
        major: s.major || '',
        className: s.className || '',
        phone: s.phone || '',
        status: 0,
        progress: 0,
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
      }))

      batchStudents[batchId].push(...newStudents)

      // 更新批次学生数量
      const batch = batches.find(b => b.id === batchId)
      if (batch) {
        batch.studentCount = batchStudents[batchId].length
      }

      return {
        code: 200,
        message: '导入成功',
        data: { count: newStudents.length },
        timestamp: Date.now()
      }
    }
  },

  // 更新批次学生信息
  {
    url: '/api/v1/batches/:batchId/students/:studentId',
    method: 'put',
    response: (request: MockRequest) => {
      // 从 URL 中提取参数
      const url = request.url || ''
      const match = url.match(/\/batches\/(\d+)\/students\/(\d+)/)
      if (!match) {
        return { code: 400, message: '参数错误', data: null, timestamp: Date.now() }
      }
      const batchId = Number(match[1])
      const studentId = Number(match[2])
      const body = request.body || {}

      const list = batchStudents[batchId] || []
      const index = list.findIndex(s => s.studentId === studentId)

      if (index === -1) {
        return { code: 404, message: '学生不存在', data: null, timestamp: Date.now() }
      }

      list[index] = { ...list[index], ...body, updateTime: new Date().toISOString() }

      return {
        code: 200,
        message: '更新成功',
        data: list[index],
        timestamp: Date.now()
      }
    }
  },

  // 移除批次学生
  {
    url: '/api/v1/batches/:batchId/students/:studentId',
    method: 'delete',
    response: (request: MockRequest) => {
      // 从 URL 中提取参数
      const url = request.url || ''
      const match = url.match(/\/batches\/(\d+)\/students\/(\d+)/)
      if (!match) {
        return { code: 400, message: '参数错误', data: null, timestamp: Date.now() }
      }
      const batchId = Number(match[1])
      const studentId = Number(match[2])

      const list = batchStudents[batchId] || []
      const index = list.findIndex(s => s.studentId === studentId)

      if (index === -1) {
        return { code: 404, message: '学生不存在', data: null, timestamp: Date.now() }
      }

      list.splice(index, 1)

      // 更新批次学生数量
      const batch = batches.find(b => b.id === batchId)
      if (batch) {
        batch.studentCount = list.length
      }

      return {
        code: 200,
        message: '移除成功',
        data: null,
        timestamp: Date.now()
      }
    }
  }
]

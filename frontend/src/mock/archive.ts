import type { MockMethod } from 'vite-plugin-mock'

// 归档批次数据
const archivedBatches = [
  {
    id: 3,
    name: '2025届毕业生离校',
    startDate: '2025-01-01',
    endDate: '2025-06-30',
    status: 3, // 已归档
    studentTypes: ['undergraduate', 'postgraduate'],
    studentCount: 3200,
    completedCount: 3150,
    description: '2025届毕业生离校批次',
    createTime: '2024-12-01 10:00:00',
    updateTime: '2025-07-01 10:00:00'
  },
  {
    id: 4,
    name: '2024届毕业生离校',
    startDate: '2024-01-01',
    endDate: '2024-06-30',
    status: 3,
    studentTypes: ['undergraduate'],
    studentCount: 2800,
    completedCount: 2795,
    description: '2024届毕业生离校批次',
    createTime: '2023-12-01 10:00:00',
    updateTime: '2024-07-01 10:00:00'
  }
]

// 生成归档批次学生数据
function generateArchivedStudents(batchId: number, count: number) {
  const departments = ['计算机学院', '电子工程学院', '机械工程学院', '经济管理学院']
  const majors = ['软件工程', '计算机科学', '电子信息', '机械设计', '工商管理']

  return Array.from({ length: count }, (_, i) => ({
    id: batchId * 10000 + i + 1,
    batchId,
    studentId: 100000 + batchId * 10000 + i + 1,
    studentNo: `${2020 + batchId - 3}${String(batchId).padStart(2, '0')}${String(i + 1).padStart(4, '0')}`,
    studentName: ['张三', '李四', '王五', '赵六', '钱七'][i % 5] + (i + 1),
    studentType: i % 4 === 0 ? 'postgraduate' : 'undergraduate',
    department: departments[i % 4],
    major: majors[i % 5],
    className: `${2020 + batchId - 3}级${(i % 4) + 1}班`,
    status: i < count * 0.98 ? 2 : (i < count * 0.99 ? 1 : 0),
    progress: i < count * 0.98 ? 100 : (i < count * 0.99 ? 50 : 0),
    createTime: '2025-01-01 10:00:00',
    updateTime: i < count * 0.98 ? '2025-06-15 10:00:00' : '2025-06-01 10:00:00'
  }))
}

const archivedStudents: Record<number, any[]> = {
  3: generateArchivedStudents(3, 3200),
  4: generateArchivedStudents(4, 2800)
}

export const archiveMocks: MockMethod[] = [
  // 获取归档批次列表
  {
    url: '/api/v1/batches/archived/list',
    method: 'get',
    response: ({ query }) => {
      const { page = 1, size = 20, keyword, year } = query
      let list = [...archivedBatches]

      if (keyword) {
        list = list.filter(b => b.name.includes(keyword))
      }
      if (year) {
        list = list.filter(b => b.name.includes(year))
      }

      const total = list.length
      const start = (Number(page) - 1) * Number(size)
      const end = start + Number(size)
      const paginatedList = list.slice(start, end)

      return {
        code: 200,
        message: '获取成功',
        data: {
          list: paginatedList.map(b => ({
            ...b,
            studentTypes: b.studentTypes.split(',')
          })),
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

  // 获取归档批次学生数据
  {
    url: '/api/v1/batches/archived/:id/students',
    method: 'get',
    response: ({ params, query }) => {
      const batchId = Number(params.id)
      const { page = 1, size = 20, keyword, status, department } = query

      let list = archivedStudents[batchId] || []

      // 筛选
      if (keyword) {
        list = list.filter(s =>
          s.studentName.includes(keyword) || s.studentNo.includes(keyword)
        )
      }
      if (status !== undefined && status !== '') {
        list = list.filter(s => s.status === Number(status))
      }
      if (department) {
        list = list.filter(s => s.department === department)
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

  // 获取归档批次详情
  {
    url: '/api/v1/batches/archived/:id/detail',
    method: 'get',
    response: ({ params }) => {
      const batchId = Number(params.id)
      const batch = archivedBatches.find(b => b.id === batchId)

      if (!batch) {
        return { code: 404, message: '归档批次不存在', data: null, timestamp: Date.now() }
      }

      const students = archivedStudents[batchId] || []
      const completed = students.filter(s => s.status === 2).length
      const total = students.length

      // 按学院统计
      const deptStats: Record<string, { count: number; completed: number }> = {}
      students.forEach(s => {
        const dept = s.department || '未分配'
        if (!deptStats[dept]) {
          deptStats[dept] = { count: 0, completed: 0 }
        }
        deptStats[dept].count++
        if (s.status === 2) {
          deptStats[dept].completed++
        }
      })

      return {
        code: 200,
        message: '获取成功',
        data: {
          batch: {
            ...batch,
            studentTypes: batch.studentTypes.split(',')
          },
          statistics: {
            totalStudents: total,
            completed,
            notCompleted: total - completed,
            completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
          },
          departmentStats: Object.entries(deptStats)
            .map(([department, stats]) => ({ department, ...stats }))
            .sort((a, b) => b.count - a.count)
        },
        timestamp: Date.now()
      }
    }
  }
]

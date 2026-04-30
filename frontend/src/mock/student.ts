import type { MockMethod } from 'vite-plugin-mock'

export const studentMocks: MockMethod[] = [
  // 获取学生列表
  {
    url: '/api/v1/students',
    method: 'get',
    response: ({ query }) => {
      const { page = 1, size = 20, keyword, department } = query

      // 生成模拟数据
      const departments = ['计算机学院', '电子工程学院', '机械工程学院', '经济管理学院']
      const statuses = ['not_started', 'in_progress', 'completed']
      const statusText = { not_started: '未开始', in_progress: '进行中', completed: '已完成' }

      const list = Array.from({ length: 15 }, (_, i) => ({
        id: i + 1,
        studentNo: `2021${String(i + 1).padStart(4, '0')}`,
        name: ['张三', '李四', '王五', '赵六', '钱七'][i % 5] + (i + 1),
        gender: i % 2 === 0 ? '男' : '女',
        department: departments[i % 4],
        major: ['软件工程', '计算机科学', '电子信息', '机械设计'][i % 4],
        className: `2021级${i % 4 + 1}班`,
        phone: `1380013${String(i + 1000).slice(1)}`,
        status: statuses[i % 3],
        statusText: statusText[statuses[i % 3] as keyof typeof statusText],
        progress: Math.floor(Math.random() * 100),
        createTime: '2025-12-01 10:00:00'
      }))

      // 筛选
      let filteredList = list
      if (keyword) {
        filteredList = filteredList.filter(s =>
          s.name.includes(keyword) || s.studentNo.includes(keyword)
        )
      }
      if (department) {
        filteredList = filteredList.filter(s => s.department === department)
      }

      return {
        code: 200,
        message: 'success',
        data: {
          list: filteredList,
          pagination: {
            page: parseInt(page),
            size: parseInt(size),
            total: filteredList.length,
            pages: 1
          }
        },
        timestamp: Date.now()
      }
    }
  },

  // 批量导入学生
  {
    url: '/api/v1/students/import',
    method: 'post',
    response: () => {
      return {
        code: 200,
        message: '导入成功',
        data: {
          success: 100,
          failed: 0,
          total: 100
        },
        timestamp: Date.now()
      }
    }
  }
]

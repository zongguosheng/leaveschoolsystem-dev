import type { MockMethod } from 'vite-plugin-mock'

// Mock 请求类型
interface MockRequest {
  url?: string
  query?: Record<string, unknown>
  body?: Record<string, unknown>
  params?: Record<string, string>
}

// 模板字段项
interface TemplateField {
  key: string
  name: string
  type: string
  required: boolean
}

// 模板数据
const templates: Record<number, TemplateField[]> = {
  1: [
    {
      id: 1,
      batchId: 1,
      name: '标准办结单模板',
      content: `<div class="completion-form">
  <h2 style="text-align: center; margin-bottom: 30px;">离校办结单</h2>
  <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
    <tr>
      <td style="padding: 10px; border: 1px solid #ccc; width: 20%;">姓名</td>
      <td style="padding: 10px; border: 1px solid #ccc; width: 30%;">{{studentName}}</td>
      <td style="padding: 10px; border: 1px solid #ccc; width: 20%;">学号</td>
      <td style="padding: 10px; border: 1px solid #ccc; width: 30%;">{{studentNo}}</td>
    </tr>
    <tr>
      <td style="padding: 10px; border: 1px solid #ccc;">院系</td>
      <td style="padding: 10px; border: 1px solid #ccc;">{{department}}</td>
      <td style="padding: 10px; border: 1px solid #ccc;">专业</td>
      <td style="padding: 10px; border: 1px solid #ccc;">{{major}}</td>
    </tr>
  </table>
  <p style="margin: 15px 0;">信息确认状态：{{infoConfirmStatus}}</p>
  <p style="margin: 15px 0;">财务清缴状态：{{financeStatus}}</p>
  <p style="margin: 15px 0;">图书馆还书状态：{{libraryStatus}}</p>
  <p style="margin: 15px 0;">宿舍退宿状态：{{dormitoryStatus}}</p>
  <p style="margin: 15px 0;">证书领取状态：{{certificateStatus}}</p>
  <p style="margin: 30px 0; text-align: right;">办结时间：{{completionTime}}</p>
</div>`,
      header: '<div class="header" style="text-align: center; padding: 20px;"><h1>XX职业技术学院</h1></div>',
      footer: '<div class="footer" style="text-align: center; padding: 20px; border-top: 1px solid #ccc;"><p>地址：XX省XX市XX路XX号 电话：XXX-XXXXXXXX</p></div>',
      sealUrl: '',
      isDefault: 1,
      status: 1,
      createTime: '2026-01-01 10:00:00',
      updateTime: '2026-01-01 10:00:00'
    }
  ]
}

// 学生办结单数据
const studentCompletions: Record<string, any> = {
  '1_100001': {
    id: 1,
    batchId: 1,
    studentId: 100001,
    completionNo: 'CPL2026010111000011234',
    templateId: 1,
    templateName: '标准办结单模板',
    status: 3,
    completionData: {
      studentName: '张三',
      studentNo: '2021001001',
      department: '计算机学院',
      major: '软件工程',
      infoConfirmStatus: '已完成',
      financeStatus: '已缴清',
      libraryStatus: '已归还',
      dormitoryStatus: '已退宿',
      certificateStatus: '已领取',
      completionTime: '2026-01-20 14:30:00'
    },
    completedAt: '2026-01-20 14:30:00',
    confirmedAt: '2026-01-20 15:00:00',
    printedAt: '2026-01-21 09:00:00',
    createTime: '2026-01-20 14:30:00',
    updateTime: '2026-01-21 09:00:00'
  },
  '1_100002': {
    id: 2,
    batchId: 1,
    studentId: 100002,
    completionNo: 'CPL2026011511000025678',
    templateId: 1,
    templateName: '标准办结单模板',
    status: 2,
    completionData: {
      studentName: '李四',
      studentNo: '2021001002',
      department: '计算机学院',
      major: '计算机科学',
      infoConfirmStatus: '已完成',
      financeStatus: '已缴清',
      libraryStatus: '已归还',
      dormitoryStatus: '已退宿',
      certificateStatus: '未领取',
      completionTime: '2026-01-20 16:00:00'
    },
    completedAt: '2026-01-20 16:00:00',
    confirmedAt: '2026-01-20 16:30:00',
    printedAt: null,
    createTime: '2026-01-20 16:00:00',
    updateTime: '2026-01-20 16:30:00'
  },
  '1_100003': {
    id: 3,
    batchId: 1,
    studentId: 100003,
    completionNo: 'CPL2026011811000039012',
    templateId: 1,
    templateName: '标准办结单模板',
    status: 1,
    completionData: {
      studentName: '王五',
      studentNo: '2021001003',
      department: '管理学院',
      major: '工商管理',
      infoConfirmStatus: '已完成',
      financeStatus: '有欠费',
      libraryStatus: '已归还',
      dormitoryStatus: '已退宿',
      certificateStatus: '未领取',
      completionTime: '2026-01-20 10:00:00'
    },
    completedAt: '2026-01-20 10:00:00',
    confirmedAt: null,
    printedAt: null,
    createTime: '2026-01-20 10:00:00',
    updateTime: '2026-01-20 10:00:00'
  }
}

// 办结单列表
let completionList: any[] = [
  { ...studentCompletions['1_100001'], studentNo: '2021001001', studentName: '张三', department: '计算机学院', major: '软件工程' },
  { ...studentCompletions['1_100002'], studentNo: '2021001002', studentName: '李四', department: '计算机学院', major: '计算机科学' },
  { ...studentCompletions['1_100003'], studentNo: '2021001003', studentName: '王五', department: '管理学院', major: '工商管理' }
]

export const completionMocks: MockMethod[] = [
  // 创建模板
  {
    url: '/api/v1/completion/templates',
    method: 'post',
    response: ({ body }) => {
      const newTemplate = {
        id: Date.now(),
        ...body,
        isDefault: body.isDefault ? 1 : 0,
        status: 1,
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
      }
      if (!templates[body.batchId]) {
        templates[body.batchId] = []
      }
      templates[body.batchId].push(newTemplate)
      return {
        code: 201,
        message: '创建成功',
        data: { id: newTemplate.id },
        timestamp: Date.now()
      }
    }
  },

  // 获取模板列表
  {
    url: '/api/v1/completion/templates/batch/:batchId',
    method: 'get',
    response: ({ params }) => {
      const batchId = Number(params.batchId)
      const list = templates[batchId] || []
      return {
        code: 200,
        message: '获取成功',
        data: list.map(t => ({ ...t, isDefault: t.isDefault === 1 })).sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0)),
        timestamp: Date.now()
      }
    }
  },

  // 更新模板
  {
    url: '/api/v1/completion/templates/:templateId',
    method: 'put',
    response: ({ params, body }) => {
      const templateId = Number(params.templateId)
      for (const batchId in templates) {
        const index = templates[batchId].findIndex(t => t.id === templateId)
        if (index !== -1) {
          templates[batchId][index] = {
            ...templates[batchId][index],
            ...body,
            isDefault: body.isDefault !== undefined ? (body.isDefault ? 1 : 0) : templates[batchId][index].isDefault,
            updateTime: new Date().toISOString()
          }
          return {
            code: 200,
            message: '更新成功',
            data: null,
            timestamp: Date.now()
          }
        }
      }
      return {
        code: 404,
        message: '模板不存在',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 删除模板
  {
    url: '/api/v1/completion/templates/:templateId',
    method: 'delete',
    response: ({ params }) => {
      const templateId = Number(params.templateId)
      for (const batchId in templates) {
        const index = templates[batchId].findIndex(t => t.id === templateId)
        if (index !== -1) {
          templates[batchId].splice(index, 1)
          return {
            code: 200,
            message: '删除成功',
            data: null,
            timestamp: Date.now()
          }
        }
      }
      return {
        code: 404,
        message: '模板不存在',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 生成办结单
  {
    url: '/api/v1/completion',
    method: 'post',
    response: ({ body }) => {
      const { batchId, studentId, templateId, completionData } = body
      const key = `${batchId}_${studentId}`
      const date = new Date()
      const completionNo = `CPL${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}${batchId}${studentId}${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`

      const completion = {
        id: Date.now(),
        batchId,
        studentId,
        completionNo,
        templateId: templateId || 1,
        templateName: '标准办结单模板',
        status: 1,
        completionData,
        completedAt: new Date().toISOString(),
        confirmedAt: null,
        printedAt: null,
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
      }

      studentCompletions[key] = completion

      // 更新列表
      const listIndex = completionList.findIndex(c => c.batchId === batchId && c.studentId === studentId)
      if (listIndex !== -1) {
        completionList[listIndex] = { ...completionList[listIndex], ...completion }
      } else {
        completionList.push({
          ...completion,
          studentNo: completionData.studentNo,
          studentName: completionData.studentName,
          department: completionData.department,
          major: completionData.major
        })
      }

      return {
        code: 201,
        message: '生成成功',
        data: { id: completion.id },
        timestamp: Date.now()
      }
    }
  },

  // 获取学生办结单
  {
    url: '/api/v1/completion/batch/:batchId/student/:studentId',
    method: 'get',
    response: (request: MockRequest) => {
      // 从 URL 中提取参数
      const url = request.url || ''
      const match = url.match(/\/batch\/(\d+)\/student\/(\d+)/)
      if (!match) {
        return { code: 400, message: '参数错误', data: null, timestamp: Date.now() }
      }
      const batchId = Number(match[1])
      const studentId = Number(match[2])
      const key = `${batchId}_${studentId}`
      const completion = studentCompletions[key]

      if (!completion) {
        return {
          code: 404,
          message: '办结单不存在',
          data: null,
          timestamp: Date.now()
        }
      }

      const statusText = ['未生成', '已生成', '已确认', '已打印'][completion.status]

      return {
        code: 200,
        message: '获取成功',
        data: { ...completion, statusText },
        timestamp: Date.now()
      }
    }
  },

  // 确认办结单
  {
    url: '/api/v1/completion/:completionId/confirm',
    method: 'post',
    response: ({ params }) => {
      const completionId = Number(params.completionId)
      for (const key in studentCompletions) {
        if (studentCompletions[key].id === completionId) {
          studentCompletions[key].status = 2
          studentCompletions[key].confirmedAt = new Date().toISOString()
          studentCompletions[key].updateTime = new Date().toISOString()

          // 更新列表
          const listItem = completionList.find(c => c.id === completionId)
          if (listItem) {
            listItem.status = 2
            listItem.confirmedAt = studentCompletions[key].confirmedAt
            listItem.updateTime = studentCompletions[key].updateTime
          }

          return {
            code: 200,
            message: '确认成功',
            data: null,
            timestamp: Date.now()
          }
        }
      }
      return {
        code: 404,
        message: '办结单不存在',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 记录打印
  {
    url: '/api/v1/completion/:completionId/print',
    method: 'post',
    response: ({ params }) => {
      const completionId = Number(params.completionId)
      for (const key in studentCompletions) {
        if (studentCompletions[key].id === completionId) {
          studentCompletions[key].status = 3
          studentCompletions[key].printedAt = new Date().toISOString()
          studentCompletions[key].updateTime = new Date().toISOString()

          // 更新列表
          const listItem = completionList.find(c => c.id === completionId)
          if (listItem) {
            listItem.status = 3
            listItem.printedAt = studentCompletions[key].printedAt
            listItem.updateTime = studentCompletions[key].updateTime
          }

          return {
            code: 200,
            message: '打印记录成功',
            data: null,
            timestamp: Date.now()
          }
        }
      }
      return {
        code: 404,
        message: '办结单不存在',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 获取办结单渲染内容
  {
    url: '/api/v1/completion/:completionId/content',
    method: 'get',
    response: ({ params }) => {
      const completionId = Number(params.completionId)
      let completion: unknown = null
      let template: unknown = null

      for (const key in studentCompletions) {
        if (studentCompletions[key].id === completionId) {
          completion = studentCompletions[key]
          break
        }
      }

      if (!completion) {
        return {
          code: 404,
          message: '办结单不存在',
          data: null,
          timestamp: Date.now()
        }
      }

      // 查找模板
      const batchTemplates = templates[completion.batchId] || []
      template = batchTemplates.find(t => t.id === completion.templateId) || batchTemplates[0]

      if (!template) {
        return {
          code: 404,
          message: '模板不存在',
          data: null,
          timestamp: Date.now()
        }
      }

      // 替换变量
      let content = template.content || ''
      const data = completion.completionData || {}
      content = content
        .replace(/\{\{studentName\}\}/g, data.studentName || '')
        .replace(/\{\{studentNo\}\}/g, data.studentNo || '')
        .replace(/\{\{department\}\}/g, data.department || '')
        .replace(/\{\{major\}\}/g, data.major || '')
        .replace(/\{\{infoConfirmStatus\}\}/g, data.infoConfirmStatus || '未完成')
        .replace(/\{\{financeStatus\}\}/g, data.financeStatus || '未完成')
        .replace(/\{\{libraryStatus\}\}/g, data.libraryStatus || '未完成')
        .replace(/\{\{dormitoryStatus\}\}/g, data.dormitoryStatus || '未完成')
        .replace(/\{\{certificateStatus\}\}/g, data.certificateStatus || '未完成')
        .replace(/\{\{completionTime\}\}/g, data.completionTime || new Date().toLocaleString())

      const fullContent = `${template.header || ''}<div class="completion-content">${content}</div>${template.footer || ''}`

      return {
        code: 200,
        message: '获取成功',
        data: { content: fullContent },
        timestamp: Date.now()
      }
    }
  },

  // 获取批次办结统计
  {
    url: '/api/v1/completion/batch/:batchId/statistics',
    method: 'get',
    response: ({ params }) => {
      const batchId = Number(params.batchId)
      const list = completionList.filter(c => c.batchId === batchId)
      const total = list.length
      const notGenerated = list.filter(c => c.status === 0).length
      const generated = list.filter(c => c.status === 1).length
      const confirmed = list.filter(c => c.status === 2).length
      const printed = list.filter(c => c.status === 3).length
      const completed = generated + confirmed + printed

      return {
        code: 200,
        message: '获取成功',
        data: {
          totalStudents: total,
          notGenerated,
          generated,
          confirmed,
          printed,
          completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
        },
        timestamp: Date.now()
      }
    }
  },

  // 获取办结单列表
  {
    url: '/api/v1/completion/batch/:batchId/list',
    method: 'get',
    response: ({ params, query }) => {
      const batchId = Number(params.batchId)
      const status = query.status !== undefined ? Number(query.status) : undefined
      const page = Number(query.page) || 1
      const size = Number(query.size) || 20

      let list = completionList.filter(c => c.batchId === batchId)
      if (status !== undefined) {
        list = list.filter(c => c.status === status)
      }

      const total = list.length
      const pages = Math.ceil(total / size)
      const start = (page - 1) * size
      const paginatedList = list.slice(start, start + size).map(c => ({
        ...c,
        statusText: ['未生成', '已生成', '已确认', '已打印'][c.status]
      }))

      return {
        code: 200,
        message: '获取成功',
        data: {
          list: paginatedList,
          pagination: { page, size, total, pages }
        },
        timestamp: Date.now()
      }
    }
  },

  // 获取状态选项
  {
    url: '/api/v1/completion/status-options',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: '获取成功',
        data: [
          { value: 0, label: '未生成' },
          { value: 1, label: '已生成' },
          { value: 2, label: '已确认' },
          { value: 3, label: '已打印' }
        ],
        timestamp: Date.now()
      }
    }
  }
]

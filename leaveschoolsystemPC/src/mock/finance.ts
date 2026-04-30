import type { MockMethod } from 'vite-plugin-mock'

// 缴费项目配置
const financeItems: Record<number, any[]> = {
  1: [
    { id: 1, batchId: 1, code: 'tuition', name: '学费', description: '学年学费', isRequired: 1, status: 1, sortOrder: 1 },
    { id: 2, batchId: 1, code: 'accommodation', name: '住宿费', description: '宿舍住宿费', isRequired: 1, status: 1, sortOrder: 2 },
    { id: 3, batchId: 1, code: 'library', name: '图书赔偿', description: '图书遗失或损坏赔偿', isRequired: 0, status: 1, sortOrder: 3 },
    { id: 4, batchId: 1, code: 'network', name: '网络费', description: '校园网络费用', isRequired: 0, status: 1, sortOrder: 4 },
    { id: 5, batchId: 1, code: 'other', name: '其他费用', description: '其他杂费', isRequired: 0, status: 1, sortOrder: 5 }
  ]
}

// 学生财务记录
const studentFinances: Record<string, any[]> = {
  '1_100001': [
    { id: 1, batchId: 1, studentId: 100001, itemId: 1, itemName: '学费', itemCode: 'tuition', amount: 5000, paidAmount: 5000, status: 2, payTime: '2026-01-10 10:00:00', payMethod: 'online', remark: '' },
    { id: 2, batchId: 1, studentId: 100001, itemId: 2, itemName: '住宿费', itemCode: 'accommodation', amount: 1200, paidAmount: 1200, status: 2, payTime: '2026-01-10 10:00:00', payMethod: 'online', remark: '' },
    { id: 3, batchId: 1, studentId: 100001, itemId: 3, itemName: '图书赔偿', itemCode: 'library', amount: 0, paidAmount: 0, status: 2, remark: '无欠费' },
    { id: 4, batchId: 1, studentId: 100001, itemId: 4, itemName: '网络费', itemCode: 'network', amount: 200, paidAmount: 200, status: 2, payTime: '2026-01-10 10:00:00', payMethod: 'online', remark: '' }
  ],
  '1_100002': [
    { id: 5, batchId: 1, studentId: 100002, itemId: 1, itemName: '学费', itemCode: 'tuition', amount: 5000, paidAmount: 5000, status: 2, payTime: '2026-01-12 14:30:00', payMethod: 'offline', remark: '' },
    { id: 6, batchId: 1, studentId: 100002, itemId: 2, itemName: '住宿费', itemCode: 'accommodation', amount: 1200, paidAmount: 0, status: 0, remark: '待缴纳' },
    { id: 7, batchId: 1, studentId: 100002, itemId: 3, itemName: '图书赔偿', itemCode: 'library', amount: 150, paidAmount: 0, status: 0, remark: '图书《数据库原理》遗失' },
    { id: 8, batchId: 1, studentId: 100002, itemId: 4, itemName: '网络费', itemCode: 'network', amount: 200, paidAmount: 0, status: 0, remark: '待缴纳' }
  ],
  '1_100003': [
    { id: 9, batchId: 1, studentId: 100003, itemId: 1, itemName: '学费', itemCode: 'tuition', amount: 5000, paidAmount: 5000, status: 2, payTime: '2026-01-15 09:20:00', payMethod: 'online', remark: '' },
    { id: 10, batchId: 1, studentId: 100003, itemId: 2, itemName: '住宿费', itemCode: 'accommodation', amount: 1200, paidAmount: 1200, status: 2, payTime: '2026-01-15 09:20:00', payMethod: 'online', remark: '' },
    { id: 11, batchId: 1, studentId: 100003, itemId: 3, itemName: '图书赔偿', itemCode: 'library', amount: 80, paidAmount: 0, status: 3, remark: '已免除' },
    { id: 12, batchId: 1, studentId: 100003, itemId: 4, itemName: '网络费', itemCode: 'network', amount: 200, paidAmount: 200, status: 2, payTime: '2026-01-15 09:20:00', payMethod: 'online', remark: '' }
  ]
}

// 缴费记录
const paymentLogs: FinancePaymentLog[] = [
  { id: 1, batchId: 1, studentId: 100001, itemId: 1, itemName: '学费', amount: 5000, payMethod: 'online', operator: '系统', remark: '在线支付', createTime: '2026-01-10 10:00:00' },
  { id: 2, batchId: 1, studentId: 100001, itemId: 2, itemName: '住宿费', amount: 1200, payMethod: 'online', operator: '系统', remark: '在线支付', createTime: '2026-01-10 10:00:00' },
  { id: 3, batchId: 1, studentId: 100002, itemId: 1, itemName: '学费', amount: 5000, payMethod: 'offline', operator: '财务处', remark: '现场缴费', createTime: '2026-01-12 14:30:00' },
  { id: 4, batchId: 1, studentId: 100003, itemName: '图书赔偿', itemId: 3, amount: 0, payMethod: 'waive', operator: '管理员', remark: '费用免除：特殊情况', createTime: '2026-01-16 10:00:00' }
]

export const financeMocks: MockMethod[] = [
  // 创建缴费项目
  {
    url: '/api/v1/finance/items',
    method: 'post',
    response: ({ body }) => {
      const newItem = {
        id: Date.now(),
        ...body,
        isRequired: body.isRequired !== false ? 1 : 0,
        status: 1,
        sortOrder: body.sortOrder || 0
      }
      if (!financeItems[body.batchId]) {
        financeItems[body.batchId] = []
      }
      financeItems[body.batchId].push(newItem)
      return {
        code: 201,
        message: '创建成功',
        data: { id: newItem.id },
        timestamp: Date.now()
      }
    }
  },

  // 获取缴费项目列表
  {
    url: '/api/v1/finance/items/batch/:batchId',
    method: 'get',
    response: ({ params, query }) => {
      const batchId = Number(params.batchId)
      const includeDisabled = query.includeDisabled === 'true'
      let items = financeItems[batchId] || []
      if (!includeDisabled) {
        items = items.filter(i => i.status === 1)
      }
      return {
        code: 200,
        message: '获取成功',
        data: items.map(i => ({ ...i, isRequired: i.isRequired === 1 })),
        timestamp: Date.now()
      }
    }
  },

  // 更新缴费项目
  {
    url: '/api/v1/finance/items/:itemId',
    method: 'put',
    response: ({ params, body }) => {
      const itemId = Number(params.itemId)
      for (const batchId in financeItems) {
        const index = financeItems[batchId].findIndex(i => i.id === itemId)
        if (index !== -1) {
          financeItems[batchId][index] = { ...financeItems[batchId][index], ...body, updateTime: new Date().toISOString() }
          return {
            code: 200,
            message: '更新成功',
            data: null,
            timestamp: Date.now()
          }
        }
      }
      return { code: 404, message: '项目不存在', data: null, timestamp: Date.now() }
    }
  },

  // 删除缴费项目
  {
    url: '/api/v1/finance/items/:itemId',
    method: 'delete',
    response: ({ params }) => {
      const itemId = Number(params.itemId)
      for (const batchId in financeItems) {
        const index = financeItems[batchId].findIndex(i => i.id === itemId)
        if (index !== -1) {
          financeItems[batchId].splice(index, 1)
          return {
            code: 200,
            message: '删除成功',
            data: null,
            timestamp: Date.now()
          }
        }
      }
      return { code: 404, message: '项目不存在', data: null, timestamp: Date.now() }
    }
  },

  // 获取学生财务记录
  {
    url: '/api/v1/finance/batch/:batchId/student/:studentId',
    method: 'get',
    response: ({ params }) => {
      const { batchId, studentId } = params
      const key = `${batchId}_${studentId}`
      const data = studentFinances[key] || []
      return {
        code: 200,
        message: '获取成功',
        data: data.map(d => ({ ...d, statusText: ['未缴', '部分缴', '已缴清', '已免除'][d.status] })),
        timestamp: Date.now()
      }
    }
  },

  // 获取学生财务汇总
  {
    url: '/api/v1/finance/batch/:batchId/student/:studentId/summary',
    method: 'get',
    response: ({ params }) => {
      const { batchId, studentId } = params
      const key = `${batchId}_${studentId}`
      const finances = studentFinances[key] || []
      const totalAmount = finances.reduce((sum, f) => sum + f.amount, 0)
      const totalPaid = finances.reduce((sum, f) => sum + f.paidAmount, 0)
      const totalUnpaid = totalAmount - totalPaid
      const unpaidCount = finances.filter(f => f.status === 0).length
      const status = totalUnpaid === 0 ? 2 : 0

      return {
        code: 200,
        message: '获取成功',
        data: {
          studentId: Number(studentId),
          studentName: '学生' + studentId,
          studentNo: '2021' + studentId,
          totalAmount,
          totalPaid,
          totalUnpaid,
          itemCount: finances.length,
          unpaidCount,
          status,
          statusText: ['未缴', '部分缴', '已缴清', '已免除'][status]
        },
        timestamp: Date.now()
      }
    }
  },

  // 初始化学生财务记录
  {
    url: '/api/v1/finance/init',
    method: 'post',
    response: ({ body }) => {
      // 模拟初始化操作
      return {
        code: 200,
        message: '初始化成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 缴费
  {
    url: '/api/v1/finance/batch/:batchId/student/:studentId/item/:itemId/pay',
    method: 'post',
    response: ({ params, body }) => {
      const { batchId, studentId, itemId } = params
      const key = `${batchId}_${studentId}`
      const finances = studentFinances[key] || []
      const finance = finances.find(f => f.itemId === Number(itemId))
      if (!finance) {
        return { code: 404, message: '财务记录不存在', data: null, timestamp: Date.now() }
      }
      finance.paidAmount += body.amount
      if (finance.paidAmount >= finance.amount) {
        finance.status = 2
      } else {
        finance.status = 1
      }
      finance.payTime = new Date().toISOString()
      finance.payMethod = body.payMethod || 'online'
      finance.payOrderNo = body.payOrderNo || 'ORDER' + Date.now()
      finance.remark = body.remark || finance.remark
      finance.updateTime = new Date().toISOString()

      // 添加日志
      paymentLogs.unshift({
        id: Date.now(),
        batchId: Number(batchId),
        studentId: Number(studentId),
        itemId: Number(itemId),
        itemName: finance.itemName,
        amount: body.amount,
        payMethod: body.payMethod || 'online',
        operator: '系统',
        remark: body.remark || '缴费',
        createTime: new Date().toISOString()
      })

      return {
        code: 200,
        message: '缴费成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 免除费用
  {
    url: '/api/v1/finance/batch/:batchId/student/:studentId/item/:itemId/waive',
    method: 'post',
    response: ({ params, body }) => {
      const { batchId, studentId, itemId } = params
      const key = `${batchId}_${studentId}`
      const finances = studentFinances[key] || []
      const finance = finances.find(f => f.itemId === Number(itemId))
      if (!finance) {
        return { code: 404, message: '财务记录不存在', data: null, timestamp: Date.now() }
      }
      finance.status = 3
      finance.remark = body.remark || '已免除'
      finance.updateTime = new Date().toISOString()

      // 添加日志
      paymentLogs.unshift({
        id: Date.now(),
        batchId: Number(batchId),
        studentId: Number(studentId),
        itemId: Number(itemId),
        itemName: finance.itemName,
        amount: 0,
        payMethod: 'waive',
        operator: '管理员',
        remark: '费用免除' + (body.remark ? ': ' + body.remark : ''),
        createTime: new Date().toISOString()
      })

      return {
        code: 200,
        message: '免除成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 获取批次财务统计
  {
    url: '/api/v1/finance/batch/:batchId/statistics',
    method: 'get',
    response: ({ params }) => {
      const batchId = Number(params.batchId)
      // 模拟统计数据
      return {
        code: 200,
        message: '获取成功',
        data: {
          totalStudents: 3500,
          clearedStudents: 2800,
          unclearedStudents: 700,
          totalAmount: 21000000,
          totalPaid: 16800000,
          totalUnpaid: 4200000,
          itemStats: [
            { itemId: 1, itemName: '学费', totalAmount: 17500000, paidAmount: 15000000, unpaidAmount: 2500000 },
            { itemId: 2, itemName: '住宿费', totalAmount: 4200000, paidAmount: 3780000, unpaidAmount: 420000 },
            { itemId: 3, itemName: '图书赔偿', totalAmount: 350000, paidAmount: 150000, unpaidAmount: 200000 },
            { itemId: 4, itemName: '网络费', totalAmount: 700000, paidAmount: 630000, unpaidAmount: 70000 },
            { itemId: 5, itemName: '其他费用', totalAmount: 0, paidAmount: 0, unpaidAmount: 0 }
          ]
        },
        timestamp: Date.now()
      }
    }
  },

  // 获取缴费记录日志
  {
    url: '/api/v1/finance/batch/:batchId/logs',
    method: 'get',
    response: ({ params, query }) => {
      const { batchId } = params
      const studentId = query.studentId ? Number(query.studentId) : null
      const limit = Number(query.limit) || 50

      let logs = paymentLogs.filter(l => l.batchId === Number(batchId))
      if (studentId) {
        logs = logs.filter(l => l.studentId === studentId)
      }

      return {
        code: 200,
        message: '获取成功',
        data: logs.slice(0, limit),
        timestamp: Date.now()
      }
    }
  },

  // 获取缴费状态选项
  {
    url: '/api/v1/finance/status-options',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: '获取成功',
        data: [
          { value: 0, label: '未缴' },
          { value: 1, label: '部分缴' },
          { value: 2, label: '已缴清' },
          { value: 3, label: '已免除' }
        ],
        timestamp: Date.now()
      }
    }
  }
]

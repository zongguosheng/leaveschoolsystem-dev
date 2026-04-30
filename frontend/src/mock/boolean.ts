import type { MockMethod } from 'vite-plugin-mock'

// 环节配置数据
const linkConfigs: Record<number, any[]> = {
  1: [
    { id: 1, batchId: 1, code: 'is_clearance', name: '是否清关', description: '海关清关状态', linkType: 1, dataSource: 'customs_system', isRequired: 1, sortOrder: 1, status: 1 },
    { id: 2, batchId: 1, code: 'is_tuition_paid', name: '是否缴清学费', description: '学费缴纳状态', linkType: 1, dataSource: 'finance_system', isRequired: 1, sortOrder: 2, status: 1 },
    { id: 3, batchId: 1, code: 'is_accommodation_paid', name: '是否缴清住宿费', description: '住宿费缴纳状态', linkType: 1, dataSource: 'finance_system', isRequired: 1, sortOrder: 3, status: 1 },
    { id: 4, batchId: 1, code: 'is_library_clear', name: '是否归还图书', description: '图书馆还书状态', linkType: 1, dataSource: 'library_system', isRequired: 1, sortOrder: 4, status: 1 },
    { id: 5, batchId: 1, code: 'is_network_clear', name: '是否结清网费', description: '网络费用结算状态', linkType: 1, dataSource: 'finance_system', isRequired: 0, sortOrder: 5, status: 1 },
    { id: 6, batchId: 1, code: 'is_dormitory_checkout', name: '是否退宿', description: '宿舍退宿状态', linkType: 1, dataSource: 'dormitory_system', isRequired: 1, sortOrder: 6, status: 1 },
    { id: 7, batchId: 1, code: 'is_insurance_clear', name: '是否结清保险费', description: '保险费用结算状态', linkType: 1, dataSource: 'finance_system', isRequired: 0, sortOrder: 7, status: 1 },
    { id: 8, batchId: 1, code: 'is_medical_clear', name: '是否结清医疗费', description: '医疗费用结算状态', linkType: 1, dataSource: 'finance_system', isRequired: 0, sortOrder: 8, status: 1 },
    { id: 9, batchId: 1, code: 'is_scholarship_return', name: '是否退还奖学金', description: '奖学金退还状态（挂科情况）', linkType: 2, dataSource: null, isRequired: 0, sortOrder: 9, status: 1 },
    { id: 10, batchId: 1, code: 'is_loan_clear', name: '是否结清助学贷款', description: '助学贷款结算状态', linkType: 2, dataSource: null, isRequired: 0, sortOrder: 10, status: 1 },
    { id: 11, batchId: 1, code: 'is_discipline_clear', name: '是否无违纪处分', description: '违纪处分状态', linkType: 1, dataSource: 'discipline_system', isRequired: 1, sortOrder: 11, status: 1 },
    { id: 12, batchId: 1, code: 'is_certificate_ready', name: '是否证书已准备', description: '毕业证书准备状态', linkType: 2, dataSource: null, isRequired: 1, sortOrder: 12, status: 1 }
  ]
}

// 学生环节状态数据
const studentStatuses: Record<string, any[]> = {
  '1_100001': [
    { id: 1, batchId: 1, studentId: 100001, linkId: 1, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 2, batchId: 1, studentId: 100001, linkId: 2, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 3, batchId: 1, studentId: 100001, linkId: 3, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 4, batchId: 1, studentId: 100001, linkId: 4, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 5, batchId: 1, studentId: 100001, linkId: 5, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 6, batchId: 1, studentId: 100001, linkId: 6, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 7, batchId: 1, studentId: 100001, linkId: 7, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 8, batchId: 1, studentId: 100001, linkId: 8, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 9, batchId: 1, studentId: 100001, linkId: 9, status: 1, autoResult: null, auditResult: 1, auditTime: '2026-01-15 10:00:00', auditor: '管理员', auditRemark: '无挂科' },
    { id: 10, batchId: 1, studentId: 100001, linkId: 10, status: 1, autoResult: null, auditResult: 1, auditTime: '2026-01-15 10:00:00', auditor: '管理员', auditRemark: '已结清' },
    { id: 11, batchId: 1, studentId: 100001, linkId: 11, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 12, batchId: 1, studentId: 100001, linkId: 12, status: 1, autoResult: null, auditResult: 1, auditTime: '2026-01-20 09:00:00', auditor: '教务处', auditRemark: '证书已准备' }
  ],
  '1_100002': [
    { id: 13, batchId: 1, studentId: 100002, linkId: 1, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 14, batchId: 1, studentId: 100002, linkId: 2, status: 2, autoResult: 0, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 15, batchId: 1, studentId: 100002, linkId: 3, status: 2, autoResult: 0, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 16, batchId: 1, studentId: 100002, linkId: 4, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 17, batchId: 1, studentId: 100002, linkId: 5, status: 2, autoResult: 0, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 18, batchId: 1, studentId: 100002, linkId: 6, status: 0, autoResult: null, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 19, batchId: 1, studentId: 100002, linkId: 7, status: 0, autoResult: null, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 20, batchId: 1, studentId: 100002, linkId: 8, status: 0, autoResult: null, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 21, batchId: 1, studentId: 100002, linkId: 9, status: 3, autoResult: null, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 22, batchId: 1, studentId: 100002, linkId: 10, status: 0, autoResult: null, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 23, batchId: 1, studentId: 100002, linkId: 11, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 24, batchId: 1, studentId: 100002, linkId: 12, status: 0, autoResult: null, auditResult: null, auditTime: null, auditor: null, auditRemark: null }
  ],
  '1_100003': [
    { id: 25, batchId: 1, studentId: 100003, linkId: 1, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 26, batchId: 1, studentId: 100003, linkId: 2, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 27, batchId: 1, studentId: 100003, linkId: 3, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 28, batchId: 1, studentId: 100003, linkId: 4, status: 2, autoResult: 0, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 29, batchId: 1, studentId: 100003, linkId: 5, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 30, batchId: 1, studentId: 100003, linkId: 6, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 31, batchId: 1, studentId: 100003, linkId: 7, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 32, batchId: 1, studentId: 100003, linkId: 8, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 33, batchId: 1, studentId: 100003, linkId: 9, status: 1, autoResult: null, auditResult: 1, auditTime: '2026-01-16 11:00:00', auditor: '管理员', auditRemark: '无挂科' },
    { id: 34, batchId: 1, studentId: 100003, linkId: 10, status: 1, autoResult: null, auditResult: 1, auditTime: '2026-01-16 11:00:00', auditor: '管理员', auditRemark: '已结清' },
    { id: 35, batchId: 1, studentId: 100003, linkId: 11, status: 1, autoResult: 1, auditResult: null, auditTime: null, auditor: null, auditRemark: null },
    { id: 36, batchId: 1, studentId: 100003, linkId: 12, status: 3, autoResult: null, auditResult: null, auditTime: null, auditor: null, auditRemark: null }
  ]
}

// 审核日志
const auditLogs: any[] = [
  { id: 1, batchId: 1, studentId: 100001, linkId: 9, action: 1, beforeStatus: 3, afterStatus: 1, operator: '管理员', remark: '无挂科', createTime: '2026-01-15 10:00:00' },
  { id: 2, batchId: 1, studentId: 100001, linkId: 10, action: 1, beforeStatus: 3, afterStatus: 1, operator: '管理员', remark: '已结清', createTime: '2026-01-15 10:00:00' },
  { id: 3, batchId: 1, studentId: 100001, linkId: 12, action: 1, beforeStatus: 3, afterStatus: 1, operator: '教务处', remark: '证书已准备', createTime: '2026-01-20 09:00:00' },
  { id: 4, batchId: 1, studentId: 100003, linkId: 4, action: 2, beforeStatus: 0, afterStatus: 2, operator: '图书馆', remark: '有图书未归还', createTime: '2026-01-16 10:00:00' },
  { id: 5, batchId: 1, studentId: 100003, linkId: 9, action: 1, beforeStatus: 3, afterStatus: 1, operator: '管理员', remark: '无挂科', createTime: '2026-01-16 11:00:00' },
  { id: 6, batchId: 1, studentId: 100003, linkId: 10, action: 1, beforeStatus: 3, afterStatus: 1, operator: '管理员', remark: '已结清', createTime: '2026-01-16 11:00:00' }
]

const statusText: Record<number, string> = { 0: '未检查', 1: '通过', 2: '不通过', 3: '待审核' }
const linkTypeText: Record<number, string> = { 1: '系统判断', 2: '人工审核' }
const actionText: Record<number, string> = { 1: '通过', 2: '驳回', 3: '重置' }

export const booleanMocks: MockMethod[] = [
  // 创建环节配置
  {
    url: '/api/v1/boolean/configs',
    method: 'post',
    response: ({ body }) => {
      const newConfig = {
        id: Date.now(),
        ...body,
        isRequired: body.isRequired !== false ? 1 : 0,
        status: 1,
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
      }
      if (!linkConfigs[body.batchId]) {
        linkConfigs[body.batchId] = []
      }
      linkConfigs[body.batchId].push(newConfig)
      return {
        code: 201,
        message: '创建成功',
        data: { id: newConfig.id },
        timestamp: Date.now()
      }
    }
  },

  // 获取环节配置列表
  {
    url: '/api/v1/boolean/configs/batch/:batchId',
    method: 'get',
    response: ({ params, query }) => {
      const batchId = Number(params.batchId)
      const includeDisabled = query.includeDisabled === 'true'
      let configs = linkConfigs[batchId] || []
      if (!includeDisabled) {
        configs = configs.filter(c => c.status === 1)
      }
      return {
        code: 200,
        message: '获取成功',
        data: configs.map(c => ({ ...c, isRequired: c.isRequired === 1, linkTypeText: linkTypeText[c.linkType] })),
        timestamp: Date.now()
      }
    }
  },

  // 更新环节配置
  {
    url: '/api/v1/boolean/configs/:linkId',
    method: 'put',
    response: ({ params, body }) => {
      const linkId = Number(params.linkId)
      for (const batchId in linkConfigs) {
        const index = linkConfigs[batchId].findIndex(c => c.id === linkId)
        if (index !== -1) {
          linkConfigs[batchId][index] = {
            ...linkConfigs[batchId][index],
            ...body,
            isRequired: body.isRequired !== undefined ? (body.isRequired ? 1 : 0) : linkConfigs[batchId][index].isRequired,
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
        message: '配置不存在',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 删除环节配置
  {
    url: '/api/v1/boolean/configs/:linkId',
    method: 'delete',
    response: ({ params }) => {
      const linkId = Number(params.linkId)
      for (const batchId in linkConfigs) {
        const index = linkConfigs[batchId].findIndex(c => c.id === linkId)
        if (index !== -1) {
          linkConfigs[batchId].splice(index, 1)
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
        message: '配置不存在',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 初始化学生环节状态
  {
    url: '/api/v1/boolean/batch/:batchId/init',
    method: 'post',
    response: ({ params, body }) => {
      const batchId = Number(params.batchId)
      const { studentIds } = body

      for (const studentId of studentIds) {
        const key = `${batchId}_${studentId}`
        if (!studentStatuses[key]) {
          const configs = linkConfigs[batchId] || []
          studentStatuses[key] = configs.map(config => ({
            id: Date.now() + Math.random(),
            batchId,
            studentId,
            linkId: config.id,
            status: 0,
            autoResult: null,
            auditResult: null,
            auditTime: null,
            auditor: null,
            auditRemark: null
          }))
        }
      }

      return {
        code: 200,
        message: '初始化成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 获取学生环节状态
  {
    url: '/api/v1/boolean/batch/:batchId/student/:studentId',
    method: 'get',
    response: ({ params }) => {
      const batchId = Number(params.batchId)
      const studentId = Number(params.studentId)
      const key = `${batchId}_${studentId}`
      const statuses = studentStatuses[key] || []

      const configs = linkConfigs[batchId] || []
      const data = statuses.map(s => {
        const config = configs.find(c => c.id === s.linkId)
        return {
          ...s,
          linkName: config?.name,
          linkCode: config?.code,
          linkType: config?.linkType,
          statusText: statusText[s.status],
          linkTypeText: linkTypeText[config?.linkType]
        }
      })

      return {
        code: 200,
        message: '获取成功',
        data,
        timestamp: Date.now()
      }
    }
  },

  // 更新系统判断结果
  {
    url: '/api/v1/boolean/batch/:batchId/student/:studentId/link/:linkId/auto',
    method: 'put',
    response: ({ params, body }) => {
      const batchId = Number(params.batchId)
      const studentId = Number(params.studentId)
      const linkId = Number(params.linkId)
      const { result } = body
      const key = `${batchId}_${studentId}`

      const statuses = studentStatuses[key]
      if (statuses) {
        const status = statuses.find(s => s.linkId === linkId)
        if (status) {
          status.status = result ? 1 : 2
          status.autoResult = result ? 1 : 0
          status.updateTime = new Date().toISOString()
        }
      }

      return {
        code: 200,
        message: '更新成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 人工审核
  {
    url: '/api/v1/boolean/batch/:batchId/student/:studentId/link/:linkId/audit',
    method: 'post',
    response: ({ params, body }) => {
      const batchId = Number(params.batchId)
      const studentId = Number(params.studentId)
      const linkId = Number(params.linkId)
      const { action, remark } = body
      const key = `${batchId}_${studentId}`

      const statuses = studentStatuses[key]
      if (statuses) {
        const status = statuses.find(s => s.linkId === linkId)
        if (status) {
          const beforeStatus = status.status
          let afterStatus = beforeStatus
          let auditResult = null

          if (action === 1) {
            afterStatus = 1
            auditResult = 1
          } else if (action === 2) {
            afterStatus = 2
            auditResult = 0
          } else if (action === 3) {
            afterStatus = 0
            auditResult = null
          }

          status.status = afterStatus
          status.auditResult = auditResult
          status.auditTime = new Date().toISOString()
          status.auditor = '管理员'
          status.auditRemark = remark
          status.updateTime = new Date().toISOString()

          // 记录日志
          auditLogs.push({
            id: Date.now(),
            batchId,
            studentId,
            linkId,
            action,
            beforeStatus,
            afterStatus,
            operator: '管理员',
            remark,
            createTime: new Date().toISOString()
          })
        }
      }

      return {
        code: 200,
        message: '审核成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 批量审核
  {
    url: '/api/v1/boolean/batch/:batchId/batch-audit',
    method: 'post',
    response: ({ params, body }) => {
      const batchId = Number(params.batchId)
      const { linkId, studentIds, action, remark } = body

      let success = 0
      for (const studentId of studentIds) {
        const key = `${batchId}_${studentId}`
        const statuses = studentStatuses[key]
        if (statuses) {
          const status = statuses.find(s => s.linkId === linkId)
          if (status) {
            const beforeStatus = status.status
            let afterStatus = beforeStatus
            let auditResult = null

            if (action === 1) {
              afterStatus = 1
              auditResult = 1
            } else if (action === 2) {
              afterStatus = 2
              auditResult = 0
            } else if (action === 3) {
              afterStatus = 0
              auditResult = null
            }

            status.status = afterStatus
            status.auditResult = auditResult
            status.auditTime = new Date().toISOString()
            status.auditor = '管理员'
            status.auditRemark = remark
            status.updateTime = new Date().toISOString()

            auditLogs.push({
              id: Date.now() + Math.random(),
              batchId,
              studentId,
              linkId,
              action,
              beforeStatus,
              afterStatus,
              operator: '管理员',
              remark,
              createTime: new Date().toISOString()
            })

            success++
          }
        }
      }

      return {
        code: 200,
        message: '批量审核完成',
        data: { success, failed: studentIds.length - success },
        timestamp: Date.now()
      }
    }
  },

  // 获取学生环节汇总
  {
    url: '/api/v1/boolean/batch/:batchId/student/:studentId/summary',
    method: 'get',
    response: ({ params }) => {
      const batchId = Number(params.batchId)
      const studentId = Number(params.studentId)
      const key = `${batchId}_${studentId}`
      const statuses = studentStatuses[key] || []

      const total = statuses.length
      const passed = statuses.filter(s => s.status === 1).length
      const rejected = statuses.filter(s => s.status === 2).length
      const pending = statuses.filter(s => s.status === 3).length
      const unchecked = statuses.filter(s => s.status === 0).length

      return {
        code: 200,
        message: '获取成功',
        data: {
          studentId,
          totalLinks: total,
          passedCount: passed,
          rejectedCount: rejected,
          pendingCount: pending,
          uncheckedCount: unchecked,
          completionRate: total > 0 ? Math.round((passed / total) * 100) : 0,
          overallStatus: rejected > 0 ? 2 : (passed === total && total > 0 ? 1 : 0),
          overallStatusText: rejected > 0 ? '不通过' : (passed === total && total > 0 ? '通过' : '未检查')
        },
        timestamp: Date.now()
      }
    }
  },

  // 获取批次统计
  {
    url: '/api/v1/boolean/batch/:batchId/statistics',
    method: 'get',
    response: ({ params }) => {
      const batchId = Number(params.batchId)
      const configs = linkConfigs[batchId] || []

      const linkStats = configs.map(config => {
        let passedCount = 0
        let rejectedCount = 0
        let pendingCount = 0
        let uncheckedCount = 0

        for (const key in studentStatuses) {
          const statuses = studentStatuses[key]
          const status = statuses.find(s => s.linkId === config.id)
          if (status) {
            if (status.status === 1) passedCount++
            else if (status.status === 2) rejectedCount++
            else if (status.status === 3) pendingCount++
            else uncheckedCount++
          }
        }

        return {
          linkId: config.id,
          linkName: config.name,
          passedCount,
          rejectedCount,
          pendingCount,
          uncheckedCount
        }
      })

      // 统计学生情况
      let allPassedStudents = 0
      let hasRejectedStudents = 0
      let pendingStudents = 0
      const students = new Set()

      for (const key in studentStatuses) {
        const [, studentId] = key.split('_')
        students.add(studentId)
        const statuses = studentStatuses[key]
        const hasRejected = statuses.some(s => s.status === 2)
        const hasPending = statuses.some(s => s.status === 3)
        const allPassed = statuses.every(s => s.status === 1) && statuses.length > 0

        if (hasRejected) hasRejectedStudents++
        else if (hasPending) pendingStudents++
        else if (allPassed) allPassedStudents++
      }

      return {
        code: 200,
        message: '获取成功',
        data: {
          totalStudents: students.size,
          allPassedStudents,
          hasRejectedStudents,
          pendingStudents,
          linkStats
        },
        timestamp: Date.now()
      }
    }
  },

  // 获取学生列表
  {
    url: '/api/v1/boolean/batch/:batchId/students',
    method: 'get',
    response: ({ params, query }) => {
      const batchId = Number(params.batchId)
      const status = query.status !== undefined ? Number(query.status) : undefined
      const linkId = query.linkId !== undefined ? Number(query.linkId) : undefined
      const page = Number(query.page) || 1
      const size = Number(query.size) || 20

      // 模拟学生数据
      const students = [
        { studentId: 100001, studentName: '张三', studentNo: '2021001001', department: '计算机学院', major: '软件工程' },
        { studentId: 100002, studentName: '李四', studentNo: '2021001002', department: '计算机学院', major: '计算机科学' },
        { studentId: 100003, studentName: '王五', studentNo: '2021001003', department: '管理学院', major: '工商管理' }
      ]

      const list = students.map(s => {
        const key = `${batchId}_${s.studentId}`
        const statuses = studentStatuses[key] || []
        const total = statuses.length
        const passed = statuses.filter(st => st.status === 1).length
        const rejected = statuses.filter(st => st.status === 2).length
        const pending = statuses.filter(st => st.status === 3).length
        const unchecked = statuses.filter(st => st.status === 0).length

        return {
          ...s,
          totalLinks: total,
          passedCount: passed,
          rejectedCount: rejected,
          pendingCount: pending,
          uncheckedCount: unchecked,
          completionRate: total > 0 ? Math.round((passed / total) * 100) : 0,
          overallStatus: rejected > 0 ? 2 : (passed === total && total > 0 ? 1 : 0),
          overallStatusText: rejected > 0 ? '不通过' : (passed === total && total > 0 ? '通过' : '未检查')
        }
      }).filter(s => {
        if (status !== undefined && linkId !== undefined) {
          const key = `${batchId}_${s.studentId}`
          const statuses = studentStatuses[key] || []
          const linkStatus = statuses.find(st => st.linkId === linkId)
          return linkStatus && linkStatus.status === status
        }
        return true
      })

      const total = list.length
      const pages = Math.ceil(total / size)
      const start = (page - 1) * size
      const paginatedList = list.slice(start, start + size)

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

  // 获取审核日志
  {
    url: '/api/v1/boolean/batch/:batchId/logs',
    method: 'get',
    response: ({ params, query }) => {
      const batchId = Number(params.batchId)
      const studentId = query.studentId !== undefined ? Number(query.studentId) : undefined
      const linkId = query.linkId !== undefined ? Number(query.linkId) : undefined
      const limit = Number(query.limit) || 50

      let logs = auditLogs.filter(l => l.batchId === batchId)
      if (studentId !== undefined) logs = logs.filter(l => l.studentId === studentId)
      if (linkId !== undefined) logs = logs.filter(l => l.linkId === linkId)

      logs = logs.slice(0, limit).map(l => ({
        ...l,
        actionText: actionText[l.action],
        beforeStatusText: l.beforeStatus !== undefined ? statusText[l.beforeStatus] : undefined,
        afterStatusText: l.afterStatus !== undefined ? statusText[l.afterStatus] : undefined
      }))

      return {
        code: 200,
        message: '获取成功',
        data: logs,
        timestamp: Date.now()
      }
    }
  },

  // 获取状态选项
  {
    url: '/api/v1/boolean/status-options',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: '获取成功',
        data: [
          { value: 0, label: '未检查' },
          { value: 1, label: '通过' },
          { value: 2, label: '不通过' },
          { value: 3, label: '待审核' }
        ],
        timestamp: Date.now()
      }
    }
  },

  // 获取环节类型选项
  {
    url: '/api/v1/boolean/link-type-options',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: '获取成功',
        data: [
          { value: 1, label: '系统判断' },
          { value: 2, label: '人工审核' }
        ],
        timestamp: Date.now()
      }
    }
  }
]

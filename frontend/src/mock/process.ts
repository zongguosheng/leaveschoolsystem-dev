import type { MockMethod } from 'vite-plugin-mock'

// Mock data store
const processConfigs = [
  {
    id: 1,
    batchId: 1,
    name: '本科生离校流程',
    studentType: 'undergraduate',
    description: '适用于本科毕业生的离校流程',
    status: 1,
    configStatus: 1,
    createdAt: '2024-01-15 10:00:00',
    updatedAt: '2024-01-20 15:30:00'
  },
  {
    id: 2,
    batchId: 1,
    name: '研究生离校流程',
    studentType: 'postgraduate',
    description: '适用于硕士、博士研究生的离校流程',
    status: 1,
    configStatus: 0,
    createdAt: '2024-01-16 09:00:00',
    updatedAt: '2024-01-16 09:00:00'
  },
  {
    id: 3,
    batchId: 2,
    name: '专科生离校流程',
    studentType: 'junior',
    description: '适用于专科毕业生的离校流程',
    status: 1,
    configStatus: 2,
    createdAt: '2024-01-10 08:00:00',
    updatedAt: '2024-01-25 16:00:00'
  }
]

const nodeSettings = [
  { id: 1, nodeCode: 'finance', batchId: 1, handleType: 2, description: '财务清算节点' },
  { id: 2, nodeCode: 'library', batchId: 1, handleType: 2, description: '图书馆还书节点' },
  { id: 3, nodeCode: 'dormitory', batchId: 1, handleType: 3, description: '退寝办理节点' },
  { id: 4, nodeCode: 'certificate', batchId: null, handleType: 3, description: '证书领取' }
]

export const processMocks: MockMethod[] = [
  // 获取流程配置
  {
    url: '/api/v1/process/config',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: 'success',
        data: [
          {
            id: 1,
            name: '本科生离校流程',
            studentType: 'undergraduate',
            status: 1,
            groups: [
              {
                id: 'g1',
                name: '基础确认',
                order: 1,
                nodes: [
                  { id: 'n1', code: 'info_confirm', name: '信息确认', isRequired: true, icon: 'User' },
                  { id: 'n2', code: 'data_verify', name: '资料核对', isRequired: true, icon: 'Document' }
                ]
              },
              {
                id: 'g2',
                name: '清算办理',
                order: 2,
                nodes: [
                  { id: 'n3', code: 'finance', name: '财务清算', isRequired: true, icon: 'Money' },
                  { id: 'n4', code: 'library', name: '图书馆', isRequired: true, icon: 'Reading' },
                  { id: 'n5', code: 'dormitory', name: '退寝办理', isRequired: true, icon: 'House' }
                ]
              },
              {
                id: 'g3',
                name: '最终办理',
                order: 3,
                nodes: [
                  { id: 'n6', code: 'certificate', name: '证书领取', isRequired: true, icon: 'DocumentChecked' },
                  { id: 'n7', code: 'completion', name: '离校办结', isRequired: true, icon: 'CircleCheck' }
                ]
              }
            ]
          },
          {
            id: 2,
            name: '研究生离校流程',
            studentType: 'postgraduate',
            status: 1,
            groups: [
              {
                id: 'g4',
                name: '导师确认',
                order: 1,
                nodes: [
                  { id: 'n8', code: 'advisor_confirm', name: '导师确认', isRequired: true, icon: 'UserFilled' }
                ]
              },
              {
                id: 'g5',
                name: '基础确认',
                order: 2,
                nodes: [
                  { id: 'n9', code: 'info_confirm', name: '信息确认', isRequired: true, icon: 'User' }
                ]
              },
              {
                id: 'g6',
                name: '清算办理',
                order: 3,
                nodes: [
                  { id: 'n10', code: 'finance', name: '财务清算', isRequired: true, icon: 'Money' },
                  { id: 'n11', code: 'lab', name: '实验室清算', isRequired: true, icon: 'OfficeBuilding' },
                  { id: 'n12', code: 'library', name: '图书馆', isRequired: true, icon: 'Reading' },
                  { id: 'n13', code: 'dormitory', name: '退寝办理', isRequired: true, icon: 'House' }
                ]
              }
            ]
          }
        ],
        timestamp: Date.now()
      }
    }
  },

  // 保存流程配置
  {
    url: '/api/v1/process/config',
    method: 'post',
    response: ({ body }) => {
      return {
        code: 200,
        message: '保存成功',
        data: {
          id: Date.now(),
          ...body
        },
        timestamp: Date.now()
      }
    }
  },

  // ==================== 新的流程配置管理 API ====================

  // 获取流程配置列表
  {
    url: '/api/v1/process/configs/list',
    method: 'get',
    response: ({ query }) => {
      const { batchId } = query
      let list = processConfigs
      if (batchId) {
        list = list.filter(c => c.batchId === Number(batchId))
      }
      return {
        code: 200,
        message: '获取成功',
        data: { list },
        timestamp: Date.now()
      }
    }
  },

  // 获取单个流程配置
  {
    url: '/api/v1/process/configs/:id',
    method: 'get',
    response: ({ query }) => {
      const id = Number(query.id)
      const config = processConfigs.find(c => c.id === id)
      if (!config) {
        return { code: 404, message: '配置不存在', data: null }
      }
      return {
        code: 200,
        message: '获取成功',
        data: config,
        timestamp: Date.now()
      }
    }
  },

  // 创建流程配置
  {
    url: '/api/v1/process/configs',
    method: 'post',
    response: ({ body }) => {
      const newConfig = {
        id: Date.now(),
        ...body,
        status: 1,
        configStatus: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      processConfigs.push(newConfig)
      return {
        code: 201,
        message: '创建成功',
        data: { id: newConfig.id },
        timestamp: Date.now()
      }
    }
  },

  // 更新流程配置
  {
    url: '/api/v1/process/configs/:id',
    method: 'put',
    response: ({ body, query }) => {
      const id = Number(query.id)
      const index = processConfigs.findIndex(c => c.id === id)
      if (index === -1) {
        return { code: 404, message: '配置不存在', data: null }
      }
      processConfigs[index] = { ...processConfigs[index], ...body, updatedAt: new Date().toISOString() }
      return {
        code: 200,
        message: '更新成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 删除流程配置
  {
    url: '/api/v1/process/configs/:id',
    method: 'delete',
    response: ({ query }) => {
      const id = Number(query.id)
      const index = processConfigs.findIndex(c => c.id === id)
      if (index === -1) {
        return { code: 404, message: '配置不存在', data: null }
      }
      processConfigs.splice(index, 1)
      return {
        code: 200,
        message: '删除成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 发布流程配置
  {
    url: '/api/v1/process/configs/:id/publish',
    method: 'post',
    response: ({ query }) => {
      const id = Number(query.id)
      const config = processConfigs.find(c => c.id === id)
      if (!config) {
        return { code: 404, message: '配置不存在', data: null }
      }
      config.configStatus = 1
      config.updatedAt = new Date().toISOString()
      return {
        code: 200,
        message: '发布成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 归档流程配置
  {
    url: '/api/v1/process/configs/:id/archive',
    method: 'post',
    response: ({ query }) => {
      const id = Number(query.id)
      const config = processConfigs.find(c => c.id === id)
      if (!config) {
        return { code: 404, message: '配置不存在', data: null }
      }
      config.configStatus = 2
      config.updatedAt = new Date().toISOString()
      return {
        code: 200,
        message: '归档成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 获取配置状态选项
  {
    url: '/api/v1/process/configs/status-options',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: '获取成功',
        data: [
          { value: 0, label: '草稿' },
          { value: 1, label: '已发布' },
          { value: 2, label: '已归档' }
        ],
        timestamp: Date.now()
      }
    }
  },

  // 获取节点代码选项
  {
    url: '/api/v1/process/node-code-options',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: '获取成功',
        data: [
          { value: 'info_confirm', label: '信息确认' },
          { value: 'finance', label: '财务清算' },
          { value: 'library', label: '图书馆' },
          { value: 'dormitory', label: '退寝办理' },
          { value: 'certificate', label: '证书领取' },
          { value: 'completion', label: '离校办结' },
          { value: 'advisor_confirm', label: '导师确认' },
          { value: 'lab', label: '实验室清算' }
        ],
        timestamp: Date.now()
      }
    }
  },

  // 获取节点设置列表
  {
    url: '/api/v1/process/node-settings',
    method: 'get',
    response: ({ query }) => {
      const { batchId } = query
      let list = nodeSettings
      if (batchId) {
        list = list.filter(s => s.batchId === Number(batchId) || s.batchId === null)
      }
      return {
        code: 200,
        message: '获取成功',
        data: list,
        timestamp: Date.now()
      }
    }
  },

  // 保存节点设置
  {
    url: '/api/v1/process/node-settings',
    method: 'post',
    response: ({ body }) => {
      const { nodeCode, batchId, handleType, description } = body
      const existingIndex = nodeSettings.findIndex(
        s => s.nodeCode === nodeCode && s.batchId === (batchId || null)
      )
      if (existingIndex >= 0) {
        nodeSettings[existingIndex] = {
          ...nodeSettings[existingIndex],
          handleType,
          description
        }
        return {
          code: 200,
          message: '更新成功',
          data: { id: nodeSettings[existingIndex].id },
          timestamp: Date.now()
        }
      }
      const newSetting = {
        id: Date.now(),
        nodeCode,
        batchId: batchId || null,
        handleType,
        description
      }
      nodeSettings.push(newSetting)
      return {
        code: 200,
        message: '保存成功',
        data: { id: newSetting.id },
        timestamp: Date.now()
      }
    }
  },

  // 删除节点设置
  {
    url: '/api/v1/process/node-settings/:id',
    method: 'delete',
    response: ({ query }) => {
      const id = Number(query.id)
      const index = nodeSettings.findIndex(s => s.id === id)
      if (index === -1) {
        return { code: 404, message: '设置不存在', data: null }
      }
      nodeSettings.splice(index, 1)
      return {
        code: 200,
        message: '删除成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 获取办理方式选项
  {
    url: '/api/v1/process/handle-type-options',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: '获取成功',
        data: [
          { value: 1, label: '自动' },
          { value: 2, label: '学生自办' },
          { value: 3, label: '教师办理' }
        ],
        timestamp: Date.now()
      }
    }
  }
]

import type { MockMethod } from 'vite-plugin-mock'
import type { ProcessConfig, ProcessGroup, ProcessNode } from '@/types/process-engine'

// Mock 请求类型
interface MockRequest {
  url?: string
  query?: Record<string, unknown>
  body?: Record<string, unknown>
  params?: Record<string, string>
}

// 学生流程状态内存存储
const studentProcessStatusMap: Record<string, unknown> = {}

// ==================== 静态数据导出供组件使用 ====================

// 流程配置静态数据
const processConfigs = [
  {
    id: 1,
    batchId: 1,
    name: '本科生离校流程',
    studentType: 'undergraduate',
    description: '适用于本科毕业生的离校流程，包含信息确认、部门清算、证书领取等环节',
    status: 1,
    groupCount: 3,
    nodeCount: 7,
    createTime: '2024-01-15 10:00:00',
    updateTime: '2024-01-20 15:30:00'
  },
  {
    id: 2,
    batchId: 1,
    name: '研究生离校流程',
    studentType: 'postgraduate',
    description: '适用于硕士、博士研究生的离校流程，包含导师确认、实验室清算等额外环节',
    status: 1,
    groupCount: 4,
    nodeCount: 10,
    createTime: '2024-01-16 09:00:00',
    updateTime: '2024-01-18 14:20:00'
  },
  {
    id: 3,
    batchId: 1,
    name: '博士生离校流程',
    studentType: 'doctor',
    description: '适用于博士毕业生的离校流程',
    status: 0,
    groupCount: 4,
    nodeCount: 12,
    createTime: '2024-01-10 08:00:00',
    updateTime: '2024-01-25 16:00:00'
  }
]

// 流程配置详情数据
const processConfigDetails: Record<number, { config: ProcessConfig; groups: ProcessGroup[] }> = {
  1: {
    id: 1,
    batchId: 1,
    name: '本科生离校流程',
    studentType: 'undergraduate',
    description: '适用于本科毕业生的离校流程，包含信息确认、部门清算、证书领取等环节',
    status: 1,
    groups: [
      {
        id: 1,
        configId: 1,
        name: '基础确认',
        order: 1,
        description: '学生基础信息确认',
        nodes: [
          { id: 1, groupId: 1, nodeCode: 'info_confirm', name: '信息确认', description: '确认个人基本信息', icon: 'User', isRequired: true, order: 1, moduleType: 'info' },
          { id: 2, groupId: 1, nodeCode: 'doc_verify', name: '资料核对', description: '核对离校所需资料', icon: 'Document', isRequired: false, order: 2, moduleType: 'boolean' }
        ]
      },
      {
        id: 2,
        configId: 1,
        name: '部门清算',
        order: 2,
        description: '各部门费用及物品清算',
        nodes: [
          { id: 3, groupId: 2, nodeCode: 'finance', name: '财务清算', description: '查询并结清所有费用', icon: 'Money', isRequired: true, order: 1, moduleType: 'finance' },
          { id: 4, groupId: 2, nodeCode: 'library', name: '图书馆', description: '归还图书并结清欠款', icon: 'Reading', isRequired: true, order: 2, moduleType: 'boolean' },
          { id: 5, groupId: 2, nodeCode: 'dorm_checkout', name: '退寝办理', description: '办理宿舍退宿手续', icon: 'House', isRequired: true, order: 3, moduleType: 'checkout' },
          { id: 6, groupId: 2, nodeCode: 'dorm', name: '宿舍清算', description: '结清宿舍相关费用', icon: 'Money', isRequired: true, order: 4, moduleType: 'boolean' }
        ]
      },
      {
        id: 3,
        configId: 1,
        name: '最终办理',
        order: 3,
        description: '离校最终手续',
        nodes: [
          { id: 7, groupId: 3, nodeCode: 'certificate', name: '证书领取', description: '领取毕业证书和学位证书', icon: 'DocumentChecked', isRequired: true, order: 1, moduleType: 'certificate' },
          { id: 8, groupId: 3, nodeCode: 'final_exit', name: '离校办结', description: '生成离校办结单', icon: 'CircleCheck', isRequired: true, order: 2, moduleType: 'completion' }
        ]
      }
    ]
  },
  2: {
    id: 2,
    batchId: 1,
    name: '研究生离校流程',
    studentType: 'postgraduate',
    description: '适用于硕士、博士研究生的离校流程',
    status: 1,
    groups: [
      {
        id: 4,
        configId: 2,
        name: '导师确认',
        order: 1,
        description: '导师审核确认',
        nodes: [
          { id: 9, groupId: 4, nodeCode: 'advisor_confirm', name: '导师确认', description: '导师审核学生离校申请', icon: 'UserFilled', isRequired: true, order: 1, moduleType: 'boolean' }
        ]
      },
      {
        id: 5,
        configId: 2,
        name: '基础确认',
        order: 2,
        description: '学生基础信息确认',
        nodes: [
          { id: 10, groupId: 5, nodeCode: 'info_confirm', name: '信息确认', description: '确认个人基本信息', icon: 'User', isRequired: true, order: 1, moduleType: 'info' }
        ]
      },
      {
        id: 6,
        configId: 2,
        name: '部门清算',
        order: 3,
        description: '各部门费用及物品清算',
        nodes: [
          { id: 11, groupId: 6, nodeCode: 'finance', name: '财务清算', description: '查询并结清所有费用', icon: 'Money', isRequired: true, order: 1, moduleType: 'finance' },
          { id: 12, groupId: 6, nodeCode: 'lab', name: '实验室清算', description: '实验室物品归还', icon: 'OfficeBuilding', isRequired: true, order: 2, moduleType: 'boolean' },
          { id: 13, groupId: 6, nodeCode: 'library', name: '图书馆', description: '归还图书并结清欠款', icon: 'Reading', isRequired: true, order: 3, moduleType: 'boolean' },
          { id: 14, groupId: 6, nodeCode: 'dorm_checkout', name: '退寝办理', description: '办理宿舍退宿手续', icon: 'House', isRequired: true, order: 4, moduleType: 'checkout' }
        ]
      },
      {
        id: 7,
        configId: 2,
        name: '最终办理',
        order: 4,
        description: '离校最终手续',
        nodes: [
          { id: 15, groupId: 7, nodeCode: 'certificate', name: '证书领取', description: '领取毕业证书和学位证书', icon: 'DocumentChecked', isRequired: true, order: 1, moduleType: 'certificate' },
          { id: 16, groupId: 7, nodeCode: 'final_exit', name: '离校办结', description: '生成离校办结单', icon: 'CircleCheck', isRequired: true, order: 2, moduleType: 'completion' }
        ]
      }
    ]
  },
  3: {
    id: 3,
    batchId: 1,
    name: '博士生离校流程',
    studentType: 'doctor',
    description: '适用于博士毕业生的离校流程',
    status: 0,
    groups: [
      {
        id: 8,
        configId: 3,
        name: '导师确认',
        order: 1,
        nodes: [
          { id: 17, groupId: 8, nodeCode: 'advisor_confirm', name: '导师确认', description: '导师审核', icon: 'UserFilled', isRequired: true, order: 1, moduleType: 'boolean' },
          { id: 18, groupId: 8, nodeCode: 'thesis', name: '论文提交', description: '提交学位论文', icon: 'Document', isRequired: true, order: 2, moduleType: 'boolean' }
        ]
      },
      {
        id: 9,
        configId: 3,
        name: '基础确认',
        order: 2,
        nodes: [
          { id: 19, groupId: 9, nodeCode: 'info_confirm', name: '信息确认', description: '确认个人信息', icon: 'User', isRequired: true, order: 1, moduleType: 'info' }
        ]
      },
      {
        id: 10,
        configId: 3,
        name: '部门清算',
        order: 3,
        nodes: [
          { id: 20, groupId: 10, nodeCode: 'finance', name: '财务清算', description: '财务结算', icon: 'Money', isRequired: true, order: 1, moduleType: 'finance' },
          { id: 21, groupId: 10, nodeCode: 'lab', name: '实验室清算', description: '实验室物品归还', icon: 'OfficeBuilding', isRequired: true, order: 2, moduleType: 'boolean' },
          { id: 22, groupId: 10, nodeCode: 'library', name: '图书馆', description: '图书归还', icon: 'Reading', isRequired: true, order: 3, moduleType: 'boolean' },
          { id: 23, groupId: 10, nodeCode: 'dorm_checkout', name: '退寝办理', description: '退宿办理', icon: 'House', isRequired: true, order: 4, moduleType: 'checkout' }
        ]
      },
      {
        id: 11,
        configId: 3,
        name: '最终办理',
        order: 4,
        nodes: [
          { id: 24, groupId: 11, nodeCode: 'certificate', name: '证书领取', description: '领取证书', icon: 'DocumentChecked', isRequired: true, order: 1, moduleType: 'certificate' },
          { id: 25, groupId: 11, nodeCode: 'final_exit', name: '离校办结', description: '离校办结', icon: 'CircleCheck', isRequired: true, order: 2, moduleType: 'completion' }
        ]
      }
    ]
  }
}

// 节点状态类型
interface NodeStatus {
  nodeId: number
  nodeCode: string
  name: string
  isRequired: boolean
  status: number
  statusText: string
  canProcess: boolean
  startedAt?: string
  completedAt?: string
  remark?: string
}

// 组状态类型
interface GroupStatus {
  groupId: number
  groupName: string
  order: number
  status: number
  statusText: string
  completedCount: number
  totalCount: number
  canProcess: boolean
  lockedReason?: string
  nodes: NodeStatus[]
}

// 学生流程状态类型
interface StudentProcessStatus {
  studentId: number
  batchId: number
  configId: number
  overallStatus: number
  overallStatusText: string
  currentGroupId: number | null
  groups: GroupStatus[]
}

// 内存存储（用于模拟增删改）
let processConfigsStore = [...processConfigs]

// 生成学生流程状态
function generateStudentProcessStatus(studentId: number, batchId: number, configId: number) {
  const config = processConfigDetails[configId]
  if (!config) return null

  const groups = config.groups.map((group: ProcessGroup, groupIndex: number) => {
    const isFirstGroup = groupIndex === 0
    const groupStatus = isFirstGroup ? 1 : 0 // 第一组默认可办理，其他锁定
    const groupStatusText = isFirstGroup ? '可办理' : '锁定'

    const nodes = group.nodes?.map((node: ProcessNode) => ({
      nodeId: node.id,
      nodeCode: node.nodeCode,
      name: node.name,
      isRequired: node.isRequired,
      status: 0, // 未开始
      statusText: '未开始',
      canProcess: isFirstGroup, // 第一组的节点默认可办理
      startedAt: undefined,
      completedAt: undefined
    }))

    return {
      groupId: group.id,
      groupName: group.name,
      order: group.order,
      status: groupStatus,
      statusText: groupStatusText,
      completedCount: 0,
      totalCount: nodes.length,
      canProcess: isFirstGroup,
      lockedReason: isFirstGroup ? undefined : '请先完成前面的分组',
      nodes
    }
  })

  return {
    studentId,
    batchId,
    configId,
    overallStatus: 0, // 未开始
    currentGroupId: groups[0]?.groupId || null,
    groups
  }
}

const nodeSettings = [
  { id: 1, nodeCode: 'finance', batchId: 1, handleType: 2, description: '财务清算节点' },
  { id: 2, nodeCode: 'library', batchId: 1, handleType: 2, description: '图书馆还书节点' },
  { id: 3, nodeCode: 'dormitory', batchId: 1, handleType: 3, description: '退寝办理节点' },
  { id: 4, nodeCode: 'certificate', batchId: null, handleType: 3, description: '证书领取' }
]

// 辅助函数：模拟异步延迟
const mockDelay = <T>(data: T, delay = 300): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(data), delay))

// 获取流程配置列表（静态数据函数）
export function getProcessConfigsStatic(params: {
  batchId?: number
  studentType?: string
  page?: number
  size?: number
}) {
  const { batchId, studentType, page = 1, size = 20 } = params
  let list = [...processConfigsStore]
  if (batchId) {
    list = list.filter((c) => c.batchId === Number(batchId))
  }
  if (studentType) {
    list = list.filter((c) => c.studentType === studentType)
  }
  return {
    list,
    total: list.length,
    page: Number(page),
    size: Number(size)
  }
}

// 获取单个流程配置详情（静态数据函数）
export function getProcessConfigByIdStatic(id: number) {
  return processConfigDetails[id] || null
}

// 创建流程配置（静态数据函数）
export function createProcessConfigStatic(data: ProcessConfig & { groups?: ProcessGroup[] }) {
  const newConfig = {
    id: Date.now(),
    ...data,
    status: 1,
    groupCount: data.groups?.length || 0,
    nodeCount: data.groups?.reduce((sum: number, g: ProcessGroup) => sum + (g.nodes?.length || 0), 0) || 0,
    createTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
    updateTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
  }
  processConfigsStore.push(newConfig)
  // 同时保存详情
  processConfigDetails[newConfig.id] = {
    ...newConfig,
    groups: data.groups || []
  }
  return { id: newConfig.id }
}

// 更新流程配置（静态数据函数）
export function updateProcessConfigStatic(id: number, data: Partial<ProcessConfig> & { groups?: ProcessGroup[] }) {
  const index = processConfigsStore.findIndex((c) => c.id === id)
  if (index === -1) return null
  processConfigsStore[index] = {
    ...processConfigsStore[index],
    ...data,
    groupCount: data.groups?.length || processConfigsStore[index].groupCount,
    nodeCount: data.groups?.reduce((sum: number, g: ProcessGroup) => sum + (g.nodes?.length || 0), 0) || processConfigsStore[index].nodeCount,
    updateTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
  }
  // 更新详情
  if (data.groups) {
    processConfigDetails[id] = {
      ...processConfigsStore[index],
      groups: data.groups
    }
  }
  return true
}

// 删除流程配置（静态数据函数）
export function deleteProcessConfigStatic(id: number) {
  const index = processConfigsStore.findIndex((c) => c.id === id)
  if (index === -1) return null
  processConfigsStore.splice(index, 1)
  delete processConfigDetails[id]
  return true
}

// ==================== Mock API 定义 ====================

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
    url: '/api/v1/process/configs',
    method: 'get',
    response: ({ query }) => {
      const { batchId, studentType, page = 1, size = 20 } = query
      let list = [...processConfigs]
      if (batchId) {
        list = list.filter(c => c.batchId === Number(batchId))
      }
      if (studentType) {
        list = list.filter(c => c.studentType === studentType)
      }
      return {
        code: 200,
        message: '获取成功',
        data: {
          list,
          total: list.length,
          page: Number(page),
          size: Number(size)
        },
        timestamp: Date.now()
      }
    }
  },

  // 获取单个流程配置详情
  {
    url: '/api/v1/process/configs/:id',
    method: 'get',
    response: (request: MockRequest) => {
      // 从 URL 路径中提取 id
      const url = request.url
      const match = url.match(/\/api\/v1\/process\/configs\/(\d+)/)
      const id = match ? Number(match[1]) : 0
      const config = processConfigDetails[id]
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

export const studentProcessMocks: MockMethod[] = [
  // 获取学生流程状态
  {
    url: '/api/v1/process/student/:studentId/status',
    method: 'get',
    response: (request: MockRequest) => {
      // 从 URL 中提取 studentId
      const url = request.url || ''
      const match = url.match(/\/student\/(\d+)\/status/)
      const studentId = match ? Number(match[1]) : 0
      const batchId = Number(request.query?.batchId) || 1
      const key = `${studentId}_${batchId}`

      // 如果未初始化，返回404
      if (!studentProcessStatusMap[key]) {
        return {
          code: 404,
          message: '学生流程未初始化',
          data: null
        }
      }

      return {
        code: 200,
        message: 'success',
        data: studentProcessStatusMap[key]
      }
    }
  },

  // 初始化学生流程
  {
    url: '/api/v1/process/init',
    method: 'post',
    response: ({ body }) => {
      const { studentId, batchId, studentType } = body
      const key = `${studentId}_${batchId}`
      const configId = studentType === 'undergraduate' ? 1 : 2

      const status = generateStudentProcessStatus(studentId, batchId, configId)
      if (!status) {
        return {
          code: 404,
          message: '流程配置不存在',
          data: null
        }
      }

      studentProcessStatusMap[key] = status

      return {
        code: 200,
        message: '流程初始化成功',
        data: null
      }
    }
  },

  // 开始办理节点
  {
    url: '/api/v1/process/nodes/:nodeId/start',
    method: 'post',
    response: (request: MockRequest) => {
      const url = request.url || ''
      const match = url.match(/\/nodes\/(\d+)\/start/)
      const nodeId = match ? Number(match[1]) : 0
      const { studentId, batchId } = request.body
      const key = `${studentId}_${batchId}`

      if (!studentProcessStatusMap[key]) {
        return { code: 404, message: '学生流程未初始化', data: null }
      }

      const status = studentProcessStatusMap[key]
      let found = false

      for (const group of status.groups) {
        for (const node of group.nodes) {
          if (node.nodeId === nodeId) {
            if (node.status !== 0) {
              return { code: 400, message: '节点无法开始办理，可能已被办理', data: null }
            }
            node.status = 1
            node.statusText = '进行中'
            node.startedAt = new Date().toISOString()
            found = true
            status.overallStatus = 1
            break
          }
        }
        if (found) break
      }

      if (!found) return { code: 404, message: '节点不存在', data: null }
      return { code: 200, message: '已开始办理', data: null }
    }
  },

  // 完成节点
  {
    url: '/api/v1/process/nodes/:nodeId/complete',
    method: 'post',
    response: (request: MockRequest) => {
      const url = request.url || ''
      const match = url.match(/\/nodes\/(\d+)\/complete/)
      const nodeId = match ? Number(match[1]) : 0
      const { studentId, batchId, remark } = request.body
      const key = `${studentId}_${batchId}`

      if (!studentProcessStatusMap[key]) {
        return { code: 404, message: '学生流程未初始化', data: null }
      }

      const status = studentProcessStatusMap[key] as StudentProcessStatus
      let found = false
      let currentGroup: GroupStatus | null = null
      let nextUnlockNodes: number[] = []

      for (const group of status.groups) {
        for (const node of group.nodes) {
          if (node.nodeId === nodeId) {
            if (node.status !== 1) {
              return { code: 400, message: '节点无法完成，可能未开始办理', data: null }
            }
            node.status = 2
            node.statusText = '已完成'
            node.completedAt = new Date().toISOString()
            node.remark = remark
            found = true
            currentGroup = group
            break
          }
        }
        if (found) break
      }

      if (!found) return { code: 404, message: '节点不存在', data: null }

      // 检查组是否完成
      const requiredNodes = currentGroup.nodes.filter((n: NodeStatus) => n.isRequired)
      const requiredCompleted = requiredNodes.filter((n: NodeStatus) => n.status === 2).length
      const groupCompleted = requiredNodes.length === requiredCompleted

      if (groupCompleted) {
        currentGroup.status = 2
        currentGroup.statusText = '已完成'
        currentGroup.completedCount = currentGroup.nodes.filter((n: NodeStatus) => n.status === 2 || n.status === 3).length

        // 解锁下一组
        const currentGroupIndex = status.groups.findIndex((g: GroupStatus) => g.groupId === currentGroup!.groupId)
        const nextGroup = status.groups[currentGroupIndex + 1]
        if (nextGroup) {
          nextGroup.status = 1
          nextGroup.statusText = '可办理'
          nextGroup.canProcess = true
          nextGroup.lockedReason = undefined
          nextGroup.nodes.forEach((n: NodeStatus) => {
            n.canProcess = true
            nextUnlockNodes.push(n.nodeId)
          })
          status.currentGroupId = nextGroup.groupId
        }
      } else {
        currentGroup.completedCount = currentGroup.nodes.filter((n: NodeStatus) => n.status === 2 || n.status === 3).length
      }

      // 计算整体进度
      const totalNodes = status.groups.reduce((sum: number, g: GroupStatus) => sum + g.nodes.length, 0)
      const completedNodes = status.groups.reduce((sum: number, g: GroupStatus) => sum + g.nodes.filter((n: NodeStatus) => n.status === 2 || n.status === 3).length, 0)
      const progress = totalNodes > 0 ? Math.round((completedNodes / totalNodes) * 100) : 0

      const allCompleted = status.groups.every((g: GroupStatus) => g.status === 2)
      if (allCompleted) status.overallStatus = 2

      return {
        code: 200,
        message: '节点完成',
        data: {
          completedNodeId: nodeId,
          nextUnlockNodes,
          groupCompleted,
          overallProgress: progress
        }
      }
    }
  },

  // 跳过节点
  {
    url: '/api/v1/process/nodes/:nodeId/skip',
    method: 'post',
    response: (request: MockRequest) => {
      const url = request.url || ''
      const match = url.match(/\/nodes\/(\d+)\/skip/)
      const nodeId = match ? Number(match[1]) : 0
      const { studentId, batchId, reason } = request.body
      const key = `${studentId}_${batchId}`

      if (!studentProcessStatusMap[key]) {
        return { code: 404, message: '学生流程未初始化', data: null }
      }

      const status = studentProcessStatusMap[key]
      let found = false

      for (const group of status.groups) {
        for (const node of group.nodes) {
          if (node.nodeId === nodeId) {
            if (node.isRequired) {
              return { code: 400, message: '必需节点不能跳过', data: null }
            }
            node.status = 3
            node.statusText = '已跳过'
            node.completedAt = new Date().toISOString()
            node.remark = reason
            found = true
            group.completedCount = group.nodes.filter((n: NodeStatus) => n.status === 2 || n.status === 3).length
            break
          }
        }
        if (found) break
      }

      if (!found) return { code: 404, message: '节点不存在', data: null }
      return { code: 200, message: '已跳过节点', data: null }
    }
  },

  // 重置节点
  {
    url: '/api/v1/process/nodes/:nodeId/reset',
    method: 'post',
    response: (request: MockRequest) => {
      const url = request.url || ''
      const match = url.match(/\/nodes\/(\d+)\/reset/)
      const nodeId = match ? Number(match[1]) : 0
      const { studentId, batchId, reason } = request.body
      const key = `${studentId}_${batchId}`

      if (!studentProcessStatusMap[key]) {
        return { code: 404, message: '学生流程未初始化', data: null }
      }

      const status = studentProcessStatusMap[key]
      let found = false

      for (const group of status.groups) {
        for (const node of group.nodes) {
          if (node.nodeId === nodeId) {
            node.status = 0
            node.statusText = '未开始'
            node.startedAt = undefined
            node.completedAt = undefined
            node.remark = reason
            found = true
            group.completedCount = group.nodes.filter((n: NodeStatus) => n.status === 2 || n.status === 3).length
            if (group.status === 2) {
              group.status = 1
              group.statusText = '可办理'
            }
            break
          }
        }
        if (found) break
      }

      if (!found) return { code: 404, message: '节点不存在', data: null }
      status.overallStatus = 1
      return { code: 200, message: '节点已重置', data: null }
    }
  }
]

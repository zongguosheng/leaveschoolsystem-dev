import type { MockMethod } from 'vite-plugin-mock'

// 内存存储
const homepageConfigs: any[] = [
  {
    id: 1,
    batchId: 1,
    title: '离校服务',
    welcome: '欢迎使用离校管理系统，请按需办理相关业务',
    showBanner: 1,
    showProgress: 1,
    showStats: 1,
    isDefault: 1,
    status: 1,
    createTime: '2025-12-01 10:00:00',
    updateTime: '2025-12-01 10:00:00'
  }
]

const homepageServices: Record<number, any[]> = {
  1: [
    { id: 1, configId: 1, name: '信息确认', icon: 'User', description: '确认个人基础信息', type: 'internal', link: '/student/info-confirm', visible: 1, sortOrder: 1 },
    { id: 2, configId: 1, name: '流程办理', icon: 'List', description: '办理离校各业务环节', type: 'internal', link: '/student/process', visible: 1, sortOrder: 2 },
    { id: 3, configId: 1, name: '财务缴费', icon: 'Money', description: '查询和缴纳各类费用', type: 'internal', link: '/student/finance', visible: 1, sortOrder: 3 },
    { id: 4, configId: 1, name: '退寝办理', icon: 'House', description: '办理宿舍退宿手续', type: 'internal', link: '/student/checkout', visible: 1, sortOrder: 4 },
    { id: 5, configId: 1, name: '办结单', icon: 'DocumentChecked', description: '查看电子办结凭证', type: 'internal', link: '/student/completion', visible: 1, sortOrder: 5 },
    { id: 6, configId: 1, name: '离校小助手', icon: 'ChatDotRound', description: '智能问答解疑', type: 'internal', link: '/student/chatbot', visible: 1, sortOrder: 6 }
  ]
}

const homepageAnnouncements: Record<number, any[]> = {
  1: [
    { id: 1, configId: 1, title: '2026届毕业生离校通知', content: '请各位毕业生于6月30日前完成所有离校手续办理', position: 'top', startTime: null, endTime: null, isActive: 1, sortOrder: 1 }
  ]
}

export const homepageMocks: MockMethod[] = [
  // 创建首页配置
  {
    url: '/api/v1/homepage',
    method: 'post',
    response: ({ body }) => {
      const newConfig = {
        id: Date.now(),
        ...body,
        showBanner: body.showBanner !== false ? 1 : 0,
        showProgress: body.showProgress !== false ? 1 : 0,
        showStats: body.showStats !== false ? 1 : 0,
        isDefault: body.isDefault ? 1 : 0,
        status: 1,
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
      }
      homepageConfigs.push(newConfig)
      homepageServices[newConfig.id] = []
      homepageAnnouncements[newConfig.id] = []
      return {
        code: 201,
        message: '创建成功',
        data: { id: newConfig.id },
        timestamp: Date.now()
      }
    }
  },

  // 获取配置详情
  {
    url: '/api/v1/homepage/:id',
    method: 'get',
    response: ({ params }) => {
      const config = homepageConfigs.find(c => c.id === Number(params.id))
      if (!config) {
        return { code: 404, message: '配置不存在', data: null, timestamp: Date.now() }
      }
      return {
        code: 200,
        message: '获取成功',
        data: {
          config: {
            ...config,
            showBanner: config.showBanner === 1,
            showProgress: config.showProgress === 1,
            showStats: config.showStats === 1,
            isDefault: config.isDefault === 1
          },
          services: (homepageServices[config.id] || []).map(s => ({
            ...s,
            visible: s.visible === 1
          })),
          announcements: (homepageAnnouncements[config.id] || []).map(a => ({
            ...a,
            isActive: a.isActive === 1
          }))
        },
        timestamp: Date.now()
      }
    }
  },

  // 获取批次的首页配置
  {
    url: '/api/v1/homepage/batch/:batchId',
    method: 'get',
    response: ({ params }) => {
      const batchId = Number(params.batchId)
      const config = homepageConfigs.find(c => c.batchId === batchId && c.status === 1) ||
                    homepageConfigs.find(c => c.isDefault === 1 && c.status === 1)
      if (!config) {
        return { code: 404, message: '该批次暂无首页配置', data: null, timestamp: Date.now() }
      }
      return {
        code: 200,
        message: '获取成功',
        data: {
          config: {
            ...config,
            showBanner: config.showBanner === 1,
            showProgress: config.showProgress === 1,
            showStats: config.showStats === 1,
            isDefault: config.isDefault === 1
          },
          services: (homepageServices[config.id] || []).map(s => ({
            ...s,
            visible: s.visible === 1
          })),
          announcements: (homepageAnnouncements[config.id] || []).map(a => ({
            ...a,
            isActive: a.isActive === 1
          }))
        },
        timestamp: Date.now()
      }
    }
  },

  // 获取配置列表
  {
    url: '/api/v1/homepage/list',
    method: 'get',
    response: ({ query }) => {
      const { page = 1, size = 20, batchId, status } = query
      let list = homepageConfigs.filter(c => !c.deleted)

      if (batchId) {
        list = list.filter(c => c.batchId === Number(batchId))
      }
      if (status !== undefined && status !== '') {
        list = list.filter(c => c.status === Number(status))
      }

      const total = list.length
      const start = (Number(page) - 1) * Number(size)
      const end = start + Number(size)
      const paginatedList = list.slice(start, end)

      return {
        code: 200,
        message: '获取成功',
        data: {
          list: paginatedList.map(c => ({
            ...c,
            showBanner: c.showBanner === 1,
            showProgress: c.showProgress === 1,
            showStats: c.showStats === 1,
            isDefault: c.isDefault === 1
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

  // 更新配置
  {
    url: '/api/v1/homepage/:id',
    method: 'put',
    response: ({ params, body }) => {
      const index = homepageConfigs.findIndex(c => c.id === Number(params.id))
      if (index === -1) {
        return { code: 404, message: '配置不存在', data: null, timestamp: Date.now() }
      }
      homepageConfigs[index] = {
        ...homepageConfigs[index],
        ...body,
        showBanner: body.showBanner !== undefined ? (body.showBanner ? 1 : 0) : homepageConfigs[index].showBanner,
        showProgress: body.showProgress !== undefined ? (body.showProgress ? 1 : 0) : homepageConfigs[index].showProgress,
        showStats: body.showStats !== undefined ? (body.showStats ? 1 : 0) : homepageConfigs[index].showStats,
        isDefault: body.isDefault !== undefined ? (body.isDefault ? 1 : 0) : homepageConfigs[index].isDefault,
        updateTime: new Date().toISOString()
      }
      return {
        code: 200,
        message: '更新成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 删除配置
  {
    url: '/api/v1/homepage/:id',
    method: 'delete',
    response: ({ params }) => {
      const index = homepageConfigs.findIndex(c => c.id === Number(params.id))
      if (index === -1) {
        return { code: 404, message: '配置不存在', data: null, timestamp: Date.now() }
      }
      homepageConfigs[index].deleted = 1
      homepageConfigs[index].updateTime = new Date().toISOString()
      return {
        code: 200,
        message: '删除成功',
        data: null,
        timestamp: Date.now()
      }
    }
  },

  // 添加服务
  {
    url: '/api/v1/homepage/:configId/services',
    method: 'post',
    response: ({ params, body }) => {
      const configId = Number(params.configId)
      const newService = {
        id: Date.now(),
        configId,
        ...body,
        visible: body.visible !== false ? 1 : 0,
        sortOrder: body.sortOrder || 0
      }
      if (!homepageServices[configId]) {
        homepageServices[configId] = []
      }
      homepageServices[configId].push(newService)
      return {
        code: 201,
        message: '添加成功',
        data: { id: newService.id },
        timestamp: Date.now()
      }
    }
  },

  // 更新服务
  {
    url: '/api/v1/homepage/services/:serviceId',
    method: 'put',
    response: ({ params, body }) => {
      const serviceId = Number(params.serviceId)
      for (const configId in homepageServices) {
        const index = homepageServices[configId].findIndex(s => s.id === serviceId)
        if (index !== -1) {
          homepageServices[configId][index] = {
            ...homepageServices[configId][index],
            ...body,
            visible: body.visible !== undefined ? (body.visible ? 1 : 0) : homepageServices[configId][index].visible,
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
      return { code: 404, message: '服务不存在', data: null, timestamp: Date.now() }
    }
  },

  // 删除服务
  {
    url: '/api/v1/homepage/services/:serviceId',
    method: 'delete',
    response: ({ params }) => {
      const serviceId = Number(params.serviceId)
      for (const configId in homepageServices) {
        const index = homepageServices[configId].findIndex(s => s.id === serviceId)
        if (index !== -1) {
          homepageServices[configId].splice(index, 1)
          return {
            code: 200,
            message: '删除成功',
            data: null,
            timestamp: Date.now()
          }
        }
      }
      return { code: 404, message: '服务不存在', data: null, timestamp: Date.now() }
    }
  },

  // 添加公告
  {
    url: '/api/v1/homepage/:configId/announcements',
    method: 'post',
    response: ({ params, body }) => {
      const configId = Number(params.configId)
      const newAnnouncement = {
        id: Date.now(),
        configId,
        ...body,
        isActive: body.isActive !== false ? 1 : 0,
        sortOrder: body.sortOrder || 0
      }
      if (!homepageAnnouncements[configId]) {
        homepageAnnouncements[configId] = []
      }
      homepageAnnouncements[configId].push(newAnnouncement)
      return {
        code: 201,
        message: '添加成功',
        data: { id: newAnnouncement.id },
        timestamp: Date.now()
      }
    }
  },

  // 更新公告
  {
    url: '/api/v1/homepage/announcements/:announcementId',
    method: 'put',
    response: ({ params, body }) => {
      const announcementId = Number(params.announcementId)
      for (const configId in homepageAnnouncements) {
        const index = homepageAnnouncements[configId].findIndex(a => a.id === announcementId)
        if (index !== -1) {
          homepageAnnouncements[configId][index] = {
            ...homepageAnnouncements[configId][index],
            ...body,
            isActive: body.isActive !== undefined ? (body.isActive ? 1 : 0) : homepageAnnouncements[configId][index].isActive,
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
      return { code: 404, message: '公告不存在', data: null, timestamp: Date.now() }
    }
  },

  // 删除公告
  {
    url: '/api/v1/homepage/announcements/:announcementId',
    method: 'delete',
    response: ({ params }) => {
      const announcementId = Number(params.announcementId)
      for (const configId in homepageAnnouncements) {
        const index = homepageAnnouncements[configId].findIndex(a => a.id === announcementId)
        if (index !== -1) {
          homepageAnnouncements[configId].splice(index, 1)
          return {
            code: 200,
            message: '删除成功',
            data: null,
            timestamp: Date.now()
          }
        }
      }
      return { code: 404, message: '公告不存在', data: null, timestamp: Date.now() }
    }
  }
]

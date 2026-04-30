// frontend/src/mock/building.ts

import type { MockMethod } from 'vite-plugin-mock'

let buildings = [
  {
    id: 1,
    name: '1号楼',
    code: 'B01',
    campus: '主校区',
    type: 1,
    address: '北京市海淀区学院路1号',
    longitude: 116.3974,
    latitude: 39.9093,
    managerName: '张阿姨',
    managerPhone: '13800138001',
    totalDorms: 120,
    totalBeds: 480,
    occupiedBeds: 450,
    status: 1,
    createTime: '2026-01-01 10:00:00'
  },
  {
    id: 2,
    name: '2号楼',
    code: 'B02',
    campus: '主校区',
    type: 2,
    address: '北京市海淀区学院路2号',
    managerName: '李阿姨',
    managerPhone: '13800138002',
    totalDorms: 100,
    totalBeds: 400,
    occupiedBeds: 380,
    status: 1,
    createTime: '2026-01-01 10:30:00'
  }
]

let dormitories: any[] = []
let nextDormId = 1
for (let b = 1; b <= 2; b++) {
  for (let f = 1; f <= 6; f++) {
    for (let r = 1; r <= 20; r++) {
      const roomNo = `${f}${r.toString().padStart(2, '0')}`
      const occupied = Math.floor(Math.random() * 5)
      dormitories.push({
        id: nextDormId++,
        buildingId: b,
        roomNo,
        floor: f,
        capacity: 4,
        occupiedCount: occupied,
        status: occupied === 0 ? 0 : occupied >= 4 ? 1 : 2,
        createTime: '2026-01-01 10:00:00'
      })
    }
  }
}

export const buildingMocks: MockMethod[] = [
  // 楼栋列表
  {
    url: '/api/v1/buildings/list',
    method: 'get',
    response: ({ query }) => {
      const { page = 1, size = 20, keyword, campus, type, status } = query
      let list = buildings.filter(b => !b.deleted)

      if (keyword) {
        list = list.filter(b => b.name.includes(keyword) || b.code.includes(keyword))
      }
      if (campus) list = list.filter(b => b.campus === campus)
      if (type !== undefined && type !== '') list = list.filter(b => b.type === Number(type))
      if (status !== undefined && status !== '') list = list.filter(b => b.status === Number(status))

      return {
        code: 200,
        data: {
          list: list.slice((page - 1) * size, page * size),
          pagination: { page: Number(page), size: Number(size), total: list.length }
        },
        timestamp: Date.now()
      }
    }
  },

  // 楼栋详情
  {
    url: '/api/v1/buildings/:id',
    method: 'get',
    response: ({ params }) => {
      const building = buildings.find(b => b.id === Number(params.id) && !b.deleted)
      if (!building) {
        return { code: 404, message: '楼栋不存在', data: null }
      }
      return { code: 200, data: building, timestamp: Date.now() }
    }
  },

  // 创建楼栋
  {
    url: '/api/v1/buildings',
    method: 'post',
    response: ({ body }) => {
      const newBuilding = { id: Date.now(), ...body, occupiedBeds: 0, createTime: new Date().toISOString() }
      buildings.push(newBuilding)
      return { code: 201, message: '创建成功', data: { id: newBuilding.id }, timestamp: Date.now() }
    }
  },

  // 更新楼栋
  {
    url: '/api/v1/buildings/:id',
    method: 'put',
    response: ({ params, body }) => {
      const index = buildings.findIndex(b => b.id === Number(params.id))
      if (index === -1) return { code: 404, message: '楼栋不存在', data: null }
      buildings[index] = { ...buildings[index], ...body }
      return { code: 200, message: '更新成功', data: null, timestamp: Date.now() }
    }
  },

  // 删除楼栋
  {
    url: '/api/v1/buildings/:id',
    method: 'delete',
    response: ({ params }) => {
      const index = buildings.findIndex(b => b.id === Number(params.id))
      if (index === -1) return { code: 404, message: '楼栋不存在', data: null }
      buildings[index].deleted = 1
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },

  // 楼栋类型选项
  {
    url: '/api/v1/buildings/type-options',
    method: 'get',
    response: () => ({
      code: 200,
      data: [
        { value: 1, label: '男生', color: '#409EFF' },
        { value: 2, label: '女生', color: '#FF69B4' },
        { value: 3, label: '混合', color: '#67C23A' }
      ],
      timestamp: Date.now()
    })
  },

  // 寝室列表
  {
    url: '/api/v1/buildings/dormitories/list',
    method: 'get',
    response: ({ query }) => {
      const { page = 1, size = 20, buildingId, floor, status } = query
      let list = dormitories.filter(d => !d.deleted)

      if (buildingId) list = list.filter(d => d.buildingId === Number(buildingId))
      if (floor !== undefined && floor !== '') list = list.filter(d => d.floor === Number(floor))
      if (status !== undefined && status !== '') list = list.filter(d => d.status === Number(status))

      return {
        code: 200,
        data: {
          list: list.slice((page - 1) * size, page * size).map(d => ({
            ...d,
            buildingName: buildings.find(b => b.id === d.buildingId)?.name
          })),
          pagination: { page: Number(page), size: Number(size), total: list.length }
        },
        timestamp: Date.now()
      }
    }
  },

  // 创建寝室
  {
    url: '/api/v1/buildings/dormitories',
    method: 'post',
    response: ({ body }) => {
      const floor = body.roomNo ? parseInt(body.roomNo[0]) : null
      const newDorm = { id: Date.now(), ...body, floor, occupiedCount: 0, status: 0 }
      dormitories.push(newDorm)
      return { code: 201, message: '创建成功', data: { id: newDorm.id }, timestamp: Date.now() }
    }
  },

  // 删除寝室
  {
    url: '/api/v1/buildings/dormitories/:id',
    method: 'delete',
    response: ({ params }) => {
      const index = dormitories.findIndex(d => d.id === Number(params.id))
      if (index === -1) return { code: 404, message: '寝室不存在', data: null }
      dormitories[index].deleted = 1
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },

  // 寝室状态选项
  {
    url: '/api/v1/buildings/dormitories/status-options',
    method: 'get',
    response: () => ({
      code: 200,
      data: [
        { value: 0, label: '空置', color: '#909399' },
        { value: 1, label: '已满', color: '#F56C6C' },
        { value: 2, label: '未满', color: '#67C23A' }
      ],
      timestamp: Date.now()
    })
  },

  // 学生住宿列表
  {
    url: '/api/v1/buildings/student-dorm/list',
    method: 'get',
    response: ({ query }) => {
      const { page = 1, size = 20 } = query
      return {
        code: 200,
        data: {
          list: [],
          pagination: { page: Number(page), size: Number(size), total: 0 }
        },
        timestamp: Date.now()
      }
    }
  },

  // 分配学生
  {
    url: '/api/v1/buildings/student-dorm/assign',
    method: 'post',
    response: () => ({
      code: 200,
      message: '分配成功',
      data: null,
      timestamp: Date.now()
    })
  }
]

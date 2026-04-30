// 静态数据配置 - 用于H5开发测试
export const MOCK_ENABLED = true // 设为false使用真实API

// 用户相关静态数据
export const mockAuthData = {
  // 登录响应
  login: {
    token: 'mock_token_' + Date.now(),
    expiresIn: 7200,
    userInfo: {
      id: 1,
      username: '2024001001',
      name: '张三',
      role: 'student' as const,
      avatar: '',
      department: '计算机学院',
      phone: '13800138000'
    }
  },

  // 教师登录
  teacherLogin: {
    token: 'mock_token_teacher_' + Date.now(),
    expiresIn: 7200,
    userInfo: {
      id: 2,
      username: 'teacher001',
      name: '李老师',
      role: 'teacher' as const,
      avatar: '',
      department: '计算机学院',
      phone: '13900139000'
    }
  },

  // 用户信息
  profile: {
    id: 1,
    username: '2024001001',
    name: '张三',
    role: 'student' as const,
    avatar: '',
    department: '计算机学院',
    phone: '13800138000'
  }
}

// 学生相关静态数据
export const mockStudentData = {
  // 离校流程数据
  process: {
    processId: 'proc-001',
    processName: '2024届本科生离校',
    overallStatus: 'in_progress',
    overallStatusText: '办理中',
    progress: 60,
    completedNodes: 3,
    totalNodes: 5,
    currentGroup: {
      groupId: 'group-2',
      name: '业务办理',
      nodes: [
        {
          nodeId: 'node-1',
          name: '信息确认',
          icon: '/static/icons/info.png',
          status: 'completed',
          statusText: '已完成',
          required: true
        },
        {
          nodeId: 'node-2',
          name: '财务清算',
          icon: '/static/icons/finance.png',
          status: 'processing',
          statusText: '进行中',
          required: true
        },
        {
          nodeId: 'node-3',
          name: '图书归还',
          icon: '/static/icons/book.png',
          status: 'pending',
          statusText: '待办理',
          required: true
        }
      ]
    }
  },

  // 退寝信息
  checkout: {
    dormitory: 'A区1号楼',
    room: '301',
    bed: '2号床',
    checkoutStatus: 'pending',
    checkoutStatusText: '未退寝',
    inspectionItems: [
      { name: '门窗完好', status: 'pending' },
      { name: '水电费用结清', status: 'pending' },
      { name: '钥匙归还', status: 'pending' }
    ]
  },

  // 办结单
  completion: {
    status: 'not_completed',
    statusText: '未办结',
    completedAt: null,
    certificateNo: '',
    items: [
      { name: '信息确认', completed: true },
      { name: '财务清算', completed: true },
      { name: '图书归还', completed: false },
      { name: '宿舍退宿', completed: false },
      { name: '离校审核', completed: false }
    ]
  }
}

// 教师相关静态数据
export const mockTeacherData = {
  // 概览数据
  overview: {
    totalStudents: 256,
    completedStudents: 128,
    todayProcessed: 15,
    pendingModules: [
      { moduleName: '财务清算', count: 32 },
      { moduleName: '图书归还', count: 28 },
      { moduleName: '宿舍退宿', count: 45 }
    ]
  },

  // 学生查询结果
  studentSearch: {
    id: 1001,
    studentNo: '2024001001',
    name: '张三',
    department: '计算机学院',
    class: '软件工程1班',
    processStatus: 'in_progress',
    currentNode: '财务清算',
    contactPhone: '13800138000'
  },

  // 退寝统计
  checkoutStats: {
    totalRooms: 120,
    checkedOutRooms: 85,
    pendingRooms: 35,
    todayCheckouts: 8,
    byBuilding: [
      { building: 'A区1号楼', total: 40, checked: 35, pending: 5 },
      { building: 'A区2号楼', total: 40, checked: 28, pending: 12 },
      { building: 'B区1号楼', total: 40, checked: 22, pending: 18 }
    ]
  }
}

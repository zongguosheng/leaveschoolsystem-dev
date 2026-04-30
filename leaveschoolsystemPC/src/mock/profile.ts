import type { MockMethod } from 'vite-plugin-mock'

// 管理员个人中心模拟数据
export const profileMocks: MockMethod[] = [
  // 获取管理员详细信息
  {
    url: '/api/v1/admin/profile',
    method: 'get',
    response: () => {
      return {
        code: 200,
        data: {
          id: 1,
          username: 'admin',
          name: '系统管理员',
          role: 'admin',
          avatar: '',
          phone: '13812345678',
          email: 'admin@example.com',
          bio: '负责离校管理系统的日常运维和管理工作',
          deptId: 1,
          deptName: '信息中心',
          loginDays: 365,
          lastLoginTime: '2024-01-15 14:30:00',
          lastLoginIp: '192.168.1.100',
          createTime: '2023-01-01 09:00:00',
          status: 1
        }
      }
    }
  },

  // 更新管理员个人信息
  {
    url: '/api/v1/admin/profile',
    method: 'put',
    response: () => {
      return {
        code: 200,
        message: '个人信息更新成功'
      }
    }
  },

  // 修改密码
  {
    url: '/api/admin/profile/password',
    method: 'put',
    response: (request) => {
      const { oldPassword } = request.body
      // 模拟旧密码验证
      if (oldPassword !== '123456') {
        return {
          code: 400,
          message: '当前密码不正确'
        }
      }
      return {
        code: 200,
        message: '密码修改成功'
      }
    }
  },

  // 上传头像
  {
    url: '/api/v1/upload/avatar',
    method: 'post',
    response: () => {
      return {
        code: 200,
        data: {
          url: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
        },
        message: '头像上传成功'
      }
    }
  },

  // 获取通知设置
  {
    url: '/api/admin/profile/notifications',
    method: 'get',
    response: () => {
      return {
        code: 200,
        data: {
          system: true,
          process: true,
          email: false,
          login: true
        }
      }
    }
  },

  // 保存通知设置
  {
    url: '/api/admin/profile/notifications',
    method: 'put',
    response: () => {
      return {
        code: 200,
        message: '通知设置保存成功'
      }
    }
  },

  // 获取登录日志
  {
    url: '/api/v1/admin/profile/login-logs',
    method: 'get',
    response: () => {
      return {
        code: 200,
        data: [
          {
            id: 1,
            loginTime: '2024-01-15 14:30:00',
            loginIp: '192.168.1.100',
            loginLocation: '北京',
            loginDevice: 'Chrome 120.0 / Windows 10',
            status: 1
          },
          {
            id: 2,
            loginTime: '2024-01-15 09:15:30',
            loginIp: '192.168.1.100',
            loginLocation: '北京',
            loginDevice: 'Chrome 120.0 / Windows 10',
            status: 1
          },
          {
            id: 3,
            loginTime: '2024-01-14 16:45:12',
            loginIp: '192.168.1.105',
            loginLocation: '北京',
            loginDevice: 'Firefox 121.0 / macOS',
            status: 1
          },
          {
            id: 4,
            loginTime: '2024-01-13 08:30:00',
            loginIp: '192.168.1.100',
            loginLocation: '北京',
            loginDevice: 'Chrome 120.0 / Windows 10',
            status: 1
          }
        ]
      }
    }
  }
]

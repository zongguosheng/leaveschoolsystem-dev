import type { MockMethod } from 'vite-plugin-mock'

export const authMocks: MockMethod[] = [
  // 登录
  {
    url: '/api/v1/auth/login',
    method: 'post',
    response: ({ body }) => {
      const { username, password } = body

      if (password !== '123456') {
        return {
          code: 400,
          message: '密码错误',
          data: null,
          timestamp: Date.now()
        }
      }

      const roles = {
        admin: { id: 1, name: '系统管理员', role: 'admin' },
        teacher: { id: 2, name: '张教师', role: 'teacher' },
        children: { id: 3, name: '李学生', role: 'student' }
      }

      const user = roles[username as keyof typeof roles] || roles.admin

      return {
        code: 200,
        message: '登录成功',
        data: {
          token: `mock_token_${username}_${Date.now()}`,
          expiresIn: 7200,
          userInfo: user
        },
        timestamp: Date.now()
      }
    }
  },

  // 获取用户信息
  {
    url: '/api/v1/auth/profile',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: 'success',
        data: {
          id: 1,
          username: 'admin',
          name: '系统管理员',
          role: 'admin',
          avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
        },
        timestamp: Date.now()
      }
    }
  },

  // 登出
  {
    url: '/api/v1/auth/logout',
    method: 'post',
    response: () => {
      return {
        code: 200,
        message: '登出成功',
        data: null,
        timestamp: Date.now()
      }
    }
  }
]

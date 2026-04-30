import { api } from './request'
import type { UserInfo, UserRole } from '@/stores/user'

export interface LoginParams {
  username: string
  password: string
  role?: UserRole
}

export interface LoginResult {
  token: string
  expiresIn: number
  userInfo: UserInfo
}

export const authApi = {
  // 登录
  login: (params: LoginParams) => {
    return api.post<LoginResult>('/auth/login', params)
  },

  // 获取用户信息
  getProfile: () => {
    return api.get<UserInfo>('/auth/profile')
  },

  // 登出
  logout: () => {
    return api.post('/auth/logout')
  }
}

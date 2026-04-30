import request from '@/utils/request'

export interface LoginParams {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  expiresIn: number
  userInfo: UserInfo
}

export interface UserInfo {
  id: number
  username: string
  name: string
  role: 'admin' | 'teacher' | 'student'
  avatar?: string
}

export const login = (params: LoginParams) => {
  return request.post<LoginResult>('/auth/login', params)
}

export const logout = () => {
  return request.post('/auth/logout')
}

export const getUserInfo = () => {
  return request.get<UserInfo>('/auth/profile')
}

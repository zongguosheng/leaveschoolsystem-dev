import request from '@/utils/request'

// 管理员个人信息接口
export interface AdminProfile {
  id: number
  username: string
  name: string
  role: string
  avatar?: string
  phone?: string
  email?: string
  bio?: string
  deptId?: number
  deptName?: string
  loginDays: number
  lastLoginTime: string
  lastLoginIp: string
  createTime: string
  status: number
}

// 通知设置
export interface NotificationSettings {
  system: boolean
  process: boolean
  email: boolean
  login: boolean
}

// 登录日志
export interface LoginLog {
  id: number
  loginTime: string
  loginIp: string
  loginLocation: string
  loginDevice: string
  status: number
}

// 修改密码参数
export interface ChangePasswordParams {
  oldPassword: string
  newPassword: string
  confirmPassword: string
}

// 获取管理员个人信息
export const getAdminProfile = () => {
  return request.get<AdminProfile>('/admin/profile')
}

// 更新管理员个人信息
export interface UpdateProfileParams {
  name: string
  phone?: string
  email?: string
  bio?: string
}

export const updateAdminProfile = (data: UpdateProfileParams) => {
  return request.put('/admin/profile', data)
}

// 修改密码
export const changePassword = (data: ChangePasswordParams) => {
  return request.put('/admin/profile/password', data)
}

// 获取通知设置
export const getNotificationSettings = () => {
  return request.get<NotificationSettings>('/admin/profile/notifications')
}

// 保存通知设置
export const saveNotificationSettings = (data: NotificationSettings) => {
  return request.put('/admin/profile/notifications', data)
}

// 获取登录日志
export const getLoginLogs = () => {
  return request.get<LoginLog[]>('/admin/profile/login-logs')
}

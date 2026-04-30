import request from '@/utils/request'

// ========== 菜单管理 ==========

export interface SystemMenu {
  id: number
  parentId: number
  name: string
  title?: string
  icon?: string
  path?: string
  component?: string
  permission?: string
  menuType: number
  menuTypeText?: string
  sortOrder: number
  visible: boolean
  status: number
  children?: SystemMenu[]
  createTime?: string
  updateTime?: string
}

export interface SystemRole {
  id: number
  code: string
  name: string
  description?: string
  dataScope: number
  dataScopeText?: string
  sortOrder: number
  status: number
  menuIds?: number[]
  createTime?: string
  updateTime?: string
}

export interface UserRoleInfo {
  roles: SystemRole[]
  permissions: string[]
  menus: SystemMenu[]
}

// 创建菜单
export const createMenu = (data: {
  parentId?: number
  name: string
  title?: string
  icon?: string
  path?: string
  component?: string
  permission?: string
  menuType?: number
  sortOrder?: number
}) => {
  return request.post<{ id: number }>('/role-menu/menus', data)
}

// 获取菜单列表
export const getMenus = (params?: { status?: number; menuType?: number }) => {
  return request.get<SystemMenu[]>('/role-menu/menus', { params })
}

// 获取菜单树
export const getMenuTree = () => {
  return request.get<SystemMenu[]>('/role-menu/menus/tree')
}

// 更新菜单
export const updateMenu = (menuId: number, data: Partial<SystemMenu>) => {
  return request.put(`/role-menu/menus/${menuId}`, data)
}

// 删除菜单
export const deleteMenu = (menuId: number) => {
  return request.delete(`/role-menu/menus/${menuId}`)
}

// ========== 角色管理 ==========

// 创建角色
export const createRole = (data: {
  code: string
  name: string
  description?: string
  dataScope?: number
  sortOrder?: number
}) => {
  return request.post<{ id: number }>('/role-menu/roles', data)
}

// 获取角色列表
export const getRoles = (params?: { status?: number }) => {
  return request.get<SystemRole[]>('/role-menu/roles', { params })
}

// 获取角色详情
export const getRoleById = (roleId: number) => {
  return request.get<SystemRole>(`/role-menu/roles/${roleId}`)
}

// 更新角色
export const updateRole = (roleId: number, data: Partial<SystemRole>) => {
  return request.put(`/role-menu/roles/${roleId}`, data)
}

// 删除角色
export const deleteRole = (roleId: number) => {
  return request.delete(`/role-menu/roles/${roleId}`)
}

// ========== 权限管理 ==========

// 分配角色菜单权限
export const assignRoleMenus = (roleId: number, data: { menuIds: number[] }) => {
  return request.post(`/role-menu/roles/${roleId}/menus`, data)
}

// 获取角色菜单权限
export const getRoleMenus = (roleId: number) => {
  return request.get<number[]>(`/role-menu/roles/${roleId}/menus`)
}

// 获取角色权限标识
export const getRolePermissions = (roleId: number) => {
  return request.get<string[]>(`/role-menu/roles/${roleId}/permissions`)
}

// ========== 用户角色管理 ==========

// 分配用户角色
export const assignUserRoles = (userId: number, data: { roleIds: number[] }) => {
  return request.post(`/role-menu/users/${userId}/roles`, data)
}

// 获取用户角色
export const getUserRoles = (userId: number) => {
  return request.get<SystemRole[]>(`/role-menu/users/${userId}/roles`)
}

// 获取用户权限
export const getUserPermissions = (userId: number) => {
  return request.get<string[]>(`/role-menu/users/${userId}/permissions`)
}

// 获取用户菜单
export const getUserMenus = (userId: number) => {
  return request.get<SystemMenu[]>(`/role-menu/users/${userId}/menus`)
}

// 获取当前用户角色信息
export const getCurrentUserRoleInfo = () => {
  return request.get<UserRoleInfo>('/role-menu/user/role-info')
}

// ========== 选项接口 ==========

// 获取菜单类型选项
export const getMenuTypeOptions = () => {
  return request.get<{ value: number; label: string }[]>('/role-menu/menu-type-options')
}

// 获取数据范围选项
export const getDataScopeOptions = () => {
  return request.get<{ value: number; label: string }[]>('/role-menu/data-scope-options')
}

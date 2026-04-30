// backend/src/models/roleMenu.model.ts

export interface SystemMenu {
  id: number;
  parentId: number;
  name: string;
  title?: string;
  icon?: string;
  path?: string;
  component?: string;
  permission?: string;
  menuType: MenuType;
  sortOrder: number;
  visible: boolean;
  status: number;
  children?: SystemMenu[]; // 树形结构用
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export enum MenuType {
  DIRECTORY = 1,  // 目录
  MENU = 2,       // 菜单
  BUTTON = 3      // 按钮
}

export const MenuTypeText: Record<MenuType, string> = {
  [MenuType.DIRECTORY]: '目录',
  [MenuType.MENU]: '菜单',
  [MenuType.BUTTON]: '按钮'
};

export interface SystemRole {
  id: number;
  code: string;
  name: string;
  description?: string;
  dataScope: DataScope;
  sortOrder: number;
  status: number;
  menuIds?: number[]; // 关联字段
  createUser?: number;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export enum DataScope {
  ALL = 1,           // 全部数据
  DEPT = 2,          // 本部门数据
  DEPT_AND_CHILD = 3, // 本部门及下级
  SELF = 4           // 仅本人数据
}

export const DataScopeText: Record<DataScope, string> = {
  [DataScope.ALL]: '全部数据',
  [DataScope.DEPT]: '本部门数据',
  [DataScope.DEPT_AND_CHILD]: '本部门及下级',
  [DataScope.SELF]: '仅本人数据'
};

export interface UserRole {
  id: number;
  userId: number;
  roleId: number;
  createTime?: string;
}

export interface RoleMenu {
  id: number;
  roleId: number;
  menuId: number;
  createTime?: string;
}

export interface RoleMenuPermission {
  roleId: number;
  menuIds: number[];
}

export interface MenuTreeNode extends SystemMenu {
  children: MenuTreeNode[];
}

export interface UserRoleInfo {
  roles: SystemRole[];
  permissions: string[];
  menus: MenuTreeNode[];
}

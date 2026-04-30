// backend/src/routes/roleMenu.routes.ts

import { Router } from 'express';
import roleMenuController from '../controllers/roleMenu.controller';

const router = Router();

// ========== 菜单管理 ==========

// 创建菜单
router.post('/menus', roleMenuController.createMenu);

// 获取菜单列表
router.get('/menus', roleMenuController.getMenus);

// 获取菜单树
router.get('/menus/tree', roleMenuController.getMenuTree);

// 更新菜单
router.put('/menus/:menuId', roleMenuController.updateMenu);

// 删除菜单
router.delete('/menus/:menuId', roleMenuController.deleteMenu);

// ========== 角色管理 ==========

// 创建角色
router.post('/roles', roleMenuController.createRole);

// 获取角色列表
router.get('/roles', roleMenuController.getRoles);

// 获取角色详情
router.get('/roles/:roleId', roleMenuController.getRoleById);

// 更新角色
router.put('/roles/:roleId', roleMenuController.updateRole);

// 删除角色
router.delete('/roles/:roleId', roleMenuController.deleteRole);

// ========== 权限管理 ==========

// 分配角色菜单权限
router.post('/roles/:roleId/menus', roleMenuController.assignRoleMenus);

// 获取角色菜单权限
router.get('/roles/:roleId/menus', roleMenuController.getRoleMenus);

// 获取角色权限标识
router.get('/roles/:roleId/permissions', roleMenuController.getRolePermissions);

// ========== 用户角色管理 ==========

// 分配用户角色
router.post('/users/:userId/roles', roleMenuController.assignUserRoles);

// 获取用户角色
router.get('/users/:userId/roles', roleMenuController.getUserRoles);

// 获取用户权限
router.get('/users/:userId/permissions', roleMenuController.getUserPermissions);

// 获取用户菜单
router.get('/users/:userId/menus', roleMenuController.getUserMenus);

// 获取当前用户角色信息
router.get('/user/role-info', roleMenuController.getCurrentUserRoleInfo);

// ========== 选项接口 ==========

// 获取菜单类型选项
router.get('/menu-type-options', roleMenuController.getMenuTypeOptions);

// 获取数据范围选项
router.get('/data-scope-options', roleMenuController.getDataScopeOptions);

export default router;

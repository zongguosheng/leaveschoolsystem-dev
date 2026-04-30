// backend/src/controllers/roleMenu.controller.ts

import { Request, Response } from 'express';
import roleMenuService from '../services/roleMenu.service';
import { MenuType, MenuTypeText, DataScope, DataScopeText } from '../models/roleMenu.model';
import logger from '../utils/logger';

export class RoleMenuController {
  // ========== 菜单管理 ==========

  async createMenu(req: Request, res: Response): Promise<void> {
    try {
      const { parentId, name, title, icon, path, component, permission, menuType, sortOrder } = req.body;

      if (!name) {
        res.status(400).json({ code: 400, message: '菜单名称为必填项', data: null });
        return;
      }

      const menuId = await roleMenuService.createMenu({
        parentId,
        name,
        title,
        icon,
        path,
        component,
        permission,
        menuType,
        sortOrder
      });

      res.status(201).json({ code: 201, message: '创建成功', data: { id: menuId } });
    } catch (error) {
      logger.error(`Create menu error: ${error}`);
      res.status(500).json({ code: 500, message: '创建失败', data: null });
    }
  }

  async getMenus(req: Request, res: Response): Promise<void> {
    try {
      const { status, menuType } = req.query;
      const menus = await roleMenuService.getMenus({
        status: status !== undefined ? Number(status) : undefined,
        menuType: menuType !== undefined ? Number(menuType) : undefined
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: menus.map(m => ({
          ...m,
          menuTypeText: MenuTypeText[m.menuType as MenuType]
        }))
      });
    } catch (error) {
      logger.error(`Get menus error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  async getMenuTree(req: Request, res: Response): Promise<void> {
    try {
      const tree = await roleMenuService.getMenuTree();
      res.json({ code: 200, message: '获取成功', data: tree });
    } catch (error) {
      logger.error(`Get menu tree error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  async updateMenu(req: Request, res: Response): Promise<void> {
    try {
      const { menuId } = req.params;
      const { parentId, name, title, icon, path, component, permission, menuType, sortOrder, visible, status } = req.body;

      await roleMenuService.updateMenu(Number(menuId), {
        parentId, name, title, icon, path, component, permission, menuType, sortOrder, visible, status
      });

      res.json({ code: 200, message: '更新成功', data: null });
    } catch (error) {
      logger.error(`Update menu error: ${error}`);
      res.status(500).json({ code: 500, message: '更新失败', data: null });
    }
  }

  async deleteMenu(req: Request, res: Response): Promise<void> {
    try {
      const { menuId } = req.params;
      await roleMenuService.deleteMenu(Number(menuId));
      res.json({ code: 200, message: '删除成功', data: null });
    } catch (error: any) {
      logger.error(`Delete menu error: ${error}`);
      res.status(500).json({ code: 500, message: error.message || '删除失败', data: null });
    }
  }

  // ========== 角色管理 ==========

  async createRole(req: Request, res: Response): Promise<void> {
    try {
      const { code, name, description, dataScope, sortOrder } = req.body;

      if (!code || !name) {
        res.status(400).json({ code: 400, message: '角色编码和名称为必填项', data: null });
        return;
      }

      const roleId = await roleMenuService.createRole({
        code,
        name,
        description,
        dataScope,
        sortOrder
      });

      res.status(201).json({ code: 201, message: '创建成功', data: { id: roleId } });
    } catch (error) {
      logger.error(`Create role error: ${error}`);
      res.status(500).json({ code: 500, message: '创建失败', data: null });
    }
  }

  async getRoles(req: Request, res: Response): Promise<void> {
    try {
      const { status } = req.query;
      const roles = await roleMenuService.getRoles({
        status: status !== undefined ? Number(status) : undefined
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: roles.map(r => ({
          ...r,
          dataScopeText: DataScopeText[r.dataScope as DataScope]
        }))
      });
    } catch (error) {
      logger.error(`Get roles error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  async getRoleById(req: Request, res: Response): Promise<void> {
    try {
      const { roleId } = req.params;
      const role = await roleMenuService.getRoleById(Number(roleId));

      if (!role) {
        res.status(404).json({ code: 404, message: '角色不存在', data: null });
        return;
      }

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          ...role,
          dataScopeText: DataScopeText[role.dataScope as DataScope]
        }
      });
    } catch (error) {
      logger.error(`Get role error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  async updateRole(req: Request, res: Response): Promise<void> {
    try {
      const { roleId } = req.params;
      const { code, name, description, dataScope, sortOrder, status } = req.body;

      await roleMenuService.updateRole(Number(roleId), {
        code, name, description, dataScope, sortOrder, status
      });

      res.json({ code: 200, message: '更新成功', data: null });
    } catch (error) {
      logger.error(`Update role error: ${error}`);
      res.status(500).json({ code: 500, message: '更新失败', data: null });
    }
  }

  async deleteRole(req: Request, res: Response): Promise<void> {
    try {
      const { roleId } = req.params;
      await roleMenuService.deleteRole(Number(roleId));
      res.json({ code: 200, message: '删除成功', data: null });
    } catch (error: any) {
      logger.error(`Delete role error: ${error}`);
      res.status(500).json({ code: 500, message: error.message || '删除失败', data: null });
    }
  }

  // ========== 权限管理 ==========

  async assignRoleMenus(req: Request, res: Response): Promise<void> {
    try {
      const { roleId } = req.params;
      const { menuIds } = req.body;

      if (!Array.isArray(menuIds)) {
        res.status(400).json({ code: 400, message: '菜单ID列表格式错误', data: null });
        return;
      }

      await roleMenuService.assignRoleMenus(Number(roleId), menuIds.map(Number));
      res.json({ code: 200, message: '权限分配成功', data: null });
    } catch (error) {
      logger.error(`Assign role menus error: ${error}`);
      res.status(500).json({ code: 500, message: '分配失败', data: null });
    }
  }

  async getRoleMenus(req: Request, res: Response): Promise<void> {
    try {
      const { roleId } = req.params;
      const menuIds = await roleMenuService.getRoleMenus(Number(roleId));
      res.json({ code: 200, message: '获取成功', data: menuIds });
    } catch (error) {
      logger.error(`Get role menus error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  async getRolePermissions(req: Request, res: Response): Promise<void> {
    try {
      const { roleId } = req.params;
      const permissions = await roleMenuService.getRolePermissions(Number(roleId));
      res.json({ code: 200, message: '获取成功', data: permissions });
    } catch (error) {
      logger.error(`Get role permissions error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  // ========== 用户角色管理 ==========

  async assignUserRoles(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { roleIds } = req.body;

      if (!Array.isArray(roleIds)) {
        res.status(400).json({ code: 400, message: '角色ID列表格式错误', data: null });
        return;
      }

      await roleMenuService.assignUserRoles(Number(userId), roleIds.map(Number));
      res.json({ code: 200, message: '角色分配成功', data: null });
    } catch (error) {
      logger.error(`Assign user roles error: ${error}`);
      res.status(500).json({ code: 500, message: '分配失败', data: null });
    }
  }

  async getUserRoles(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const roles = await roleMenuService.getUserRoles(Number(userId));
      res.json({ code: 200, message: '获取成功', data: roles });
    } catch (error) {
      logger.error(`Get user roles error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  async getUserPermissions(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const permissions = await roleMenuService.getUserPermissions(Number(userId));
      res.json({ code: 200, message: '获取成功', data: permissions });
    } catch (error) {
      logger.error(`Get user permissions error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  async getUserMenus(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const menus = await roleMenuService.getUserMenus(Number(userId));
      res.json({ code: 200, message: '获取成功', data: menus });
    } catch (error) {
      logger.error(`Get user menus error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  // 获取当前用户角色信息（从token中解析）
  async getCurrentUserRoleInfo(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        res.status(401).json({ code: 401, message: '未登录', data: null });
        return;
      }

      const info = await roleMenuService.getUserRoleInfo(Number(userId));
      res.json({ code: 200, message: '获取成功', data: info });
    } catch (error) {
      logger.error(`Get current user role info error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  // 获取菜单类型选项
  getMenuTypeOptions(req: Request, res: Response): void {
    res.json({
      code: 200,
      message: '获取成功',
      data: [
        { value: MenuType.DIRECTORY, label: MenuTypeText[MenuType.DIRECTORY] },
        { value: MenuType.MENU, label: MenuTypeText[MenuType.MENU] },
        { value: MenuType.BUTTON, label: MenuTypeText[MenuType.BUTTON] }
      ]
    });
  }

  // 获取数据范围选项
  getDataScopeOptions(req: Request, res: Response): void {
    res.json({
      code: 200,
      message: '获取成功',
      data: [
        { value: DataScope.ALL, label: DataScopeText[DataScope.ALL] },
        { value: DataScope.DEPT, label: DataScopeText[DataScope.DEPT] },
        { value: DataScope.DEPT_AND_CHILD, label: DataScopeText[DataScope.DEPT_AND_CHILD] },
        { value: DataScope.SELF, label: DataScopeText[DataScope.SELF] }
      ]
    });
  }
}

export default new RoleMenuController();

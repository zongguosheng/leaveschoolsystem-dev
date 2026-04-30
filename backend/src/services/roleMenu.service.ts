// backend/src/services/roleMenu.service.ts

import pool from '../config/database';
import {
  SystemMenu,
  SystemRole,
  UserRole,
  RoleMenu,
  MenuType,
  DataScope,
  MenuTreeNode,
  UserRoleInfo
} from '../models/roleMenu.model';
import logger from '../utils/logger';
import { formatDateTime } from '../utils/format';

export class RoleMenuService {
  // ========== 菜单管理 ==========

  private mapMenuRow(row: any): SystemMenu {
    return {
      id: row.id,
      parentId: row.parent_id,
      name: row.name,
      title: row.title,
      icon: row.icon,
      path: row.path,
      component: row.component,
      permission: row.permission,
      menuType: row.menu_type,
      sortOrder: row.sort_order,
      visible: row.visible === 1,
      status: row.status,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  async createMenu(data: {
    parentId?: number;
    name: string;
    title?: string;
    icon?: string;
    path?: string;
    component?: string;
    permission?: string;
    menuType?: number;
    sortOrder?: number;
  }): Promise<number> {
    const [result]: any = await pool.execute(
      `INSERT INTO system_menu
        (parent_id, name, title, icon, path, component, permission, menu_type, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.parentId || 0,
        data.name,
        data.title || null,
        data.icon || null,
        data.path || null,
        data.component || null,
        data.permission || null,
        data.menuType || MenuType.MENU,
        data.sortOrder || 0
      ]
    );
    return result.insertId;
  }

  async getMenus(params?: { status?: number; menuType?: number }): Promise<SystemMenu[]> {
    const { status, menuType } = params || {};
    let sql = `SELECT * FROM system_menu WHERE deleted = 0`;
    const queryParams: any[] = [];

    if (status !== undefined) {
      sql += ` AND status = ?`;
      queryParams.push(status);
    }
    if (menuType !== undefined) {
      sql += ` AND menu_type = ?`;
      queryParams.push(menuType);
    }

    sql += ` ORDER BY sort_order ASC, id ASC`;

    const [rows]: any = await pool.execute(sql, queryParams);
    return rows.map(this.mapMenuRow);
  }

  async getMenuTree(): Promise<MenuTreeNode[]> {
    const menus = await this.getMenus({ status: 1 });
    return this.buildMenuTree(menus, 0);
  }

  private buildMenuTree(menus: SystemMenu[], parentId: number): MenuTreeNode[] {
    const result: MenuTreeNode[] = [];
    for (const menu of menus) {
      if (menu.parentId === parentId) {
        const children = this.buildMenuTree(menus, menu.id);
        result.push({
          ...menu,
          children
        });
      }
    }
    return result;
  }

  async updateMenu(menuId: number, data: Partial<SystemMenu>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.parentId !== undefined) { fields.push('parent_id = ?'); values.push(data.parentId); }
    if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name); }
    if (data.title !== undefined) { fields.push('title = ?'); values.push(data.title); }
    if (data.icon !== undefined) { fields.push('icon = ?'); values.push(data.icon); }
    if (data.path !== undefined) { fields.push('path = ?'); values.push(data.path); }
    if (data.component !== undefined) { fields.push('component = ?'); values.push(data.component); }
    if (data.permission !== undefined) { fields.push('permission = ?'); values.push(data.permission); }
    if (data.menuType !== undefined) { fields.push('menu_type = ?'); values.push(data.menuType); }
    if (data.sortOrder !== undefined) { fields.push('sort_order = ?'); values.push(data.sortOrder); }
    if (data.visible !== undefined) { fields.push('visible = ?'); values.push(data.visible ? 1 : 0); }
    if (data.status !== undefined) { fields.push('status = ?'); values.push(data.status); }

    if (fields.length === 0) return;

    values.push(menuId);
    await pool.execute(
      `UPDATE system_menu SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
      values
    );
  }

  async deleteMenu(menuId: number): Promise<void> {
    // 检查是否有子菜单
    const [children]: any = await pool.execute(
      `SELECT COUNT(*) as count FROM system_menu WHERE parent_id = ? AND deleted = 0`,
      [menuId]
    );

    if (children[0].count > 0) {
      throw new Error('存在子菜单，无法删除');
    }

    await pool.execute(
      `UPDATE system_menu SET deleted = 1, update_time = NOW() WHERE id = ?`,
      [menuId]
    );
  }

  // ========== 角色管理 ==========

  private mapRoleRow(row: any): SystemRole {
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      description: row.description,
      dataScope: row.data_scope,
      sortOrder: row.sort_order,
      status: row.status,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  async createRole(data: {
    code: string;
    name: string;
    description?: string;
    dataScope?: number;
    sortOrder?: number;
  }): Promise<number> {
    const [result]: any = await pool.execute(
      `INSERT INTO system_role
        (code, name, description, data_scope, sort_order)
       VALUES (?, ?, ?, ?, ?)`,
      [
        data.code,
        data.name,
        data.description || null,
        data.dataScope || DataScope.ALL,
        data.sortOrder || 0
      ]
    );
    return result.insertId;
  }

  async getRoles(params?: { status?: number }): Promise<SystemRole[]> {
    const { status } = params || {};
    let sql = `SELECT * FROM system_role WHERE deleted = 0`;
    const queryParams: any[] = [];

    if (status !== undefined) {
      sql += ` AND status = ?`;
      queryParams.push(status);
    }

    sql += ` ORDER BY sort_order ASC, id ASC`;

    const [rows]: any = await pool.execute(sql, queryParams);
    return rows.map(this.mapRoleRow);
  }

  async getRoleById(roleId: number): Promise<SystemRole | null> {
    const [rows]: any = await pool.execute(
      `SELECT r.*, GROUP_CONCAT(rm.menu_id) as menu_ids
       FROM system_role r
       LEFT JOIN role_menu rm ON r.id = rm.role_id
       WHERE r.id = ? AND r.deleted = 0
       GROUP BY r.id`,
      [roleId]
    );

    if (rows.length === 0) return null;

    const role = this.mapRoleRow(rows[0]);
    if (rows[0].menu_ids) {
      role.menuIds = rows[0].menu_ids.split(',').map(Number);
    }
    return role;
  }

  async updateRole(roleId: number, data: Partial<SystemRole>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.code !== undefined) { fields.push('code = ?'); values.push(data.code); }
    if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name); }
    if (data.description !== undefined) { fields.push('description = ?'); values.push(data.description); }
    if (data.dataScope !== undefined) { fields.push('data_scope = ?'); values.push(data.dataScope); }
    if (data.sortOrder !== undefined) { fields.push('sort_order = ?'); values.push(data.sortOrder); }
    if (data.status !== undefined) { fields.push('status = ?'); values.push(data.status); }

    if (fields.length === 0) return;

    values.push(roleId);
    await pool.execute(
      `UPDATE system_role SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
      values
    );
  }

  async deleteRole(roleId: number): Promise<void> {
    // 检查是否有用户关联
    const [users]: any = await pool.execute(
      `SELECT COUNT(*) as count FROM user_role WHERE role_id = ?`,
      [roleId]
    );

    if (users[0].count > 0) {
      throw new Error('角色已分配给用户，无法删除');
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 删除角色菜单关联
      await conn.execute(`DELETE FROM role_menu WHERE role_id = ?`, [roleId]);

      // 删除角色
      await conn.execute(
        `UPDATE system_role SET deleted = 1, update_time = NOW() WHERE id = ?`,
        [roleId]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  // ========== 权限管理 ==========

  async assignRoleMenus(roleId: number, menuIds: number[]): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 删除旧权限
      await conn.execute(`DELETE FROM role_menu WHERE role_id = ?`, [roleId]);

      // 添加新权限
      for (const menuId of menuIds) {
        await conn.execute(
          `INSERT INTO role_menu (role_id, menu_id) VALUES (?, ?)`,
          [roleId, menuId]
        );
      }

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  async getRoleMenus(roleId: number): Promise<number[]> {
    const [rows]: any = await pool.execute(
      `SELECT menu_id FROM role_menu WHERE role_id = ?`,
      [roleId]
    );
    return rows.map((row: any) => row.menu_id);
  }

  async getRolePermissions(roleId: number): Promise<string[]> {
    const [rows]: any = await pool.execute(
      `SELECT DISTINCT m.permission
       FROM role_menu rm
       JOIN system_menu m ON rm.menu_id = m.id
       WHERE rm.role_id = ? AND m.permission IS NOT NULL AND m.status = 1 AND m.deleted = 0`,
      [roleId]
    );
    return rows.map((row: any) => row.permission);
  }

  // ========== 用户角色管理 ==========

  async assignUserRoles(userId: number, roleIds: number[]): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 删除旧角色
      await conn.execute(`DELETE FROM user_role WHERE user_id = ?`, [userId]);

      // 添加新角色
      for (const roleId of roleIds) {
        await conn.execute(
          `INSERT INTO user_role (user_id, role_id) VALUES (?, ?)`,
          [userId, roleId]
        );
      }

    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  async getUserRoles(userId: number): Promise<SystemRole[]> {
    const [rows]: any = await pool.execute(
      `SELECT r.* FROM system_role r
       JOIN user_role ur ON r.id = ur.role_id
       WHERE ur.user_id = ? AND r.status = 1 AND r.deleted = 0`,
      [userId]
    );
    return rows.map(this.mapRoleRow);
  }

  async getUserPermissions(userId: number): Promise<string[]> {
    const [rows]: any = await pool.execute(
      `SELECT DISTINCT m.permission
       FROM user_role ur
       JOIN role_menu rm ON ur.role_id = rm.role_id
       JOIN system_menu m ON rm.menu_id = m.id
       WHERE ur.user_id = ? AND m.permission IS NOT NULL AND m.status = 1 AND m.deleted = 0`,
      [userId]
    );
    return rows.map((row: any) => row.permission);
  }

  async getUserMenus(userId: number): Promise<MenuTreeNode[]> {
    const [rows]: any = await pool.execute(
      `SELECT DISTINCT m.*
       FROM user_role ur
       JOIN role_menu rm ON ur.role_id = rm.role_id
       JOIN system_menu m ON rm.menu_id = m.id
       WHERE ur.user_id = ? AND m.visible = 1 AND m.status = 1 AND m.deleted = 0
       ORDER BY m.sort_order ASC, m.id ASC`,
      [userId]
    );

    const menus = rows.map(this.mapMenuRow);
    return this.buildMenuTree(menus, 0);
  }

  // 获取用户完整角色信息（登录用）
  async getUserRoleInfo(userId: number): Promise<UserRoleInfo> {
    const [roles, permissions, menus] = await Promise.all([
      this.getUserRoles(userId),
      this.getUserPermissions(userId),
      this.getUserMenus(userId)
    ]);

    return { roles, permissions, menus };
  }

  // 检查用户是否有权限
  async hasPermission(userId: number, permission: string): Promise<boolean> {
    const permissions = await this.getUserPermissions(userId);
    return permissions.includes(permission) || permissions.includes('*');
  }
}

export default new RoleMenuService();

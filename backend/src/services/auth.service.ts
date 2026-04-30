// backend/src/services/auth.service.ts

import jwt, { SignOptions } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import pool from '../config/database';
import redis from '../config/redis';
import { User, LoginParams, LoginResult, JwtPayload } from '../models/auth.model';
import roleMenuService from './roleMenu.service';
import logger from '../utils/logger';

const JWT_SECRET = process.env.JWT_SECRET || 'leave_system_secret_key_2026';
const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || '2h';
const JWT_REFRESH_EXPIRES_IN: string = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

const TOKEN_PREFIX = 'auth:token:';
const REFRESH_PREFIX = 'auth:refresh:';

function mapUserRow(row: any): User {
  return {
    id: row.id,
    username: row.username,
    password: row.password,
    name: row.name,
    avatar: row.avatar,
    email: row.email,
    phone: row.phone,
    gender: row.gender,
    department: row.department,
    studentNo: row.student_no,
    userType: row.user_type,
    status: row.status,
    lastLoginTime: row.last_login_time,
    lastLoginIp: row.last_login_ip,
    createTime: row.create_time,
    updateTime: row.update_time,
  };
}

export class AuthService {
  // 登录
  async login(params: LoginParams, ip?: string): Promise<LoginResult | null> {
    const [rows]: any = await pool.execute(
      `SELECT * FROM sys_users WHERE username = ? AND deleted = 0`,
      [params.username]
    );

    if (rows.length === 0) {
      return null;
    }

    const user = mapUserRow(rows[0]);

    if (user.status !== 1) {
      throw new Error('用户已被禁用');
    }

    const passwordMatch = await bcrypt.compare(params.password, user.password || '');
    if (!passwordMatch) {
      return null;
    }

    // 生成 JWT
    const payload: JwtPayload = {
      userId: user.id,
      username: user.username,
      userType: user.userType,
    };

    const signOptions: SignOptions = { expiresIn: JWT_EXPIRES_IN as any };
    const refreshOptions: SignOptions = { expiresIn: JWT_REFRESH_EXPIRES_IN as any };

    const token = jwt.sign(payload, JWT_SECRET, signOptions);
    const refreshToken = jwt.sign(payload, JWT_SECRET, refreshOptions);

    // 解析过期秒数
    const decoded = jwt.decode(token) as any;
    const expiresIn = decoded.exp - Math.floor(Date.now() / 1000);

    // 存储到 Redis
    await redis.set(`${TOKEN_PREFIX}${token}`, JSON.stringify(payload), 'EX', expiresIn);
    await redis.set(`${REFRESH_PREFIX}${refreshToken}`, JSON.stringify(payload), 'EX', 7 * 24 * 3600);

    // 更新最后登录信息
    await pool.execute(
      `UPDATE sys_users SET last_login_time = NOW(), last_login_ip = ? WHERE id = ?`,
      [ip || null, user.id]
    );

    // 获取角色权限
    const roleInfo = await roleMenuService.getUserRoleInfo(user.id);
    const roles = roleInfo.roles.map(r => r.code);
    const permissions = roleInfo.permissions;

    const { password, ...userInfo } = user;

    logger.info(`User ${user.username} logged in`);

    return {
      token,
      refreshToken,
      expiresIn,
      userInfo: {
        ...userInfo,
        roles,
        permissions,
      },
    };
  }

  // 验证 token
  async verifyToken(token: string): Promise<User | null> {
    try {
      // 先检查 Redis 中是否存在
      const cached = await redis.get(`${TOKEN_PREFIX}${token}`);
      if (!cached) {
        return null;
      }

      const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;

      const [rows]: any = await pool.execute(
        `SELECT * FROM sys_users WHERE id = ? AND deleted = 0`,
        [payload.userId]
      );

      if (rows.length === 0) {
        return null;
      }

      const user = mapUserRow(rows[0]);
      if (user.status !== 1) {
        return null;
      }

      return user;
    } catch (error) {
      return null;
    }
  }

  // 刷新 token
  async refreshToken(refreshToken: string): Promise<{ token: string; refreshToken: string; expiresIn: number } | null> {
    try {
      const cached = await redis.get(`${REFRESH_PREFIX}${refreshToken}`);
      if (!cached) {
        return null;
      }

      const payload = jwt.verify(refreshToken, JWT_SECRET) as JwtPayload;

      // 验证用户仍有效
      const [rows]: any = await pool.execute(
        `SELECT id, status FROM sys_users WHERE id = ? AND deleted = 0`,
        [payload.userId]
      );

      if (rows.length === 0 || rows[0].status !== 1) {
        await redis.del(`${REFRESH_PREFIX}${refreshToken}`);
        return null;
      }

      // 生成新 token
      const newPayload: JwtPayload = {
        userId: payload.userId,
        username: payload.username,
        userType: payload.userType,
      };

      const newToken = jwt.sign(newPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN as any });
      const newRefreshToken = jwt.sign(newPayload, JWT_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN as any });

      const decoded = jwt.decode(newToken) as any;
      const expiresIn = decoded.exp - Math.floor(Date.now() / 1000);

      // 删除旧 refresh token，存储新的
      await redis.del(`${REFRESH_PREFIX}${refreshToken}`);
      await redis.set(`${TOKEN_PREFIX}${newToken}`, JSON.stringify(newPayload), 'EX', expiresIn);
      await redis.set(`${REFRESH_PREFIX}${newRefreshToken}`, JSON.stringify(newPayload), 'EX', 7 * 24 * 3600);

      return { token: newToken, refreshToken: newRefreshToken, expiresIn };
    } catch (error) {
      return null;
    }
  }

  // 获取用户信息
  async getUserInfo(userId: number): Promise<Omit<User, 'password'> & { roles: string[]; permissions: string[] } | null> {
    const [rows]: any = await pool.execute(
      `SELECT * FROM sys_users WHERE id = ? AND deleted = 0`,
      [userId]
    );

    if (rows.length === 0) return null;

    const user = mapUserRow(rows[0]);
    const { password, ...userInfo } = user;

    const roleInfo = await roleMenuService.getUserRoleInfo(userId);
    const roles = roleInfo.roles.map(r => r.code);
    const permissions = roleInfo.permissions;

    return { ...userInfo, roles, permissions };
  }

  // 登出
  async logout(token: string): Promise<void> {
    await redis.del(`${TOKEN_PREFIX}${token}`);
    logger.info('User logged out');
  }

  // 获取所有用户
  async getAllUsers(params?: { keyword?: string; userType?: number; page?: number; pageSize?: number }): Promise<{ list: Omit<User, 'password'>[]; total: number }> {
    const { keyword, userType, page = 1, pageSize = 20 } = params || {};
    let where = `WHERE deleted = 0`;
    const queryParams: any[] = [];

    if (keyword) {
      where += ` AND (username LIKE ? OR name LIKE ? OR student_no LIKE ?)`;
      queryParams.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
    }
    if (userType !== undefined) {
      where += ` AND user_type = ?`;
      queryParams.push(userType);
    }

    const [countRows]: any = await pool.execute(
      `SELECT COUNT(*) as total FROM sys_users ${where}`,
      queryParams
    );

    const offset = (page - 1) * pageSize;
    const [rows]: any = await pool.execute(
      `SELECT * FROM sys_users ${where} ORDER BY id ASC LIMIT ? OFFSET ?`,
      [...queryParams, pageSize, offset]
    );

    return {
      list: rows.map((row: any) => {
        const { password, ...rest } = mapUserRow(row);
        return rest;
      }),
      total: countRows[0].total,
    };
  }

  // 创建用户
  async createUser(data: {
    username: string;
    password: string;
    name: string;
    userType: number;
    avatar?: string;
    email?: string;
    phone?: string;
    gender?: string;
    department?: string;
    studentNo?: string;
  }): Promise<number> {
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const [result]: any = await pool.execute(
      `INSERT INTO sys_users (username, password, name, user_type, avatar, email, phone, gender, department, student_no)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.username, hashedPassword, data.name, data.userType, data.avatar || null, data.email || null, data.phone || null, data.gender || null, data.department || null, data.studentNo || null]
    );

    return result.insertId;
  }

  // 修改密码
  async changePassword(userId: number, oldPassword: string, newPassword: string): Promise<void> {
    const [rows]: any = await pool.execute(
      `SELECT password FROM sys_users WHERE id = ? AND deleted = 0`,
      [userId]
    );

    if (rows.length === 0) {
      throw new Error('用户不存在');
    }

    const match = await bcrypt.compare(oldPassword, rows[0].password);
    if (!match) {
      throw new Error('原密码错误');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.execute(
      `UPDATE sys_users SET password = ?, update_time = NOW() WHERE id = ?`,
      [hashedPassword, userId]
    );
  }

  // 重置密码
  async resetPassword(userId: number, newPassword: string): Promise<void> {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.execute(
      `UPDATE sys_users SET password = ?, update_time = NOW() WHERE id = ?`,
      [hashedPassword, userId]
    );
  }

  // 更新用户状态
  async updateUserStatus(userId: number, status: number): Promise<void> {
    await pool.execute(
      `UPDATE sys_users SET status = ?, update_time = NOW() WHERE id = ?`,
      [status, userId]
    );
  }

  // 删除用户
  async deleteUser(userId: number): Promise<void> {
    await pool.execute(
      `UPDATE sys_users SET deleted = 1, update_time = NOW() WHERE id = ?`,
      [userId]
    );
  }
}

export default new AuthService();

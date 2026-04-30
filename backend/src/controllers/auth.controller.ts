// backend/src/controllers/auth.controller.ts

import { Request, Response } from 'express';
import authService from '../services/auth.service';
import logger from '../utils/logger';

export class AuthController {
  // 登录
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        res.status(400).json({
          code: 400,
          message: '用户名和密码为必填项',
          data: null
        });
        return;
      }

      const ip = req.ip || req.socket.remoteAddress;
      const result = await authService.login({ username, password }, ip);

      if (!result) {
        res.status(401).json({
          code: 401,
          message: '用户名或密码错误',
          data: null
        });
        return;
      }

      res.json({
        code: 200,
        message: '登录成功',
        data: result
      });
    } catch (error: any) {
      logger.error(`Login error: ${error}`);
      res.status(500).json({
        code: 500,
        message: error.message || '登录失败',
        data: null
      });
    }
  }

  // 获取用户信息
  async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        res.status(401).json({
          code: 401,
          message: '未登录',
          data: null
        });
        return;
      }

      const userInfo = await authService.getUserInfo(userId);

      if (!userInfo) {
        res.status(404).json({
          code: 404,
          message: '用户不存在',
          data: null
        });
        return;
      }

      res.json({
        code: 200,
        message: '获取成功',
        data: userInfo
      });
    } catch (error) {
      logger.error(`Get profile error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  // 登出
  async logout(req: Request, res: Response): Promise<void> {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');

      if (token) {
        await authService.logout(token);
      }

      res.json({
        code: 200,
        message: '登出成功',
        data: null
      });
    } catch (error) {
      logger.error(`Logout error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '登出失败',
        data: null
      });
    }
  }

  // 刷新 token
  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json({
          code: 400,
          message: 'refreshToken 为必填项',
          data: null
        });
        return;
      }

      const result = await authService.refreshToken(refreshToken);

      if (!result) {
        res.status(401).json({
          code: 401,
          message: '刷新令牌无效或已过期',
          data: null
        });
        return;
      }

      res.json({
        code: 200,
        message: '刷新成功',
        data: result
      });
    } catch (error: any) {
      logger.error(`Refresh token error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '刷新失败',
        data: null
      });
    }
  }

  // 修改密码
  async changePassword(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const { oldPassword, newPassword } = req.body;

      if (!oldPassword || !newPassword) {
        res.status(400).json({
          code: 400,
          message: '原密码和新密码为必填项',
          data: null
        });
        return;
      }

      await authService.changePassword(userId, oldPassword, newPassword);

      res.json({
        code: 200,
        message: '密码修改成功',
        data: null
      });
    } catch (error: any) {
      res.status(400).json({
        code: 400,
        message: error.message || '密码修改失败',
        data: null
      });
    }
  }

  // 获取用户列表
  async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const { keyword, userType, page, pageSize } = req.query;
      const result = await authService.getAllUsers({
        keyword: keyword as string,
        userType: userType ? parseInt(userType as string) : undefined,
        page: page ? parseInt(page as string) : 1,
        pageSize: pageSize ? parseInt(pageSize as string) : 20,
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: result
      });
    } catch (error) {
      logger.error(`Get all users error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }
}

export default new AuthController();

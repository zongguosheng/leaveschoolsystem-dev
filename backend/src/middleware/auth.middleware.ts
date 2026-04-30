// backend/src/middleware/auth.middleware.ts

import { Request, Response, NextFunction } from 'express';
import authService from '../services/auth.service';
import logger from '../utils/logger';

export async function authMiddleware(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      res.status(401).json({
        code: 401,
        message: '未提供认证令牌',
        data: null
      });
      return;
    }

    const user = await authService.verifyToken(token);

    if (!user) {
      res.status(401).json({
        code: 401,
        message: '登录已过期，请重新登录',
        data: null
      });
      return;
    }

    // 将用户信息附加到请求对象
    (req as any).user = user;

    next();
  } catch (error) {
    logger.error(`Auth middleware error: ${error}`);
    res.status(500).json({
      code: 500,
      message: '认证失败',
      data: null
    });
  }
}

// 可选认证中间件（不强制登录，但如果提供了token会解析用户信息）
export async function optionalAuthMiddleware(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (token) {
      const user = await authService.verifyToken(token);
      if (user) {
        (req as any).user = user;
      }
    }

    next();
  } catch (error) {
    next();
  }
}

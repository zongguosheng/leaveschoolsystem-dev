// backend/src/routes/auth.routes.ts

import { Router } from 'express';
import authController from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// 登录（公开）
router.post('/login', authController.login);

// 刷新 token（公开）
router.post('/refresh-token', authController.refreshToken);

// 获取用户信息（需要登录）
router.get('/profile', authMiddleware, authController.getProfile);

// 登出（需要登录）
router.post('/logout', authMiddleware, authController.logout);

// 修改密码（需要登录）
router.post('/change-password', authMiddleware, authController.changePassword);

// 获取用户列表
router.get('/users', authController.getAllUsers);

export default router;

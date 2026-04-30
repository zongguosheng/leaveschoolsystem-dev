import rateLimit from 'express-rate-limit';
import { config } from '../config';

// 辅助函数：生成安全的key
function generateKey(req: any): string {
  const userId = req.user?.userId?.toString();
  if (userId) return userId;

  const ip = req.ip || 'unknown';
  // 处理 IPv6 地址，替换所有特殊字符
  return ip.replace(/[^a-zA-Z0-9]/g, '_');
}

// 通用限流：所有 API 接口
export const generalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1分钟
  max: 100,            // 每分钟100次
  standardHeaders: true,
  legacyHeaders: false,
  validate: false, // 禁用所有验证
  keyGenerator: generateKey,
  handler: (req, res) => {
    res.status(429).json({
      code: 429,
      message: '请求过于频繁，请稍后再试',
      data: null,
      timestamp: Date.now()
    });
  },
  skip: (req) => {
    // 健康检查接口跳过限流
    return req.path === '/health';
  }
});

// 严格限流：关键业务接口
export const strictLimiter = rateLimit({
  windowMs: 60 * 1000, // 1分钟
  max: 10,             // 每分钟10次
  standardHeaders: true,
  legacyHeaders: false,
  validate: false, // 禁用所有验证
  keyGenerator: generateKey,
  handler: (req, res) => {
    res.status(429).json({
      code: 429,
      message: '操作过于频繁，请稍后再试',
      data: null,
      timestamp: Date.now()
    });
  }
});

// 登录限流：更严格的限制
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 5,                    // 15分钟内5次
  standardHeaders: true,
  legacyHeaders: false,
  validate: false, // 禁用所有验证
  keyGenerator: (req) => {
    // 登录接口使用 IP 作为 key
    return (req.ip || 'unknown').replace(/[^a-zA-Z0-9]/g, '_');
  },
  handler: (req, res) => {
    res.status(429).json({
      code: 429,
      message: '登录尝试次数过多，请15分钟后再试',
      data: null,
      timestamp: Date.now()
    });
  },
  skipSuccessfulRequests: true, // 成功请求不计入限制
});

// 导出限流配置（供监控使用）
export const rateLimitConfig = {
  general: { windowMs: 60 * 1000, max: 100 },
  strict: { windowMs: 60 * 1000, max: 10 },
  login: { windowMs: 15 * 60 * 1000, max: 5 },
};

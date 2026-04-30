import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config';
import routes from './routes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { generalLimiter, strictLimiter, loginLimiter } from './middleware/rateLimiter';
import logger from './utils/logger';

console.log('Loading Express app...');

const app = express();
console.log('Express app created');

// 安全中间件
app.use(helmet());

// CORS
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? false : '*',
  credentials: true
}));

// 请求日志
app.use(morgan('combined', {
  stream: {
    write: (message: string) => logger.info(message.trim())
  }
}));

// 解析JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 应用通用限流
app.use('/api/', generalLimiter);

// 关键接口严格限流
app.use('/api/v1/checkout', strictLimiter);           // 退寝办理
app.use('/api/v1/completion', strictLimiter);         // 办结单
app.use('/api/v1/boolean-record', strictLimiter);     // 是否环节办理
app.use('/api/v1/student/info-confirm', strictLimiter); // 信息确认

// 登录接口单独限流
app.use('/api/v1/auth/login', loginLimiter);

// 健康检查（跳过限流）
app.get('/health', (req, res) => {
  res.json({
    code: 200,
    message: '服务运行正常',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    },
    timestamp: Date.now()
  });
});

// API路由
app.use('/api/v1', routes);

// 404处理
app.use(notFoundHandler);

// 错误处理
app.use(errorHandler);

// 启动服务
const PORT = config.server.port;

app.listen(PORT, '0.0.0.0', () => {
  logger.info(`Server is running on http://0.0.0.0:${PORT}`);
  logger.info(`Environment: ${config.server.env}`);
});

export default app;

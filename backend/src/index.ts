// 应用入口文件
import dotenv from 'dotenv';
dotenv.config();

import pool, { checkDatabaseHealth, getPoolStatus } from './config/database';
import app from './app';

// 确保 app 导入不被优化
if (!app) console.error('App not loaded');

async function main() {
  console.log('Starting Leave Management Backend...');

  // 检查数据库健康状态（演示模式：失败不退出）
  const isHealthy = await checkDatabaseHealth();
  if (!isHealthy) {
    console.warn('Database connection failed. Running in demo mode...');
    // process.exit(1); // 演示模式不退出
  } else {
    console.log('Database connection established successfully.');
  }

  // 输出连接池状态
  const poolStatus = getPoolStatus();
  console.log('Pool Status:', poolStatus);
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

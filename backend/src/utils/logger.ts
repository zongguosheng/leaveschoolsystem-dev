// 简单的日志工具
const logger = {
  info: (message: string | object) => {
    console.log(`[INFO] ${new Date().toISOString()}`, message);
  },
  error: (message: string | object) => {
    console.error(`[ERROR] ${new Date().toISOString()}`, message);
  },
  warn: (message: string | object) => {
    console.warn(`[WARN] ${new Date().toISOString()}`, message);
  },
};

export default logger;

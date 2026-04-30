import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  database: process.env.DB_NAME || 'leave_system',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || ''
};

const rawPool = mysql.createPool({
  host: config.host,
  port: config.port,
  database: config.database,
  user: config.user,
  password: config.password,
  waitForConnections: true,
  connectionLimit: 200,
  queueLimit: 50,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
});

// 兼容层：某些 MySQL 环境下 execute (prepared statements) 会挂起
// 将 execute 重定向为 query，功能等价但使用文本协议
const originalGetConnection = rawPool.getConnection.bind(rawPool);

function patchConnection(conn: any): any {
  const origExecute = conn.execute.bind(conn);
  conn.execute = function(...args: any[]) {
    return conn.query.apply(conn, args);
  };
  return conn;
}

const pool = new Proxy(rawPool, {
  get(target, prop) {
    if (prop === 'execute') {
      return (target as any).query.bind(target);
    }
    if (prop === 'getConnection') {
      return async function() {
        const conn = await originalGetConnection();
        return patchConnection(conn);
      };
    }
    const value = (target as any)[prop];
    return typeof value === 'function' ? value.bind(target) : value;
  }
}) as mysql.Pool;

// 连接池监控
rawPool.on('acquire', (connection) => {
  console.log('Connection %d acquired', connection.threadId);
});

rawPool.on('enqueue', () => {
  console.log('Waiting for available connection slot');
});

rawPool.on('release', (connection) => {
  console.log('Connection %d released', connection.threadId);
});

// 健康检查
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    const connection = await pool.getConnection();
    await connection.query('SELECT 1');
    connection.release();
    return true;
  } catch (error) {
    console.error('Database health check failed:', error);
    return false;
  }
}

// 获取连接池状态
export function getPoolStatus() {
  return {
    connectionLimit: 200,
    queueLimit: 50,
  };
}

export default pool;
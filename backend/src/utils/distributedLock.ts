import redis from '../config/redis';
import { v4 as uuidv4 } from 'uuid';

interface LockOptions {
  timeout?: number;      // 锁超时时间（秒），默认10秒
  retry?: number;        // 重试次数，默认3次
  retryDelay?: number;   // 重试间隔（毫秒），默认100ms
}

export class DistributedLock {
  private static readonly LOCK_PREFIX = 'lock:';
  private static readonly DEFAULT_TIMEOUT = 10;
  private static readonly DEFAULT_RETRY = 3;
  private static readonly DEFAULT_RETRY_DELAY = 100;

  /**
   * 获取分布式锁
   */
  static async acquire(key: string, options: LockOptions = {}): Promise<string | null> {
    const {
      timeout = this.DEFAULT_TIMEOUT,
      retry = this.DEFAULT_RETRY,
      retryDelay = this.DEFAULT_RETRY_DELAY
    } = options;

    const token = uuidv4();
    const fullKey = `${this.LOCK_PREFIX}${key}`;

    for (let i = 0; i < retry; i++) {
      try {
        const result = await redis.set(fullKey, token, 'EX', timeout, 'NX');
        if (result === 'OK') {
          return token;
        }
      } catch (error) {
        console.error('Lock acquisition error:', error);
      }

      if (i < retry - 1) {
        await new Promise(resolve => setTimeout(resolve, retryDelay));
      }
    }

    return null;
  }

  /**
   * 释放分布式锁
   */
  static async release(key: string, token: string): Promise<boolean> {
    const fullKey = `${this.LOCK_PREFIX}${key}`;

    const luaScript = `
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("del", KEYS[1])
      else
        return 0
      end
    `;

    try {
      const result = await redis.eval(luaScript, 1, fullKey, token);
      return result === 1;
    } catch (error) {
      console.error('Lock release error:', error);
      return false;
    }
  }

  /**
   * 自动释放锁的包装函数
   */
  static async withLock<T>(
    key: string,
    fn: () => Promise<T>,
    options: LockOptions = {}
  ): Promise<T> {
    const token = await this.acquire(key, options);

    if (!token) {
      throw new Error('操作过于频繁，请稍后再试');
    }

    try {
      return await fn();
    } finally {
      await this.release(key, token);
    }
  }

  /**
   * 延长锁的过期时间
   */
  static async extend(key: string, token: string, additionalTime: number): Promise<boolean> {
    const fullKey = `${this.LOCK_PREFIX}${key}`;

    const luaScript = `
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("expire", KEYS[1], ARGV[2])
      else
        return 0
      end
    `;

    try {
      const result = await redis.eval(luaScript, 1, fullKey, token, additionalTime);
      return result === 1;
    } catch (error) {
      console.error('Lock extend error:', error);
      return false;
    }
  }

  /**
   * 检查锁是否存在
   */
  static async isLocked(key: string): Promise<boolean> {
    const fullKey = `${this.LOCK_PREFIX}${key}`;
    const result = await redis.exists(fullKey);
    return result === 1;
  }

  /**
   * 获取锁的剩余时间
   */
  static async getLockTTL(key: string): Promise<number> {
    const fullKey = `${this.LOCK_PREFIX}${key}`;
    return await redis.ttl(fullKey);
  }
}

export default DistributedLock;

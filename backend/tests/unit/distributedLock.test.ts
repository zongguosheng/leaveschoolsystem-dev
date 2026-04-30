import DistributedLock from '../../src/utils/distributedLock';
import redis from '../../src/config/redis';

describe('DistributedLock', () => {
  const testKey = 'test:lock';

  beforeEach(async () => {
    await redis.del(`lock:${testKey}`);
  });

  afterAll(async () => {
    await redis.del(`lock:${testKey}`);
  });

  test('should acquire lock successfully', async () => {
    const token = await DistributedLock.acquire(testKey);
    expect(token).not.toBeNull();
    await DistributedLock.release(testKey, token!);
  });

  test('should fail to acquire lock when already locked', async () => {
    const token1 = await DistributedLock.acquire(testKey);
    expect(token1).not.toBeNull();

    const token2 = await DistributedLock.acquire(testKey, { retry: 1 });
    expect(token2).toBeNull();

    await DistributedLock.release(testKey, token1!);
  });

  test('should release lock successfully', async () => {
    const token = await DistributedLock.acquire(testKey);
    const released = await DistributedLock.release(testKey, token!);
    expect(released).toBe(true);
  });

  test('should not release lock with wrong token', async () => {
    const token = await DistributedLock.acquire(testKey);
    const released = await DistributedLock.release(testKey, 'wrong-token');
    expect(released).toBe(false);
    await DistributedLock.release(testKey, token!);
  });

  test('should execute function with lock', async () => {
    const fn = jest.fn().mockResolvedValue('result');
    const result = await DistributedLock.withLock(testKey, fn);
    expect(result).toBe('result');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('should release lock even if function throws', async () => {
    const fn = jest.fn().mockRejectedValue(new Error('test error'));
    await expect(DistributedLock.withLock(testKey, fn)).rejects.toThrow('test error');
    const isLocked = await DistributedLock.isLocked(testKey);
    expect(isLocked).toBe(false);
  });

  test('should check if locked', async () => {
    expect(await DistributedLock.isLocked(testKey)).toBe(false);
    const token = await DistributedLock.acquire(testKey);
    expect(await DistributedLock.isLocked(testKey)).toBe(true);
    await DistributedLock.release(testKey, token!);
    expect(await DistributedLock.isLocked(testKey)).toBe(false);
  });

  test('should get lock TTL', async () => {
    const token = await DistributedLock.acquire(testKey, { timeout: 10 });
    const ttl = await DistributedLock.getLockTTL(testKey);
    expect(ttl).toBeGreaterThan(0);
    expect(ttl).toBeLessThanOrEqual(10);
    await DistributedLock.release(testKey, token!);
  });

  test('should extend lock', async () => {
    const token = await DistributedLock.acquire(testKey, { timeout: 5 });
    const extended = await DistributedLock.extend(testKey, token!, 10);
    expect(extended).toBe(true);
    const ttl = await DistributedLock.getLockTTL(testKey);
    expect(ttl).toBeGreaterThan(5);
    await DistributedLock.release(testKey, token!);
  });
});

import pool, { checkDatabaseHealth, getPoolStatus } from '../../src/config/database';

describe('Database Connection Pool', () => {
  afterAll(async () => {
    await pool.end();
  });

  test('should connect to database', async () => {
    const isHealthy = await checkDatabaseHealth();
    expect(isHealthy).toBe(true);
  });

  test('should get pool status', () => {
    const status = getPoolStatus();
    expect(status).toHaveProperty('connectionLimit');
    expect(status).toHaveProperty('queueLimit');
  });

  test('should handle concurrent queries', async () => {
    const promises = Array(50).fill(null).map(() =>
      pool.query('SELECT 1')
    );
    const results = await Promise.all(promises);
    expect(results).toHaveLength(50);
  });
});

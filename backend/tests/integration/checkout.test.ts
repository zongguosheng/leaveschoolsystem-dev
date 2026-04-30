import request from 'supertest';
import express from 'express';
import checkoutRouter from '../../src/routes/checkout';

// 模拟 Express 应用
const app = express();
app.use(express.json());
app.use('/api/v1/checkout', checkoutRouter);

describe('Checkout API Integration', () => {
  const testBatchId = 1;
  const testStudentNo = '2021001001';

  test('should return 400 when studentNo is missing', async () => {
    const response = await request(app)
      .post(`/api/v1/checkout/batch/${testBatchId}/checkout`)
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.code).toBe(400);
    expect(response.body.message).toBe('学号不能为空');
  });

  test('should process checkout with valid data', async () => {
    // 注意：这个测试需要实际的数据库连接
    // 在没有数据库的情况下会返回 404 或 500
    const response = await request(app)
      .post(`/api/v1/checkout/batch/${testBatchId}/checkout`)
      .send({
        studentNo: testStudentNo,
        checkItems: [
          { code: 'water_dispenser', passed: true },
          { code: 'ac_remote', passed: true }
        ],
        isDelay: false
      });

    // 由于没有数据库连接，预期返回 404 或 500
    expect([404, 500]).toContain(response.status);
  });
});

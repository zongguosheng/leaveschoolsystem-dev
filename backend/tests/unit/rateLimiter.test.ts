import request from 'supertest';
import express from 'express';
import { generalLimiter, strictLimiter, loginLimiter } from '../../src/middleware/rateLimiter';

describe('Rate Limiter Middleware', () => {
  describe('generalLimiter', () => {
    let app: express.Application;

    beforeEach(() => {
      app = express();
      app.use(generalLimiter);
      app.get('/test', (req, res) => res.json({ ok: true }));
    });

    test('should allow requests under limit', async () => {
      const response = await request(app).get('/test');
      expect(response.status).toBe(200);
      expect(response.body.ok).toBe(true);
    });

    test('should include rate limit headers', async () => {
      const response = await request(app).get('/test');
      expect(response.headers['ratelimit-limit']).toBeDefined();
      expect(response.headers['ratelimit-remaining']).toBeDefined();
    });
  });

  describe('strictLimiter', () => {
    let app: express.Application;

    beforeEach(() => {
      app = express();
      app.use(strictLimiter);
      app.get('/test', (req, res) => res.json({ ok: true }));
    });

    test('should allow requests under strict limit', async () => {
      const response = await request(app).get('/test');
      expect(response.status).toBe(200);
    });
  });

  describe('loginLimiter', () => {
    let app: express.Application;

    beforeEach(() => {
      app = express();
      app.use(loginLimiter);
      app.post('/login', (req, res) => res.json({ ok: true }));
    });

    test('should allow login requests under limit', async () => {
      const response = await request(app).post('/login');
      expect(response.status).toBe(200);
    });

    test('should skip successful requests', async () => {
      // 连续成功请求不应被限制
      for (let i = 0; i < 10; i++) {
        const response = await request(app).post('/login');
        expect(response.status).toBe(200);
      }
    });
  });
});

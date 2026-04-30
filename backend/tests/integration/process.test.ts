import request from 'supertest';
import app from '../../src/app';
import pool from '../../src/config/database';

describe('Process API Integration Tests', () => {
  let authToken: string;
  let testBatchId: number;
  let testStudentId: number;
  let testConfigId: number;

  beforeAll(async () => {
    // Get test auth token
    authToken = 'test-token';

    // Create test batch
    const [batchResult]: any = await pool.execute(
      `INSERT INTO sys_batch (name, year, status) VALUES (?, ?, ?)`,
      ['测试批次', 2026, 1]
    );
    testBatchId = batchResult.insertId;

    // Create test student
    const [studentResult]: any = await pool.execute(
      `INSERT INTO sys_student (student_no, name, batch_id) VALUES (?, ?, ?)`,
      ['TEST001', '测试学生', testBatchId]
    );
    testStudentId = studentResult.insertId;
  });

  afterAll(async () => {
    // Cleanup test data
    await pool.execute('DELETE FROM sys_student WHERE id = ?', [testStudentId]);
    await pool.execute('DELETE FROM sys_batch WHERE id = ?', [testBatchId]);
  });

  describe('POST /api/process/configs', () => {
    it('should create a new process config', async () => {
      const configData = {
        batchId: testBatchId,
        studentType: 'undergraduate',
        name: '测试流程',
        description: '用于测试的流程',
        groups: [
          {
            name: '基础确认',
            order: 1,
            nodes: [
              {
                nodeCode: 'info_confirm',
                name: '信息确认',
                isRequired: true,
                order: 1
              }
            ]
          }
        ]
      };

      const response = await request(app)
        .post('/api/process/configs')
        .set('Authorization', `Bearer ${authToken}`)
        .send(configData);

      expect(response.status).toBe(201);
      expect(response.body.code).toBe(200);
      expect(response.body.data.id).toBeDefined();

      testConfigId = response.body.data.id;
    });
  });

  describe('GET /api/process/configs/:batchId/:studentType', () => {
    it('should get process config', async () => {
      const response = await request(app)
        .get(`/api/process/configs/${testBatchId}/undergraduate`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.code).toBe(200);
      expect(response.body.data.name).toBe('测试流程');
      expect(response.body.data.groups).toHaveLength(1);
    });
  });

  describe('POST /api/process/initialize', () => {
    it('should initialize student process', async () => {
      const response = await request(app)
        .post('/api/process/initialize')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          studentId: testStudentId,
          batchId: testBatchId
        });

      expect(response.status).toBe(200);
      expect(response.body.code).toBe(200);
    });
  });

  describe('GET /api/process/progress/:studentId', () => {
    it('should get student progress', async () => {
      const response = await request(app)
        .get(`/api/process/progress/${testStudentId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.code).toBe(200);
      expect(response.body.data.studentId).toBe(testStudentId);
      expect(response.body.data.groups).toBeDefined();
    });
  });

  describe('DELETE /api/process/configs/:id', () => {
    it('should delete process config', async () => {
      const response = await request(app)
        .delete(`/api/process/configs/${testConfigId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.code).toBe(200);
    });
  });
});

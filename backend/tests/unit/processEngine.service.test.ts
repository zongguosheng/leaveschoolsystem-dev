// backend/src/services/processEngine.service.test.ts

import processEngineService from '../../src/services/processEngine.service';
import pool from '../../src/config/database';

jest.mock('../../src/config/database');

describe('ProcessEngineService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getStudentProgress', () => {
    it('should return student progress with groups and nodes', async () => {
      const mockExecute = jest.fn();
      (pool.execute as jest.Mock) = mockExecute;

      // 1. Student query - returns student with batch_id and student_type
      // 2. Config query - returns process config
      // 3. Groups query - returns empty groups (to simplify test)
      mockExecute
        .mockResolvedValueOnce([[{ id: 1, batch_id: 1, student_type: 'undergraduate' }]])
        .mockResolvedValueOnce([[{ id: 10, batch_id: 1, student_type: 'undergraduate', name: '本科生流程' }]])
        .mockResolvedValueOnce([[]]); // empty groups

      const result = await processEngineService.getStudentProgress(1);

      expect(result).toBeDefined();
      expect(result?.studentId).toBe(1);
      expect(result?.groups).toHaveLength(0);
    });

    it('should return null when student not found', async () => {
      const mockExecute = jest.fn();
      (pool.execute as jest.Mock) = mockExecute;

      mockExecute.mockResolvedValueOnce([[]]);

      const result = await processEngineService.getStudentProgress(999);

      expect(result).toBeNull();
    });

    it('should return null when config not found', async () => {
      const mockExecute = jest.fn();
      (pool.execute as jest.Mock) = mockExecute;

      mockExecute
        .mockResolvedValueOnce([[{ id: 1, batch_id: 1, student_type: 'undergraduate' }]])
        .mockResolvedValueOnce([[]]);

      const result = await processEngineService.getStudentProgress(1);

      expect(result).toBeNull();
    });
  });

  describe('canProcessNode', () => {
    it('should return true when all previous groups are completed', async () => {
      const mockExecute = jest.fn();
      (pool.execute as jest.Mock) = mockExecute;

      // Query for node info - node with group order 2 (not first group)
      mockExecute
        .mockResolvedValueOnce([[{ id: 200, group_id: 200, order: 2, config_id: 10, name: '清算办理' }]])
        // Query for previous groups (order < 2) - returns one group with order 1
        .mockResolvedValueOnce([[{ id: 100, order: 1 }]])
        // Query for incomplete required nodes in previous group - returns empty (all completed)
        .mockResolvedValueOnce([[]]);

      const result = await processEngineService.canProcessNode(1, 200);

      expect(result.allowed).toBe(true);
    });

    it('should return false when previous group has incomplete required nodes', async () => {
      const mockExecute = jest.fn();
      (pool.execute as jest.Mock) = mockExecute;

      // Query for node info - node with group order 2
      mockExecute
        .mockResolvedValueOnce([[{ id: 200, group_id: 200, order: 2, config_id: 10, name: '清算办理' }]])
        // Query for previous groups (order < 2) - returns one group
        .mockResolvedValueOnce([[{ id: 100, order: 1 }]])
        // Query for incomplete required nodes - returns one incomplete node
        .mockResolvedValueOnce([[{ id: 1000, node_code: 'info_confirm', is_required: 1 }]]);

      const result = await processEngineService.canProcessNode(1, 200);

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain('前置分组未完成');
    });

    it('should return false when node not found', async () => {
      const mockExecute = jest.fn();
      (pool.execute as jest.Mock) = mockExecute;

      mockExecute.mockResolvedValueOnce([[]]);

      const result = await processEngineService.canProcessNode(1, 999);

      expect(result.allowed).toBe(false);
      expect(result.reason).toBe('节点不存在');
    });

    it('should return true for first group (no previous groups)', async () => {
      const mockExecute = jest.fn();
      (pool.execute as jest.Mock) = mockExecute;

      // Node in first group (order 1) - no previous groups
      mockExecute
        .mockResolvedValueOnce([[{ id: 100, group_id: 100, order: 1, config_id: 10, name: '基础确认' }]])
        // Query for previous groups (order < 1) - returns empty
        .mockResolvedValueOnce([[]]);

      const result = await processEngineService.canProcessNode(1, 100);

      expect(result.allowed).toBe(true);
    });
  });

  describe('updateNodeStatus', () => {
    it('should create new status record when not exists', async () => {
      const mockExecute = jest.fn();
      const mockConnection = {
        execute: mockExecute,
        beginTransaction: jest.fn(),
        commit: jest.fn(),
        rollback: jest.fn(),
        release: jest.fn()
      };

      (pool.getConnection as jest.Mock).mockResolvedValue(mockConnection);
      mockExecute
        .mockResolvedValueOnce([[]])
        .mockResolvedValueOnce([{ insertId: 1 }]);

      await processEngineService.updateNodeStatus(1, 100, 1, 'started');

      expect(mockConnection.beginTransaction).toHaveBeenCalled();
      expect(mockConnection.commit).toHaveBeenCalled();
    });

    it('should update existing status record', async () => {
      const mockExecute = jest.fn();
      const mockConnection = {
        execute: mockExecute,
        beginTransaction: jest.fn(),
        commit: jest.fn(),
        rollback: jest.fn(),
        release: jest.fn()
      };

      (pool.getConnection as jest.Mock).mockResolvedValue(mockConnection);
      mockExecute
        .mockResolvedValueOnce([[{ id: 1 }]])
        .mockResolvedValueOnce([{ affectedRows: 1 }]);

      await processEngineService.updateNodeStatus(1, 100, 2, 'completed');

      expect(mockConnection.commit).toHaveBeenCalled();
    });
  });

  describe('skipNode', () => {
    it('should skip optional node successfully', async () => {
      const mockExecute = jest.fn();
      const mockConnection = {
        execute: mockExecute,
        beginTransaction: jest.fn(),
        commit: jest.fn(),
        rollback: jest.fn(),
        release: jest.fn()
      };

      (pool.execute as jest.Mock)
        .mockResolvedValueOnce([[{ is_required: 0 }]])
        .mockResolvedValueOnce([[{ id: 100, group_id: 100, order: 1, config_id: 10 }]])
        .mockResolvedValueOnce([[]]);

      (pool.getConnection as jest.Mock).mockResolvedValue(mockConnection);
      mockExecute
        .mockResolvedValueOnce([[]])
        .mockResolvedValueOnce([{ insertId: 1 }]);

      const result = await processEngineService.skipNode(1, 100, 'User skipped');

      expect(result.success).toBe(true);
    });

    it('should fail to skip required node', async () => {
      (pool.execute as jest.Mock).mockResolvedValueOnce([[{ is_required: 1 }]]);

      const result = await processEngineService.skipNode(1, 100);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('必填节点不能跳过');
    });

    it('should fail when node not found', async () => {
      (pool.execute as jest.Mock).mockResolvedValueOnce([[]]);

      const result = await processEngineService.skipNode(1, 999);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('节点不存在');
    });
  });

  describe('initializeStudentProcess', () => {
    it('should initialize student process successfully', async () => {
      const mockExecute = jest.fn();
      const mockConnection = {
        execute: mockExecute,
        beginTransaction: jest.fn(),
        commit: jest.fn(),
        rollback: jest.fn(),
        release: jest.fn()
      };

      mockExecute
        .mockResolvedValueOnce([[{ id: 1, batch_id: 1, student_type: 'undergraduate' }]])
        .mockResolvedValueOnce([[{ id: 10 }]])
        .mockResolvedValueOnce([[]])
        .mockResolvedValueOnce([[{ id: 100 }, { id: 101 }]])
        .mockResolvedValueOnce([{ insertId: 1 }])
        .mockResolvedValueOnce([{ insertId: 2 }]);

      (pool.getConnection as jest.Mock).mockResolvedValue(mockConnection);

      const result = await processEngineService.initializeStudentProcess(1);

      expect(result.success).toBe(true);
      expect(mockConnection.commit).toHaveBeenCalled();
    });

    it('should fail when student not found', async () => {
      const mockExecute = jest.fn();
      const mockConnection = {
        execute: mockExecute,
        beginTransaction: jest.fn(),
        commit: jest.fn(),
        rollback: jest.fn(),
        release: jest.fn()
      };

      mockExecute.mockResolvedValueOnce([[]]);
      (pool.getConnection as jest.Mock).mockResolvedValue(mockConnection);

      const result = await processEngineService.initializeStudentProcess(999);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('学生不存在');
    });

    it('should fail when config not found', async () => {
      const mockExecute = jest.fn();
      const mockConnection = {
        execute: mockExecute,
        beginTransaction: jest.fn(),
        commit: jest.fn(),
        rollback: jest.fn(),
        release: jest.fn()
      };

      mockExecute
        .mockResolvedValueOnce([[{ id: 1, batch_id: 1, student_type: 'undergraduate' }]])
        .mockResolvedValueOnce([[]]);

      (pool.getConnection as jest.Mock).mockResolvedValue(mockConnection);

      const result = await processEngineService.initializeStudentProcess(1);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('未找到对应的流程配置');
    });

    it('should fail when already initialized', async () => {
      const mockExecute = jest.fn();
      const mockConnection = {
        execute: mockExecute,
        beginTransaction: jest.fn(),
        commit: jest.fn(),
        rollback: jest.fn(),
        release: jest.fn()
      };

      mockExecute
        .mockResolvedValueOnce([[{ id: 1, batch_id: 1, student_type: 'undergraduate' }]])
        .mockResolvedValueOnce([[{ id: 10 }]])
        .mockResolvedValueOnce([[{ id: 1 }]]);

      (pool.getConnection as jest.Mock).mockResolvedValue(mockConnection);

      const result = await processEngineService.initializeStudentProcess(1);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('学生流程已初始化');
    });
  });
});


// backend/src/services/processConfig.service.test.ts

import processConfigService from '../../src/services/processConfig.service';
import pool from '../../src/config/database';

jest.mock('../../src/config/database');

describe('ProcessConfigService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createConfig', () => {
    it('should create a new process config with groups and nodes', async () => {
      const mockExecute = jest.fn();
      const mockBeginTransaction = jest.fn();
      const mockCommit = jest.fn();
      const mockRollback = jest.fn();
      const mockRelease = jest.fn();

      const mockConnection = {
        execute: mockExecute,
        beginTransaction: mockBeginTransaction,
        commit: mockCommit,
        rollback: mockRollback,
        release: mockRelease
      };

      (pool.getConnection as jest.Mock).mockResolvedValue(mockConnection);
      mockExecute
        .mockResolvedValueOnce([{ insertId: 1 }]) // config insert
        .mockResolvedValueOnce([{ insertId: 10 }]) // group insert
        .mockResolvedValueOnce([{ insertId: 100 }]); // node insert

      const config = {
        batchId: 1,
        studentType: 'undergraduate',
        name: '本科生离校流程',
        groups: [{
          name: '基础确认',
          order: 1,
          nodes: [{
            nodeCode: 'info_confirm',
            name: '信息确认',
            isRequired: true,
            order: 1
          }]
        }]
      };

      const result = await processConfigService.createConfig(config);

      expect(result).toBe(1);
      expect(mockBeginTransaction).toHaveBeenCalled();
      expect(mockCommit).toHaveBeenCalled();
      expect(mockRelease).toHaveBeenCalled();
    });
  });

  describe('getConfigByBatchAndType', () => {
    it('should return config with groups and nodes', async () => {
      const mockExecute = jest.fn();
      (pool.execute as jest.Mock) = mockExecute;

      mockExecute
        .mockResolvedValueOnce([[{ id: 1, batch_id: 1, student_type: 'undergraduate', name: '本科生离校流程' }]])
        .mockResolvedValueOnce([[{ id: 10, config_id: 1, name: '基础确认', order: 1 }]])
        .mockResolvedValueOnce([[{ id: 100, group_id: 10, node_code: 'info_confirm', name: '信息确认', is_required: 1, order: 1 }]]);

      const result = await processConfigService.getConfigByBatchAndType(1, 'undergraduate');

      expect(result).toBeDefined();
      expect(result?.id).toBe(1);
      expect(result?.groups).toHaveLength(1);
      expect(result?.groups[0].nodes).toHaveLength(1);
    });

    it('should return null if config not found', async () => {
      (pool.execute as jest.Mock).mockResolvedValueOnce([[]]);

      const result = await processConfigService.getConfigByBatchAndType(999, 'undergraduate');

      expect(result).toBeNull();
    });
  });
});

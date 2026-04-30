// backend/src/services/processNodeSetting.service.ts

import pool from '../config/database';
import { ProcessNodeSetting, HandleType } from '../models/processConfig.model';
import logger from '../utils/logger';
import { formatDateTime } from '../utils/format';

export class ProcessNodeSettingService {
  // 数据映射
  private mapRow(row: any): ProcessNodeSetting {
    return {
      id: row.id,
      nodeCode: row.node_code,
      batchId: row.batch_id,
      handleType: row.handle_type,
      configJson: row.config_json ? JSON.parse(row.config_json) : null,
      description: row.description,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  // 获取节点设置列表
  async getSettings(batchId?: number): Promise<ProcessNodeSetting[]> {
    let sql = `SELECT * FROM process_node_setting WHERE deleted = 0`;
    const params: any[] = [];

    if (batchId) {
      sql += ' AND (batch_id = ? OR batch_id IS NULL)';
      params.push(batchId);
    }

    sql += ' ORDER BY node_code';

    const [rows]: any = await pool.execute(sql, params);
    return rows.map(this.mapRow);
  }

  // 获取单个节点设置
  async getSettingByNodeCode(nodeCode: string, batchId?: number): Promise<ProcessNodeSetting | null> {
    let sql = `SELECT * FROM process_node_setting WHERE node_code = ? AND deleted = 0`;
    const params: any[] = [nodeCode];

    if (batchId) {
      sql += ' AND batch_id = ?';
      params.push(batchId);
    } else {
      sql += ' AND batch_id IS NULL';
    }

    const [rows]: any = await pool.execute(sql, params);
    if (rows.length === 0) return null;
    return this.mapRow(rows[0]);
  }

  // 创建或更新节点设置
  async upsertSetting(data: {
    nodeCode: string;
    batchId?: number;
    handleType: HandleType;
    configJson?: any;
    description?: string;
  }): Promise<number> {
    const existing = await this.getSettingByNodeCode(data.nodeCode, data.batchId);

    if (existing) {
      await pool.execute(
        `UPDATE process_node_setting SET handle_type = ?, config_json = ?, description = ?
         WHERE id = ?`,
        [data.handleType, data.configJson ? JSON.stringify(data.configJson) : null,
         data.description || null, existing.id]
      );
      return existing.id;
    } else {
      const [result]: any = await pool.execute(
        `INSERT INTO process_node_setting (node_code, batch_id, handle_type, config_json, description)
         VALUES (?, ?, ?, ?, ?)`,
        [data.nodeCode, data.batchId || null, data.handleType,
         data.configJson ? JSON.stringify(data.configJson) : null,
         data.description || null]
      );
      return result.insertId;
    }
  }

  // 删除节点设置
  async deleteSetting(id: number): Promise<void> {
    await pool.execute(
      `UPDATE process_node_setting SET deleted = 1 WHERE id = ?`,
      [id]
    );
  }

  // 获取办理方式选项
  getHandleTypeOptions(): { value: number; label: string }[] {
    return [
      { value: HandleType.AUTO, label: '自动' },
      { value: HandleType.STUDENT, label: '学生自办' },
      { value: HandleType.TEACHER, label: '教师办理' }
    ];
  }
}

export default new ProcessNodeSettingService();

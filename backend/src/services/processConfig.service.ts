// backend/src/services/processConfig.service.ts

import pool from '../config/database';
import {
  ProcessConfig,
  ProcessConfigWithGroups,
  ProcessGroup,
  ProcessGroupWithNodes,
  ProcessNode
} from '../models/processConfig.model';
import logger from '../utils/logger';

export class ProcessConfigService {
  // 创建流程配置（包含分组和节点）
  async createConfig(config: {
    batchId: number;
    studentType: string;
    name: string;
    description?: string;
    groups: {
      name: string;
      order: number;
      description?: string;
      nodes: {
        nodeCode: string;
        name: string;
        description?: string;
        isRequired: boolean;
        icon?: string;
        order: number;
      }[];
    }[];
  }): Promise<number> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 1. 创建流程配置
      const [configResult]: any = await conn.execute(
        `INSERT INTO process_config (batch_id, student_type, name, description)
         VALUES (?, ?, ?, ?)`,
        [config.batchId, config.studentType, config.name, config.description || null]
      );
      const configId = configResult.insertId;

      // 2. 创建分组
      for (const group of config.groups) {
        const [groupResult]: any = await conn.execute(
          `INSERT INTO process_group (config_id, name, \`order\`, description)
           VALUES (?, ?, ?, ?)`,
          [configId, group.name, group.order, group.description || null]
        );
        const groupId = groupResult.insertId;

        // 3. 创建节点
        for (const node of group.nodes) {
          await conn.execute(
            `INSERT INTO process_node (group_id, node_code, name, description, is_required, icon, \`order\`)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [groupId, node.nodeCode, node.name, node.description || null,
             node.isRequired ? 1 : 0, node.icon || null, node.order]
          );
        }
      }

      await conn.commit();
      return configId;
    } catch (error) {
      await conn.rollback();
      logger.error(`Create process config error: ${error}`);
      throw error;
    } finally {
      conn.release();
    }
  }

  // 根据批次ID和学生类型获取流程配置
  async getConfigByBatchAndType(batchId: number, studentType: string): Promise<ProcessConfigWithGroups | null> {
    // 1. 获取配置
    const [configRows]: any = await pool.execute(
      `SELECT id, batch_id, student_type, name, description, status, created_at, updated_at, deleted
       FROM process_config
       WHERE batch_id = ? AND student_type = ? AND deleted = 0 AND status = 1`,
      [batchId, studentType]
    );

    if (configRows.length === 0) {
      return null;
    }

    const config = this.mapConfigRow(configRows[0]);

    // 2. 获取分组
    const [groupRows]: any = await pool.execute(
      `SELECT id, config_id, name, \`order\`, description, created_at, updated_at, deleted
       FROM process_group
       WHERE config_id = ? AND deleted = 0
       ORDER BY \`order\` ASC`,
      [config.id]
    );

    const groups: ProcessGroupWithNodes[] = [];
    for (const groupRow of groupRows) {
      const group = this.mapGroupRow(groupRow) as ProcessGroupWithNodes;

      // 3. 获取节点
      const [nodeRows]: any = await pool.execute(
        `SELECT id, group_id, node_code, name, description, is_required, icon, \`order\`, created_at, updated_at, deleted
         FROM process_node
         WHERE group_id = ? AND deleted = 0
         ORDER BY \`order\` ASC`,
        [group.id]
      );

      group.nodes = nodeRows.map((row: any) => this.mapNodeRow(row));
      groups.push(group);
    }

    return {
      ...config,
      groups
    };
  }

  // 更新流程配置
  async updateConfig(configId: number, updates: {
    name?: string;
    description?: string;
    status?: number;
  }): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.description !== undefined) {
      fields.push('description = ?');
      values.push(updates.description);
    }
    if (updates.status !== undefined) {
      fields.push('status = ?');
      values.push(updates.status);
    }

    if (fields.length === 0) return;

    values.push(configId);
    await pool.execute(
      `UPDATE process_config SET ${fields.join(', ')}, updated_at = NOW() WHERE id = ?`,
      values
    );
  }

  // 删除流程配置（软删除）
  async deleteConfig(configId: number): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 软删除配置
      await conn.execute(
        `UPDATE process_config SET deleted = 1, updated_at = NOW() WHERE id = ?`,
        [configId]
      );

      // 软删除分组
      await conn.execute(
        `UPDATE process_group SET deleted = 1, updated_at = NOW() WHERE config_id = ?`,
        [configId]
      );

      // 软删除节点（通过group_id关联）
      await conn.execute(
        `UPDATE process_node SET deleted = 1, updated_at = NOW()
         WHERE group_id IN (SELECT id FROM process_group WHERE config_id = ?)`,
        [configId]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  // 根据配置ID获取流程配置
  async getConfigById(configId: number): Promise<ProcessConfigWithGroups | null> {
    const [configRows]: any = await pool.execute(
      `SELECT id, batch_id, student_type, name, description, status, created_at, updated_at, deleted
       FROM process_config
       WHERE id = ? AND deleted = 0`,
      [configId]
    );

    if (configRows.length === 0) {
      return null;
    }

    const config = this.mapConfigRow(configRows[0]);

    const [groupRows]: any = await pool.execute(
      `SELECT id, config_id, name, \`order\`, description, created_at, updated_at, deleted
       FROM process_group
       WHERE config_id = ? AND deleted = 0
       ORDER BY \`order\` ASC`,
      [config.id]
    );

    const groups: ProcessGroupWithNodes[] = [];
    for (const groupRow of groupRows) {
      const group = this.mapGroupRow(groupRow) as ProcessGroupWithNodes;

      const [nodeRows]: any = await pool.execute(
        `SELECT id, group_id, node_code, name, description, is_required, icon, \`order\`, created_at, updated_at, deleted
         FROM process_node
         WHERE group_id = ? AND deleted = 0
         ORDER BY \`order\` ASC`,
        [group.id]
      );

      group.nodes = nodeRows.map((row: any) => this.mapNodeRow(row));
      groups.push(group);
    }

    return {
      ...config,
      groups
    };
  }

  // 获取所有流程配置列表
  async getConfigList(batchId?: number): Promise<ProcessConfig[]> {
    let sql = `SELECT id, batch_id, student_type, name, description, status, created_at, updated_at, deleted
               FROM process_config
               WHERE deleted = 0`;
    const params: any[] = [];

    if (batchId) {
      sql += ' AND batch_id = ?';
      params.push(batchId);
    }

    sql += ' ORDER BY created_at DESC';

    const [rows]: any = await pool.execute(sql, params);
    return rows.map((row: any) => this.mapConfigRow(row));
  }

  // 获取所有节点代码（用于前端选择）
  getNodeCodeOptions(): { code: string; name: string; icon: string; color: string }[] {
    return [
      { code: 'info_confirm', name: '信息确认', icon: 'UserOutlined', color: '#1890ff' },
      { code: 'doc_verify', name: '资料核对', icon: 'FileSearchOutlined', color: '#1890ff' },
      { code: 'photo_collect', name: '照片采集', icon: 'CameraOutlined', color: '#faad14' },
      { code: 'finance', name: '财务清算', icon: 'CreditCardOutlined', color: '#52c41a' },
      { code: 'library', name: '图书归还', icon: 'BookOutlined', color: '#722ed1' },
      { code: 'dorm', name: '宿舍清算', icon: 'HomeOutlined', color: '#fa8c16' },
      { code: 'dorm_checkout', name: '退寝申请', icon: 'LogoutOutlined', color: '#eb2f96' },
      { code: 'certificate', name: '证书领取', icon: 'FileTextOutlined', color: '#13c2c2' },
      { code: 'final_exit', name: '离校办结', icon: 'CheckCircleOutlined', color: '#52c41a' },
    ];
  }

  // 发布流程配置
  async publishConfig(configId: number): Promise<void> {
    await pool.execute(
      `UPDATE process_config SET config_status = 1, updated_at = NOW() WHERE id = ?`,
      [configId]
    );
  }

  // 归档流程配置
  async archiveConfig(configId: number): Promise<void> {
    await pool.execute(
      `UPDATE process_config SET config_status = 2, updated_at = NOW() WHERE id = ?`,
      [configId]
    );
  }

  // 获取配置状态选项
  getConfigStatusOptions(): { value: number; label: string; color: string }[] {
    return [
      { value: 0, label: '草稿', color: '#909399' },
      { value: 1, label: '已发布', color: '#67C23A' },
      { value: 2, label: '已归档', color: '#E6A23C' }
    ];
  }

  // 数据映射方法
  private mapConfigRow(row: any): ProcessConfig {
    return {
      id: row.id,
      batchId: row.batch_id,
      studentType: row.student_type,
      name: row.name,
      description: row.description,
      status: row.status,
      configStatus: row.config_status || 0,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deleted: row.deleted
    };
  }

  private mapGroupRow(row: any): ProcessGroup {
    return {
      id: row.id,
      configId: row.config_id,
      name: row.name,
      order: row.order,
      description: row.description,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deleted: row.deleted
    };
  }

  private mapNodeRow(row: any): ProcessNode {
    return {
      id: row.id,
      groupId: row.group_id,
      nodeCode: row.node_code,
      name: row.name,
      description: row.description,
      isRequired: row.is_required === 1,
      icon: row.icon,
      order: row.order,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deleted: row.deleted
    };
  }
}

export default new ProcessConfigService();

import { pool } from '../config/database';
import { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import {
  ProcessConfig,
  ProcessGroup,
  ProcessNode,
  StudentProcessStatus,
  StudentProcessStatusResponse,
  GroupStatusView,
  NodeStatusView,
  CompleteNodeResult,
  CreateProcessConfigRequest,
  UpdateProcessConfigRequest,
  NodeStatus,
  GroupStatus,
  OverallStatus
} from '../types/process-engine.types';
import { NotFoundError, BadRequestError } from '../utils/errors';

export class ProcessEngineService {
  /**
   * 获取流程配置列表
   */
  async getConfigList(params: { batchId?: number; studentType?: string; page?: number; size?: number }) {
    const { batchId, studentType, page = 1, size = 20 } = params;

    let sql = `
      SELECT
        pc.*,
        COUNT(DISTINCT pg.id) as groupCount,
        COUNT(DISTINCT pn.id) as nodeCount
      FROM process_config pc
      LEFT JOIN process_group pg ON pc.id = pg.config_id
      LEFT JOIN process_node pn ON pg.id = pn.group_id
      WHERE pc.deleted = 0
    `;
    const values: any[] = [];

    if (batchId) {
      sql += ' AND pc.batch_id = ?';
      values.push(batchId);
    }

    if (studentType) {
      sql += ' AND pc.student_type = ?';
      values.push(studentType);
    }

    sql += ' GROUP BY pc.id ORDER BY pc.create_time DESC';

    const offset = (page - 1) * size;
    sql += ' LIMIT ? OFFSET ?';
    values.push(size, offset);

    const [rows] = await pool.execute<RowDataPacket[]>(sql, values);

    // 获取总数
    let countSql = 'SELECT COUNT(*) as total FROM process_config WHERE deleted = 0';
    const countValues: any[] = [];
    if (batchId) {
      countSql += ' AND batch_id = ?';
      countValues.push(batchId);
    }
    if (studentType) {
      countSql += ' AND student_type = ?';
      countValues.push(studentType);
    }
    const [countRows] = await pool.execute<RowDataPacket[]>(countSql, countValues);

    return {
      list: rows as ProcessConfig[],
      total: countRows[0].total,
      page,
      size
    };
  }

  /**
   * 获取流程配置详情
   */
  async getConfigById(configId: number): Promise<ProcessConfig & { groups: ProcessGroup[] }> {
    const [configRows] = await pool.execute<RowDataPacket[]>(
      'SELECT * FROM process_config WHERE id = ? AND deleted = 0',
      [configId]
    );

    if (configRows.length === 0) {
      throw new NotFoundError('流程配置不存在');
    }

    const config = configRows[0] as ProcessConfig;

    // 获取分组
    const [groupRows] = await pool.execute<RowDataPacket[]>(
      'SELECT * FROM process_group WHERE config_id = ? ORDER BY order_num',
      [configId]
    );

    const groups: ProcessGroup[] = [];
    for (const groupRow of groupRows) {
      const [nodeRows] = await pool.execute<RowDataPacket[]>(
        'SELECT * FROM process_node WHERE group_id = ? ORDER BY order_num',
        [groupRow.id]
      );
      groups.push({
        ...groupRow,
        nodes: nodeRows as ProcessNode[]
      } as ProcessGroup);
    }

    return { ...config, groups };
  }

  /**
   * 创建流程配置
   */
  async createConfig(data: CreateProcessConfigRequest, userId: number): Promise<ProcessConfig> {
    const conn = await pool.getConnection();

    try {
      await conn.beginTransaction();

      // 检查是否已存在相同批次和学生类型的配置
      const [existing] = await conn.execute<RowDataPacket[]>(
        'SELECT id FROM process_config WHERE batch_id = ? AND student_type = ? AND deleted = 0',
        [data.batchId, data.studentType]
      );

      if (existing.length > 0) {
        throw new BadRequestError('该批次和学生类型的流程配置已存在');
      }

      // 创建配置
      const [configResult] = await conn.execute<ResultSetHeader>(
        `INSERT INTO process_config (batch_id, student_type, name, description, status, create_user)
         VALUES (?, ?, ?, ?, 1, ?)`,
        [data.batchId, data.studentType, data.name, data.description, userId]
      );

      const configId = configResult.insertId;

      // 创建分组和节点
      for (const group of data.groups) {
        const [groupResult] = await conn.execute<ResultSetHeader>(
          `INSERT INTO process_group (config_id, name, order_num, description)
           VALUES (?, ?, ?, ?)`,
          [configId, group.name, group.order, group.description]
        );

        const groupId = groupResult.insertId;

        for (const node of group.nodes) {
          await conn.execute(
            `INSERT INTO process_node (group_id, node_code, name, description, icon, is_required, order_num, module_type, module_config)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [groupId, node.nodeCode, node.name, node.description, node.icon, node.isRequired, node.order, node.moduleType, JSON.stringify(node.moduleConfig || {})]
          );
        }
      }

      await conn.commit();

      return this.getConfigById(configId);
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  /**
   * 更新流程配置
   */
  async updateConfig(configId: number, data: UpdateProcessConfigRequest): Promise<ProcessConfig> {
    const conn = await pool.getConnection();

    try {
      await conn.beginTransaction();

      // 更新配置基本信息
      if (data.name !== undefined || data.description !== undefined || data.status !== undefined) {
        const updates: string[] = [];
        const values: any[] = [];

        if (data.name !== undefined) {
          updates.push('name = ?');
          values.push(data.name);
        }
        if (data.description !== undefined) {
          updates.push('description = ?');
          values.push(data.description);
        }
        if (data.status !== undefined) {
          updates.push('status = ?');
          values.push(data.status);
        }

        if (updates.length > 0) {
          await conn.execute(
            `UPDATE process_config SET ${updates.join(', ')} WHERE id = ?`,
            [...values, configId]
          );
        }
      }

      // 更新分组和节点（如果提供了groups）
      if (data.groups) {
        // 删除原有分组（级联删除节点）
        await conn.execute('DELETE FROM process_group WHERE config_id = ?', [configId]);

        // 创建新的分组和节点
        for (const group of data.groups) {
          const [groupResult] = await conn.execute<ResultSetHeader>(
            `INSERT INTO process_group (config_id, name, order_num, description)
             VALUES (?, ?, ?, ?)`,
            [configId, group.name, group.order, group.description]
          );

          const groupId = groupResult.insertId;

          for (const node of group.nodes) {
            await conn.execute(
              `INSERT INTO process_node (group_id, node_code, name, description, icon, is_required, order_num, module_type, module_config)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [groupId, node.nodeCode, node.name, node.description, node.icon, node.isRequired, node.order, node.moduleType, JSON.stringify(node.moduleConfig || {})]
            );
          }
        }
      }

      await conn.commit();

      return this.getConfigById(configId);
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  /**
   * 删除流程配置
   */
  async deleteConfig(configId: number): Promise<void> {
    await pool.execute(
      'UPDATE process_config SET deleted = 1 WHERE id = ?',
      [configId]
    );
  }

  /**
   * 根据批次和学生类型获取配置
   */
  async getConfigByBatchAndStudent(batchId: number, studentType: string): Promise<ProcessConfig> {
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT * FROM process_config WHERE batch_id = ? AND student_type = ? AND deleted = 0 AND status = 1',
      [batchId, studentType]
    );

    if (rows.length === 0) {
      throw new NotFoundError('该学生类型未配置流程');
    }

    return rows[0] as ProcessConfig;
  }

  /**
   * 初始化学生流程
   */
  async initStudentProcess(studentId: number, batchId: number, studentType: string): Promise<void> {
    const conn = await pool.getConnection();

    try {
      await conn.beginTransaction();

      // 获取流程配置
      const config = await this.getConfigByBatchAndStudent(batchId, studentType);

      // 检查是否已初始化
      const [existing] = await conn.execute<RowDataPacket[]>(
        'SELECT id FROM student_process_status WHERE student_id = ? AND batch_id = ? AND deleted = 0',
        [studentId, batchId]
      );

      if (existing.length > 0) {
        // 已初始化，跳过
        await conn.commit();
        return;
      }

      // 获取所有节点
      const [groupRows] = await conn.execute<RowDataPacket[]>(
        'SELECT id FROM process_group WHERE config_id = ? ORDER BY order_num',
        [config.id]
      );

      const allNodes: RowDataPacket[] = [];
      for (const group of groupRows) {
        const [nodeRows] = await conn.execute<RowDataPacket[]>(
          'SELECT id FROM process_node WHERE group_id = ? ORDER BY order_num',
          [group.id]
        );
        allNodes.push(...nodeRows);
      }

      // 初始化学生流程状态
      for (const node of allNodes) {
        await conn.execute(
          `INSERT INTO student_process_status (student_id, batch_id, config_id, node_id, status, create_time)
           VALUES (?, ?, ?, ?, 0, NOW())`,
          [studentId, batchId, config.id, node.id]
        );
      }

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  /**
   * 获取学生流程状态
   */
  async getStudentProcessStatus(studentId: number, batchId: number): Promise<StudentProcessStatusResponse> {
    // 获取配置
    const [configRows] = await pool.execute<RowDataPacket[]>(
      `SELECT pc.* FROM process_config pc
       JOIN student_process_status sps ON pc.id = sps.config_id
       WHERE sps.student_id = ? AND sps.batch_id = ? AND pc.deleted = 0
       LIMIT 1`,
      [studentId, batchId]
    );

    if (configRows.length === 0) {
      throw new NotFoundError('学生流程未初始化');
    }

    const config = configRows[0];

    // 获取分组和节点
    const [groupRows] = await pool.execute<RowDataPacket[]>(
      `SELECT pg.* FROM process_group pg
       JOIN process_config pc ON pg.config_id = pc.id
       JOIN student_process_status sps ON pc.id = sps.config_id
       WHERE sps.student_id = ? AND sps.batch_id = ?
       ORDER BY pg.order_num`,
      [studentId, batchId]
    );

    // 获取学生节点状态
    const [statusRows] = await pool.execute<RowDataPacket[]>(
      `SELECT sps.*, pn.group_id, pn.node_code, pn.name, pn.is_required, pn.order_num
       FROM student_process_status sps
       JOIN process_node pn ON sps.node_id = pn.id
       WHERE sps.student_id = ? AND sps.batch_id = ? AND sps.deleted = 0`,
      [studentId, batchId]
    );

    const result: StudentProcessStatusResponse = {
      studentId,
      batchId,
      configId: config.id,
      overallStatus: OverallStatus.NOT_STARTED,
      currentGroupId: null,
      groups: []
    };

    let allCompleted = true;
    let foundCurrentGroup = false;

    for (const groupRow of groupRows) {
      const groupNodes = statusRows.filter(s => s.group_id === groupRow.id);

      const groupStatus: GroupStatusView = {
        groupId: groupRow.id,
        groupName: groupRow.name,
        order: groupRow.order_num,
        status: GroupStatus.LOCKED,
        statusText: '锁定',
        completedCount: 0,
        totalCount: groupNodes.length,
        canProcess: false,
        nodes: []
      };

      for (const node of groupNodes) {
        const nodeView: NodeStatusView = {
          nodeId: node.node_id,
          nodeCode: node.node_code,
          name: node.name,
          isRequired: node.is_required === 1,
          status: node.status,
          statusText: this.getStatusText(node.status),
          canProcess: false,
          startedAt: node.started_at,
          completedAt: node.completed_at
        };

        if (node.status === NodeStatus.COMPLETED) {
          groupStatus.completedCount++;
        }

        groupStatus.nodes.push(nodeView);
      }

      // 计算组状态
      const requiredNodes = groupNodes.filter((n: any) => n.is_required === 1);
      const requiredCompleted = requiredNodes.filter((n: any) => n.status === NodeStatus.COMPLETED).length;

      if (requiredCompleted === requiredNodes.length) {
        groupStatus.status = GroupStatus.COMPLETED;
        groupStatus.statusText = '已完成';
      } else if (!foundCurrentGroup) {
        groupStatus.status = GroupStatus.PROCESSABLE;
        groupStatus.statusText = '可办理';
        groupStatus.canProcess = true;
        result.currentGroupId = groupRow.id;
        result.overallStatus = OverallStatus.IN_PROGRESS;
        foundCurrentGroup = true;

        // 设置组内可办理节点
        for (const node of groupStatus.nodes) {
          if (node.status === NodeStatus.NOT_STARTED || node.status === NodeStatus.IN_PROGRESS) {
            node.canProcess = true;
          }
        }
      } else {
        groupStatus.status = GroupStatus.LOCKED;
        groupStatus.statusText = '锁定';
        groupStatus.lockedReason = '请先完成前置组的所有必需节点';
        allCompleted = false;
      }

      result.groups.push(groupStatus);
    }

    if (allCompleted && foundCurrentGroup) {
      result.overallStatus = OverallStatus.COMPLETED;
    }

    return result;
  }

  /**
   * 开始办理节点
   */
  async startNode(nodeId: number, studentId: number, batchId: number): Promise<void> {
    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE student_process_status
       SET status = ?, started_at = NOW(), update_time = NOW()
       WHERE student_id = ? AND node_id = ? AND status = ?`,
      [NodeStatus.IN_PROGRESS, studentId, nodeId, NodeStatus.NOT_STARTED]
    );

    if (result.affectedRows === 0) {
      throw new BadRequestError('节点无法开始办理，可能已被办理或不存在');
    }
  }

  /**
   * 完成节点
   */
  async completeNode(nodeId: number, studentId: number, batchId: number, remark?: string): Promise<CompleteNodeResult> {
    const conn = await pool.getConnection();

    try {
      await conn.beginTransaction();

      // 更新节点状态
      const [updateResult] = await conn.execute<ResultSetHeader>(
        `UPDATE student_process_status
         SET status = ?, completed_at = NOW(), remark = ?, update_time = NOW()
         WHERE student_id = ? AND node_id = ? AND status = ?`,
        [NodeStatus.COMPLETED, remark, studentId, nodeId, NodeStatus.IN_PROGRESS]
      );

      if (updateResult.affectedRows === 0) {
        throw new BadRequestError('节点无法完成，可能未开始办理或不存在');
      }

      // 检查当前组是否完成
      const groupCompleted = await this.checkGroupCompleted(conn, studentId, nodeId);

      let nextUnlockNodes: number[] = [];

      if (groupCompleted) {
        // 解锁下一组
        nextUnlockNodes = await this.unlockNextGroup(conn, studentId, nodeId, batchId);
      }

      await conn.commit();

      // 计算整体进度
      const progress = await this.calculateProgress(studentId, batchId);

      return {
        completedNodeId: nodeId,
        nextUnlockNodes,
        groupCompleted,
        overallProgress: progress
      };
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  /**
   * 跳过节点（仅可选节点）
   */
  async skipNode(nodeId: number, studentId: number, batchId: number, reason?: string): Promise<void> {
    // 检查节点是否为可选
    const [nodeRows] = await pool.execute<RowDataPacket[]>(
      `SELECT pn.is_required FROM process_node pn
       JOIN student_process_status sps ON pn.id = sps.node_id
       WHERE sps.student_id = ? AND sps.node_id = ?`,
      [studentId, nodeId]
    );

    if (nodeRows.length === 0) {
      throw new NotFoundError('节点不存在');
    }

    if (nodeRows[0].is_required === 1) {
      throw new BadRequestError('必需节点不能跳过');
    }

    await pool.execute(
      `UPDATE student_process_status
       SET status = ?, remark = ?, completed_at = NOW(), update_time = NOW()
       WHERE student_id = ? AND node_id = ?`,
      [NodeStatus.SKIPPED, reason, studentId, nodeId]
    );
  }

  /**
   * 重置节点
   */
  async resetNode(nodeId: number, studentId: number, batchId: number, reason?: string): Promise<void> {
    await pool.execute(
      `UPDATE student_process_status
       SET status = ?, remark = ?, started_at = NULL, completed_at = NULL, update_time = NOW()
       WHERE student_id = ? AND node_id = ?`,
      [NodeStatus.NOT_STARTED, reason, studentId, nodeId]
    );
  }

  /**
   * 检查当前组是否完成
   */
  private async checkGroupCompleted(conn: any, studentId: number, nodeId: number): Promise<boolean> {
    const [rows]: any = await conn.execute(
      `SELECT
        COUNT(*) as total,
        SUM(CASE WHEN sps.status = ? THEN 1 ELSE 0 END) as completed
      FROM process_node pn
      JOIN student_process_status sps ON pn.id = sps.node_id
      WHERE sps.student_id = ? AND pn.group_id = (
        SELECT group_id FROM process_node WHERE id = ?
      ) AND pn.is_required = 1`,
      [NodeStatus.COMPLETED, studentId, nodeId]
    );

    return rows[0].total === rows[0].completed;
  }

  /**
   * 解锁下一组
   */
  private async unlockNextGroup(conn: any, studentId: number, completedNodeId: number, batchId: number): Promise<number[]> {
    // 获取当前组
    const [currentGroup]: any = await conn.execute(
      `SELECT pg.order_num, pg.config_id FROM process_group pg
       JOIN process_node pn ON pg.id = pn.group_id
       WHERE pn.id = ?`,
      [completedNodeId]
    );

    if (currentGroup.length === 0) {
      return [];
    }

    const currentOrder = currentGroup[0].order_num;
    const configId = currentGroup[0].config_id;

    // 查找下一组
    const [nextGroup]: any = await conn.execute(
      `SELECT id FROM process_group
       WHERE config_id = ? AND order_num > ?
       ORDER BY order_num LIMIT 1`,
      [configId, currentOrder]
    );

    if (nextGroup.length === 0) {
      return [];
    }

    const nextGroupId = nextGroup[0].id;

    // 获取下一组的节点
    const [nextNodes]: any = await conn.execute(
      `SELECT id FROM process_node WHERE group_id = ?`,
      [nextGroupId]
    );

    return nextNodes.map((n: any) => n.id);
  }

  /**
   * 计算整体进度
   */
  private async calculateProgress(studentId: number, batchId: number): Promise<number> {
    const [rows]: any = await pool.execute(
      `SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as completed
      FROM student_process_status
      WHERE student_id = ? AND batch_id = ? AND deleted = 0`,
      [NodeStatus.COMPLETED, studentId, batchId]
    );

    if (rows[0].total === 0) {
      return 0;
    }

    return Math.round((rows[0].completed / rows[0].total) * 100);
  }

  /**
   * 获取状态文本
   */
  private getStatusText(status: NodeStatus): string {
    const map: Record<NodeStatus, string> = {
      [NodeStatus.NOT_STARTED]: '未开始',
      [NodeStatus.IN_PROGRESS]: '进行中',
      [NodeStatus.COMPLETED]: '已完成',
      [NodeStatus.SKIPPED]: '已跳过'
    };
    return map[status] || '未知';
  }
}

export const processEngineService = new ProcessEngineService();

// backend/src/services/processEngine.service.ts

import pool from '../config/database';
import { NodeStatus } from '../models/processConfig.model';
import { StudentProcessProgress, GroupProgress, NodeProgress } from '../models/studentProcess.model';
import processConfigService from './processConfig.service';
import logger from '../utils/logger';

export class ProcessEngineService {
  // 获取学生办理进度
  async getStudentProgress(studentId: number): Promise<StudentProcessProgress | null> {
    try {
      // 1. 获取学生信息
      const [studentRows]: any = await pool.execute(
        `SELECT s.id, s.student_type, bs.batch_id FROM students s
         JOIN batch_student bs ON s.id = bs.student_id
         WHERE s.id = ? AND s.deleted = 0`,
        [studentId]
      );

      if (studentRows.length === 0) {
        return null;
      }

      const student = studentRows[0];

      // 2. 获取该学生对应的流程配置
      const [configRows]: any = await pool.execute(
        `SELECT id, batch_id, student_type, name FROM process_config
         WHERE batch_id = ? AND student_type = ? AND deleted = 0 AND status = 1`,
        [student.batch_id, student.student_type]
      );

      if (configRows.length === 0) {
        return null;
      }

      const config = configRows[0];

      // 3. 获取流程分组
      const [groupRows]: any = await pool.execute(
        `SELECT id, config_id, name, \`order\` FROM process_group
         WHERE config_id = ? AND deleted = 0
         ORDER BY \`order\` ASC`,
        [config.id]
      );

      const groups: GroupProgress[] = [];
      let overallStatus = 0; // 0未开始 1进行中 2已完成
      let hasInProgress = false;
      let allCompleted = true;

      for (const groupRow of groupRows) {
        // 4. 获取分组下的节点
        const [nodeRows]: any = await pool.execute(
          `SELECT id, group_id, node_code, name, is_required, \`order\`
           FROM process_node
           WHERE group_id = ? AND deleted = 0
           ORDER BY \`order\` ASC`,
          [groupRow.id]
        );

        const nodes: NodeProgress[] = [];
        let groupCompletedCount = 0;
        let groupTotalCount = nodeRows.length;

        for (const nodeRow of nodeRows) {
          // 5. 获取节点状态
          const [statusRows]: any = await pool.execute(
            `SELECT node_id, status, started_at, completed_at
             FROM student_process_status
             WHERE student_id = ? AND node_id = ?`,
            [studentId, nodeRow.id]
          );

          const statusRow = statusRows[0];
          const status = statusRow ? statusRow.status : NodeStatus.NOT_STARTED;

          if (status === NodeStatus.COMPLETED || status === NodeStatus.SKIPPED) {
            groupCompletedCount++;
          }
          if (status === NodeStatus.IN_PROGRESS) {
            hasInProgress = true;
          }
          if (status !== NodeStatus.COMPLETED && status !== NodeStatus.SKIPPED && nodeRow.is_required) {
            allCompleted = false;
          }

          // 检查节点是否可以办理（前置分组已完成）
          const canProcess = await this.checkNodeCanProcess(studentId, nodeRow.id, groupRow.order);

          nodes.push({
            nodeId: nodeRow.id,
            nodeCode: nodeRow.node_code,
            name: nodeRow.name,
            isRequired: nodeRow.is_required === 1,
            status: status,
            canProcess: canProcess,
            startedAt: statusRow?.started_at,
            completedAt: statusRow?.completed_at
          });
        }

        // 确定分组状态: 0锁定 1可办理 2已完成
        let groupStatus = 0;
        const prevGroupsCompleted = await this.checkPreviousGroupsCompleted(studentId, groupRow.order, config.id);

        if (groupCompletedCount === groupTotalCount && groupTotalCount > 0) {
          groupStatus = 2; // 已完成
        } else if (prevGroupsCompleted) {
          groupStatus = 1; // 可办理
        } else {
          groupStatus = 0; // 锁定
        }

        if (groupStatus === 1) hasInProgress = true;
        if (groupStatus !== 2) allCompleted = false;

        groups.push({
          groupId: groupRow.id,
          groupName: groupRow.name,
          order: groupRow.order,
          status: groupStatus,
          nodes: nodes
        });
      }

      // 计算总体状态
      if (allCompleted && groups.length > 0) {
        overallStatus = 2; // 已完成
      } else if (hasInProgress) {
        overallStatus = 1; // 进行中
      } else {
        overallStatus = 0; // 未开始
      }

      // 获取当前分组（第一个未完成的分组）
      const currentGroup = groups.find(g => g.status === 1);

      return {
        studentId: studentId,
        configId: config.id,
        overallStatus: overallStatus,
        currentGroupId: currentGroup?.groupId,
        groups: groups
      };
    } catch (error) {
      logger.error(`Get student progress error: ${error}`);
      throw error;
    }
  }

  // 检查节点是否可以办理
  async canProcessNode(studentId: number, nodeId: number): Promise<{ allowed: boolean; reason?: string }> {
    try {
      // 1. 获取节点所在分组
      const [nodeRows]: any = await pool.execute(
        `SELECT pn.id, pg.id as group_id, pg.order, pg.config_id
         FROM process_node pn
         JOIN process_group pg ON pn.group_id = pg.id
         WHERE pn.id = ? AND pn.deleted = 0`,
        [nodeId]
      );

      if (nodeRows.length === 0) {
        return { allowed: false, reason: '节点不存在' };
      }

      const nodeInfo = nodeRows[0];

      // 2. 检查前置分组是否完成
      const prevCompleted = await this.checkPreviousGroupsCompleted(studentId, nodeInfo.order, nodeInfo.config_id);

      if (!prevCompleted) {
        return { allowed: false, reason: '前置分组未完成' };
      }

      return { allowed: true };
    } catch (error) {
      logger.error(`Can process node error: ${error}`);
      throw error;
    }
  }

  // 更新节点状态
  async updateNodeStatus(
    studentId: number,
    nodeId: number,
    status: NodeStatus,
    remark?: string
  ): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 1. 检查是否已有状态记录
      const [existingRows]: any = await conn.execute(
        `SELECT id, status FROM student_process_status
         WHERE student_id = ? AND node_id = ?`,
        [studentId, nodeId]
      );

      const now = new Date();

      if (existingRows.length === 0) {
        // 2. 创建新记录
        let startedAt = null;
        let completedAt = null;

        if (status === NodeStatus.IN_PROGRESS) {
          startedAt = now;
        } else if (status === NodeStatus.COMPLETED || status === NodeStatus.SKIPPED) {
          startedAt = now;
          completedAt = now;
        }

        await conn.execute(
          `INSERT INTO student_process_status
           (student_id, node_id, status, remark, started_at, completed_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [studentId, nodeId, status, remark || null, startedAt, completedAt, now, now]
        );
      } else {
        // 3. 更新现有记录
        let startedAt = null;
        let completedAt = null;

        if (status === NodeStatus.IN_PROGRESS) {
          startedAt = now;
        } else if (status === NodeStatus.COMPLETED || status === NodeStatus.SKIPPED) {
          completedAt = now;
          // 如果之前没有开始时间，也设置为现在
          startedAt = existingRows[0].started_at || now;
        }

        await conn.execute(
          `UPDATE student_process_status
           SET status = ?, remark = ?, started_at = COALESCE(?, started_at),
               completed_at = ?, updated_at = ?
           WHERE student_id = ? AND node_id = ?`,
          [status, remark || null, startedAt, completedAt, now, studentId, nodeId]
        );
      }

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      logger.error(`Update node status error: ${error}`);
      throw error;
    } finally {
      conn.release();
    }
  }

  // 跳过节点（仅适用于可选节点）
  async skipNode(studentId: number, nodeId: number, remark?: string): Promise<{ success: boolean; reason?: string }> {
    try {
      // 1. 检查节点是否为可选节点
      const [nodeRows]: any = await pool.execute(
        `SELECT is_required FROM process_node WHERE id = ? AND deleted = 0`,
        [nodeId]
      );

      if (nodeRows.length === 0) {
        return { success: false, reason: '节点不存在' };
      }

      if (nodeRows[0].is_required === 1) {
        return { success: false, reason: '必填节点不能跳过' };
      }

      // 2. 检查是否可以办理
      const canProcess = await this.canProcessNode(studentId, nodeId);
      if (!canProcess.allowed) {
        return { success: false, reason: canProcess.reason };
      }

      // 3. 更新状态为已跳过
      await this.updateNodeStatus(studentId, nodeId, NodeStatus.SKIPPED, remark);

      return { success: true };
    } catch (error) {
      logger.error(`Skip node error: ${error}`);
      throw error;
    }
  }

  // 初始化学生流程
  async initializeStudentProcess(studentId: number): Promise<{ success: boolean; reason?: string }> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 1. 获取学生信息
      const [studentRows]: any = await conn.execute(
        `SELECT s.id, s.student_type, bs.batch_id FROM students s
         JOIN batch_student bs ON s.id = bs.student_id
         WHERE s.id = ? AND s.deleted = 0`,
        [studentId]
      );

      if (studentRows.length === 0) {
        return { success: false, reason: '学生不存在' };
      }

      const student = studentRows[0];

      // 2. 获取流程配置
      const [configRows]: any = await conn.execute(
        `SELECT id FROM process_config
         WHERE batch_id = ? AND student_type = ? AND deleted = 0 AND status = 1`,
        [student.batch_id, student.student_type]
      );

      if (configRows.length === 0) {
        return { success: false, reason: '未找到对应的流程配置' };
      }

      // 3. 检查是否已初始化
      const [existingRows]: any = await conn.execute(
        `SELECT id FROM student_process_status WHERE student_id = ? LIMIT 1`,
        [studentId]
      );

      if (existingRows.length > 0) {
        return { success: false, reason: '学生流程已初始化' };
      }

      // 4. 获取所有节点并创建初始状态记录
      const [nodeRows]: any = await conn.execute(
        `SELECT pn.id FROM process_node pn
         JOIN process_group pg ON pn.group_id = pg.id
         WHERE pg.config_id = ? AND pn.deleted = 0`,
        [configRows[0].id]
      );

      const now = new Date();
      for (const nodeRow of nodeRows) {
        await conn.execute(
          `INSERT INTO student_process_status
           (student_id, node_id, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?)`,
          [studentId, nodeRow.id, NodeStatus.NOT_STARTED, now, now]
        );
      }

      await conn.commit();
      return { success: true };
    } catch (error) {
      await conn.rollback();
      logger.error(`Initialize student process error: ${error}`);
      throw error;
    } finally {
      conn.release();
    }
  }

  // 辅助方法：检查前置分组是否完成
  private async checkPreviousGroupsCompleted(
    studentId: number,
    currentOrder: number,
    configId: number
  ): Promise<boolean> {
    // 获取所有前置分组
    const [prevGroups]: any = await pool.execute(
      `SELECT id FROM process_group
       WHERE config_id = ? AND \`order\` < ? AND deleted = 0`,
      [configId, currentOrder]
    );

    if (prevGroups.length === 0) {
      return true; // 没有前置分组，可以直接办理
    }

    // 检查每个前置分组的所有必填节点是否已完成
    for (const group of prevGroups) {
      const [incompleteNodes]: any = await pool.execute(
        `SELECT pn.id FROM process_node pn
         LEFT JOIN student_process_status sps
           ON pn.id = sps.node_id AND sps.student_id = ?
         WHERE pn.group_id = ? AND pn.is_required = 1 AND pn.deleted = 0
           AND (sps.status IS NULL OR (sps.status != ? AND sps.status != ?))`,
        [studentId, group.id, NodeStatus.COMPLETED, NodeStatus.SKIPPED]
      );

      if (incompleteNodes.length > 0) {
        return false;
      }
    }

    return true;
  }

  // 辅助方法：检查节点是否可以办理
  private async checkNodeCanProcess(studentId: number, nodeId: number, groupOrder: number): Promise<boolean> {
    // 获取节点所在分组的配置ID
    const [nodeRows]: any = await pool.execute(
      `SELECT pg.config_id, pg.order
       FROM process_node pn
       JOIN process_group pg ON pn.group_id = pg.id
       WHERE pn.id = ?`,
      [nodeId]
    );

    if (nodeRows.length === 0) {
      return false;
    }

    return await this.checkPreviousGroupsCompleted(studentId, nodeRows[0].order, nodeRows[0].config_id);
  }
}

export default new ProcessEngineService();

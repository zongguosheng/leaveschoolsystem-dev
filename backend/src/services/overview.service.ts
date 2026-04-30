// backend/src/services/overview.service.ts

import pool from '../config/database';
import logger from '../utils/logger';

export class OverviewService {
  /**
   * 获取批次整体办理统计
   */
  async getBatchOverview(batchId: number): Promise<{
    totalStudents: number;
    notStarted: number;
    inProgress: number;
    completed: number;
    completionRate: number;
    avgProgress: number;
  } | null> {
    try {
      const [rows]: any = await pool.execute(
        `SELECT
          COUNT(*) as total,
          SUM(CASE WHEN status = 0 THEN 1 ELSE 0 END) as not_started,
          SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as in_progress,
          SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as completed,
          AVG(progress) as avg_progress
         FROM batch_student
         WHERE batch_id = ? AND deleted = 0`,
        [batchId]
      );

      const stats = rows[0];
      const total = parseInt(stats.total) || 0;
      const completed = parseInt(stats.completed) || 0;

      return {
        totalStudents: total,
        notStarted: parseInt(stats.not_started) || 0,
        inProgress: parseInt(stats.in_progress) || 0,
        completed: completed,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
        avgProgress: Math.round(stats.avg_progress || 0)
      };
    } catch (error) {
      logger.error(`Get batch overview error: ${error}`);
      throw error;
    }
  }

  /**
   * 获取各环节办理统计
   */
  async getNodeStatistics(batchId: number): Promise<{
    nodeCode: string;
    nodeName: string;
    total: number;
    completed: number;
    inProgress: number;
    notStarted: number;
    completionRate: number;
  }[]> {
    try {
      // 获取批次下的流程配置
      const [configRows]: any = await pool.execute(
        `SELECT id FROM process_config
         WHERE batch_id = ? AND deleted = 0 AND status = 1`,
        [batchId]
      );

      if (configRows.length === 0) {
        return [];
      }

      const configIds = configRows.map((r: any) => r.id);
      const configIdPlaceholders = configIds.map(() => '?').join(',');

      // 获取所有节点
      const [nodeRows]: any = await pool.execute(
        `SELECT pn.node_code, pn.name
         FROM process_node pn
         JOIN process_group pg ON pn.group_id = pg.id
         WHERE pg.config_id IN (${configIdPlaceholders})
         AND pn.deleted = 0
         GROUP BY pn.node_code, pn.name`,
        configIds
      );

      if (nodeRows.length === 0) {
        return [];
      }

      // 获取该批次下的学生ID列表
      const [studentRows]: any = await pool.execute(
        `SELECT student_id FROM batch_student WHERE batch_id = ? AND deleted = 0`,
        [batchId]
      );

      const studentIds = studentRows.map((r: any) => r.student_id);
      if (studentIds.length === 0) {
        return nodeRows.map((row: any) => ({
          nodeCode: row.node_code,
          nodeName: row.name,
          total: 0,
          completed: 0,
          inProgress: 0,
          notStarted: 0,
          completionRate: 0
        }));
      }

      const studentIdPlaceholders = studentIds.map(() => '?').join(',');

      // 获取节点统计
      const results = [];
      for (const nodeRow of nodeRows) {
        // 获取该节点对应的所有node_id（可能有多个配置）
        const [nodeIds]: any = await pool.execute(
          `SELECT pn.id FROM process_node pn
           JOIN process_group pg ON pn.group_id = pg.id
           WHERE pn.node_code = ? AND pg.config_id IN (${configIdPlaceholders})
           AND pn.deleted = 0`,
          [nodeRow.node_code, ...configIds]
        );

        const nodeIdList = nodeIds.map((r: any) => r.id);
        const nodeIdPlaceholders = nodeIdList.map(() => '?').join(',');

        const [statusRows]: any = await pool.execute(
          `SELECT
            COUNT(*) as total,
            SUM(CASE WHEN status = 2 OR status = 3 THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as in_progress,
            SUM(CASE WHEN status = 0 THEN 1 ELSE 0 END) as not_started
           FROM student_process_status
           WHERE node_id IN (${nodeIdPlaceholders})
           AND student_id IN (${studentIdPlaceholders})`,
          [...nodeIdList, ...studentIds]
        );

        const stats = statusRows[0];
        const total = parseInt(stats.total) || studentIds.length;
        const completed = parseInt(stats.completed) || 0;

        results.push({
          nodeCode: nodeRow.node_code,
          nodeName: nodeRow.name,
          total: studentIds.length,
          completed: completed,
          inProgress: parseInt(stats.in_progress) || 0,
          notStarted: parseInt(stats.not_started) || (studentIds.length - completed),
          completionRate: studentIds.length > 0 ? Math.round((completed / studentIds.length) * 100) : 0
        });
      }

      return results;
    } catch (error) {
      logger.error(`Get node statistics error: ${error}`);
      throw error;
    }
  }

  /**
   * 按学院统计办理情况
   */
  async getDepartmentStatistics(batchId: number): Promise<{
    department: string;
    total: number;
    completed: number;
    inProgress: number;
    notStarted: number;
    completionRate: number;
    avgProgress: number;
  }[]> {
    try {
      const [rows]: any = await pool.execute(
        `SELECT
          COALESCE(department, '未分配') as department,
          COUNT(*) as total,
          SUM(CASE WHEN status = 0 THEN 1 ELSE 0 END) as not_started,
          SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as in_progress,
          SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as completed,
          AVG(progress) as avg_progress
         FROM batch_student
         WHERE batch_id = ? AND deleted = 0
         GROUP BY department
         ORDER BY total DESC`,
        [batchId]
      );

      return rows.map((row: any) => ({
        department: row.department,
        total: row.total,
        completed: row.completed,
        inProgress: row.in_progress,
        notStarted: row.not_started,
        completionRate: row.total > 0 ? Math.round((row.completed / row.total) * 100) : 0,
        avgProgress: Math.round(row.avg_progress || 0)
      }));
    } catch (error) {
      logger.error(`Get department statistics error: ${error}`);
      throw error;
    }
  }

  /**
   * 获取最近办理动态
   */
  async getRecentActivities(batchId: number, limit: number = 20): Promise<{
    studentName: string;
    studentNo: string;
    action: string;
    nodeName?: string;
    time: string;
  }[]> {
    try {
      const [rows]: any = await pool.execute(
        `SELECT
          bs.student_name,
          bs.student_no,
          pn.name as node_name,
          sps.status,
          sps.completed_at,
          sps.created_at
         FROM student_process_status sps
         JOIN batch_student bs ON sps.student_id = bs.student_id
         LEFT JOIN process_node pn ON sps.node_id = pn.id
         WHERE bs.batch_id = ? AND bs.deleted = 0
         AND sps.status IN (1, 2)
         ORDER BY COALESCE(sps.completed_at, sps.created_at) DESC
         LIMIT ?`,
        [batchId, limit]
      );

      return rows.map((row: any) => ({
        studentName: row.student_name,
        studentNo: row.student_no,
        action: row.status === 2 ? '完成了' : '开始办理',
        nodeName: row.node_name,
        time: row.completed_at || row.updated_at
      }));
    } catch (error) {
      logger.error(`Get recent activities error: ${error}`);
      throw error;
    }
  }

  /**
   * 获取办理趋势（按天统计）
   */
  async getDailyTrend(batchId: number, days: number = 30): Promise<{
    date: string;
    completed: number;
    started: number;
  }[]> {
    try {
      const [rows]: any = await pool.execute(
        `SELECT
          DATE(sps.completed_at) as date,
          COUNT(*) as completed
         FROM student_process_status sps
         JOIN batch_student bs ON sps.student_id = bs.student_id
         WHERE bs.batch_id = ? AND bs.deleted = 0
         AND sps.status = 2
         AND sps.completed_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
         GROUP BY DATE(sps.completed_at)
         ORDER BY date ASC`,
        [batchId, days]
      );

      // 填充没有数据的日期
      const result: { date: string; completed: number; started: number }[] = [];
      const today = new Date();
      const dateMap = new Map<string, number>(rows.map((r: any) => [r.date as string, parseInt(r.completed) || 0]));

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        result.push({
          date: dateStr,
          completed: dateMap.get(dateStr) || 0,
          started: 0 // 暂时不统计开始数
        });
      }

      return result;
    } catch (error) {
      logger.error(`Get daily trend error: ${error}`);
      throw error;
    }
  }
}

export default new OverviewService();

// backend/src/services/batch.service.ts

import pool from '../config/database';
import {
  Batch,
  BatchStudent,
  BatchQueryParams,
  BatchStatus,
  BatchStudentStatus
} from '../models/batch.model';
import logger from '../utils/logger';
import { formatDateTime, formatDate } from '../utils/format';

export class BatchService {
  /**
   * 创建批次
   */
  async createBatch(data: {
    name: string;
    startDate: string;
    endDate: string;
    studentTypes: string[];
    description?: string;
  }): Promise<number> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [result]: any = await conn.execute(
        `INSERT INTO leave_batch (name, start_date, end_date, student_types, description, status, student_count, completed_count)
         VALUES (?, ?, ?, ?, ?, 0, 0, 0)`,
        [data.name, data.startDate, data.endDate, data.studentTypes.join(','), data.description || null]
      );

      const batchId = result.insertId;
      await conn.commit();
      return batchId;
    } catch (error) {
      await conn.rollback();
      logger.error(`Create batch error: ${error}`);
      throw error;
    } finally {
      conn.release();
    }
  }

  /**
   * 根据ID获取批次
   */
  async getBatchById(id: number): Promise<Batch | null> {
    const [rows]: any = await pool.execute(
      `SELECT id, name, start_date, end_date, status, student_types, description,
              student_count, completed_count, create_user, create_time, update_time, deleted
       FROM leave_batch
       WHERE id = ? AND deleted = 0`,
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapBatchRow(rows[0]);
  }

  /**
   * 获取批次列表（支持分页和筛选）
   */
  async getBatchList(params: BatchQueryParams = {}): Promise<{ list: Batch[]; total: number }> {
    const { page = 1, size = 20, keyword, status } = params;

    let whereClause = 'WHERE deleted = 0';
    const queryParams: any[] = [];

    if (keyword) {
      whereClause += ' AND name LIKE ?';
      queryParams.push(`%${keyword}%`);
    }

    if (status !== undefined) {
      whereClause += ' AND status = ?';
      queryParams.push(status);
    }

    // 查询总数
    const [countRows]: any = await pool.execute(
      `SELECT COUNT(*) as total FROM leave_batch ${whereClause}`,
      queryParams
    );
    const total = countRows[0].total;

    // 查询列表
    const [rows]: any = await pool.execute(
      `SELECT id, name, start_date, end_date, status, student_types, description,
              student_count, completed_count, create_user, create_time, update_time, deleted
       FROM leave_batch
       ${whereClause}
       ORDER BY create_time DESC
       LIMIT ? OFFSET ?`,
      [...queryParams, size, (page - 1) * size]
    );

    return {
      list: rows.map((row: any) => this.mapBatchRow(row)),
      total
    };
  }

  /**
   * 更新批次
   */
  async updateBatch(id: number, data: Partial<Batch>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (data.startDate !== undefined) {
      fields.push('start_date = ?');
      values.push(data.startDate);
    }
    if (data.endDate !== undefined) {
      fields.push('end_date = ?');
      values.push(data.endDate);
    }
    if (data.studentTypes !== undefined) {
      fields.push('student_types = ?');
      values.push(data.studentTypes.join(','));
    }
    if (data.description !== undefined) {
      fields.push('description = ?');
      values.push(data.description);
    }
    if (data.status !== undefined) {
      fields.push('status = ?');
      values.push(data.status);
    }

    if (fields.length === 0) return;

    values.push(id);
    await pool.execute(
      `UPDATE leave_batch SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
      values
    );
  }

  /**
   * 删除批次（软删除）
   */
  async deleteBatch(id: number): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 软删除批次
      await conn.execute(
        `UPDATE leave_batch SET deleted = 1, update_time = NOW() WHERE id = ?`,
        [id]
      );

      // 软删除关联的学生记录
      await conn.execute(
        `UPDATE batch_student SET deleted = 1, update_time = NOW() WHERE batch_id = ?`,
        [id]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  /**
   * 批量导入学生到批次
   */
  async importStudents(batchId: number, students: {
    studentId: number;
    studentNo: string;
    studentName?: string;
    studentType: string;
    department?: string;
    major?: string;
    className?: string;
  }[]): Promise<void> {
    if (students.length === 0) return;

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const values = students.map(s =>
        `(${batchId}, ${s.studentId}, '${s.studentNo}', '${s.studentName || ''}', '${s.studentType}', '${s.department || ''}', '${s.major || ''}', '${s.className || ''}', 0, 0)`
      ).join(',');

      await conn.execute(
        `INSERT INTO batch_student (batch_id, student_id, student_no, student_name, student_type, department, major, class_name, status, progress)
         VALUES ${values}
         ON DUPLICATE KEY UPDATE
         student_name = VALUES(student_name),
         department = VALUES(department),
         major = VALUES(major),
         class_name = VALUES(class_name),
         update_time = NOW()`
      );

      // 更新批次学生数量统计
      await conn.execute(
        `UPDATE leave_batch SET student_count = (
          SELECT COUNT(*) FROM batch_student WHERE batch_id = ? AND deleted = 0
        ), update_time = NOW() WHERE id = ?`,
        [batchId, batchId]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      logger.error(`Import students error: ${error}`);
      throw error;
    } finally {
      conn.release();
    }
  }

  /**
   * 获取批次下的学生列表
   */
  async getBatchStudents(batchId: number, params: {
    page?: number;
    size?: number;
    keyword?: string;
    status?: number;
  } = {}): Promise<{ list: BatchStudent[]; total: number }> {
    const { page = 1, size = 20, keyword, status } = params;

    let whereClause = 'WHERE batch_id = ? AND deleted = 0';
    const queryParams: any[] = [batchId];

    if (keyword) {
      whereClause += ' AND (student_no LIKE ? OR student_name LIKE ?)';
      queryParams.push(`%${keyword}%`, `%${keyword}%`);
    }

    if (status !== undefined) {
      whereClause += ' AND status = ?';
      queryParams.push(status);
    }

    // 查询总数
    const [countRows]: any = await pool.execute(
      `SELECT COUNT(*) as total FROM batch_student ${whereClause}`,
      queryParams
    );
    const total = countRows[0].total;

    // 查询列表
    const [rows]: any = await pool.execute(
      `SELECT id, batch_id, student_id, student_no, student_name, student_type,
              department, major, class_name, status, progress, create_time, update_time
       FROM batch_student
       ${whereClause}
       ORDER BY student_no ASC
       LIMIT ? OFFSET ?`,
      [...queryParams, size, (page - 1) * size]
    );

    return {
      list: rows.map((row: any) => this.mapStudentRow(row)),
      total
    };
  }

  /**
   * 更新学生状态
   */
  async updateStudentStatus(batchId: number, studentId: number, status: BatchStudentStatus, progress: number): Promise<void> {
    await pool.execute(
      `UPDATE batch_student SET status = ?, progress = ?, update_time = NOW()
       WHERE batch_id = ? AND student_id = ?`,
      [status, progress, batchId, studentId]
    );

    // 更新批次完成统计
    await pool.execute(
      `UPDATE leave_batch SET completed_count = (
        SELECT COUNT(*) FROM batch_student WHERE batch_id = ? AND status = 2 AND deleted = 0
      ), update_time = NOW() WHERE id = ?`,
      [batchId, batchId]
    );
  }

  /**
   * 更新学生信息
   */
  async updateStudentInfo(batchId: number, studentId: number, data: {
    studentName?: string;
    department?: string;
    major?: string;
    className?: string;
    status?: BatchStudentStatus;
    progress?: number;
  }): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.studentName !== undefined) {
      fields.push('student_name = ?');
      values.push(data.studentName);
    }
    if (data.department !== undefined) {
      fields.push('department = ?');
      values.push(data.department);
    }
    if (data.major !== undefined) {
      fields.push('major = ?');
      values.push(data.major);
    }
    if (data.className !== undefined) {
      fields.push('class_name = ?');
      values.push(data.className);
    }
    if (data.status !== undefined) {
      fields.push('status = ?');
      values.push(data.status);
    }
    if (data.progress !== undefined) {
      fields.push('progress = ?');
      values.push(data.progress);
    }

    if (fields.length === 0) return;

    values.push(batchId, studentId);
    await pool.execute(
      `UPDATE batch_student SET ${fields.join(', ')}, update_time = NOW()
       WHERE batch_id = ? AND student_id = ? AND deleted = 0`,
      values
    );

    // 更新批次完成统计
    await pool.execute(
      `UPDATE leave_batch SET completed_count = (
        SELECT COUNT(*) FROM batch_student WHERE batch_id = ? AND status = 2 AND deleted = 0
      ), update_time = NOW() WHERE id = ?`,
      [batchId, batchId]
    );
  }

  /**
   * 移除学生从批次
   */
  async removeStudent(batchId: number, studentId: number): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 软删除学生
      await conn.execute(
        `UPDATE batch_student SET deleted = 1, update_time = NOW()
         WHERE batch_id = ? AND student_id = ?`,
        [batchId, studentId]
      );

      // 更新批次学生数量
      await conn.execute(
        `UPDATE leave_batch SET student_count = (
          SELECT COUNT(*) FROM batch_student WHERE batch_id = ? AND deleted = 0
        ), update_time = NOW() WHERE id = ?`,
        [batchId, batchId]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  /**
   * 获取批次统计信息
   */
  async getBatchStatistics(batchId: number): Promise<{
    totalStudents: number;
    notStarted: number;
    inProgress: number;
    completed: number;
    completionRate: number;
    averageProgress: number;
  }> {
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
      averageProgress: Math.round(stats.avg_progress || 0)
    };
  }

  /**
   * 数据映射：批次
   */
  private mapBatchRow(row: any): Batch {
    return {
      id: row.id,
      name: row.name,
      startDate: formatDate(row.start_date),
      endDate: formatDate(row.end_date),
      status: row.status,
      studentTypes: row.student_types ? row.student_types.split(',') : [],
      description: row.description,
      studentCount: row.student_count,
      completedCount: row.completed_count,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  /**
   * 数据映射：学生
   */
  private mapStudentRow(row: any): BatchStudent {
    return {
      id: row.id,
      batchId: row.batch_id,
      studentId: row.student_id,
      studentNo: row.student_no,
      studentName: row.student_name,
      studentType: row.student_type,
      department: row.department,
      major: row.major,
      className: row.class_name,
      status: row.status,
      progress: row.progress,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: 0
    };
  }

  /**
   * 获取归档批次列表
   */
  async getArchivedBatchList(params: {
    page?: number;
    size?: number;
    keyword?: string;
    year?: string;
  } = {}): Promise<{ list: Batch[]; total: number }> {
    const { page = 1, size = 20, keyword, year } = params;

    let whereClause = 'WHERE deleted = 0 AND status = 3'; // 只查询已归档批次
    const queryParams: any[] = [];

    if (keyword) {
      whereClause += ' AND name LIKE ?';
      queryParams.push(`%${keyword}%`);
    }

    if (year) {
      whereClause += ' AND YEAR(start_date) = ?';
      queryParams.push(year);
    }

    // 查询总数
    const [countRows]: any = await pool.execute(
      `SELECT COUNT(*) as total FROM leave_batch ${whereClause}`,
      queryParams
    );
    const total = countRows[0].total;

    // 查询列表
    const [rows]: any = await pool.execute(
      `SELECT id, name, start_date, end_date, status, student_types, description,
              student_count, completed_count, create_user, create_time, update_time, deleted
       FROM leave_batch
       ${whereClause}
       ORDER BY end_date DESC
       LIMIT ? OFFSET ?`,
      [...queryParams, size, (page - 1) * size]
    );

    return {
      list: rows.map((row: any) => this.mapBatchRow(row)),
      total
    };
  }

  /**
   * 获取归档批次学生数据（只读）
   */
  async getArchivedBatchStudents(batchId: number, params: {
    page?: number;
    size?: number;
    keyword?: string;
    status?: number;
    department?: string;
  } = {}): Promise<{ list: BatchStudent[]; total: number }> {
    const { page = 1, size = 20, keyword, status, department } = params;

    // 验证批次是否已归档
    const [batchRows]: any = await pool.execute(
      `SELECT status FROM leave_batch WHERE id = ? AND deleted = 0`,
      [batchId]
    );

    if (batchRows.length === 0) {
      throw new Error('批次不存在');
    }

    if (batchRows[0].status !== BatchStatus.ARCHIVED) {
      throw new Error('该批次尚未归档');
    }

    let whereClause = 'WHERE batch_id = ? AND deleted = 0';
    const queryParams: any[] = [batchId];

    if (keyword) {
      whereClause += ' AND (student_no LIKE ? OR student_name LIKE ?)';
      queryParams.push(`%${keyword}%`, `%${keyword}%`);
    }

    if (status !== undefined) {
      whereClause += ' AND status = ?';
      queryParams.push(status);
    }

    if (department) {
      whereClause += ' AND department = ?';
      queryParams.push(department);
    }

    // 查询总数
    const [countRows]: any = await pool.execute(
      `SELECT COUNT(*) as total FROM batch_student ${whereClause}`,
      queryParams
    );
    const total = countRows[0].total;

    // 查询列表
    const [rows]: any = await pool.execute(
      `SELECT id, batch_id, student_id, student_no, student_name, student_type,
              department, major, class_name, status, progress, create_time, update_time
       FROM batch_student
       ${whereClause}
       ORDER BY student_no ASC
       LIMIT ? OFFSET ?`,
      [...queryParams, size, (page - 1) * size]
    );

    return {
      list: rows.map((row: any) => this.mapStudentRow(row)),
      total
    };
  }

  /**
   * 获取归档批次统计（详细）
   */
  async getArchivedBatchDetail(batchId: number): Promise<{
    batch: Batch;
    statistics: {
      totalStudents: number;
      completed: number;
      notCompleted: number;
      completionRate: number;
    };
    departmentStats: { department: string; count: number; completed: number }[];
  } | null> {
    // 获取批次信息
    const batch = await this.getBatchById(batchId);
    if (!batch || batch.status !== BatchStatus.ARCHIVED) {
      return null;
    }

    // 获取基础统计
    const stats = await this.getBatchStatistics(batchId);

    // 按学院统计
    const [deptRows]: any = await pool.execute(
      `SELECT department,
              COUNT(*) as count,
              SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as completed
       FROM batch_student
       WHERE batch_id = ? AND deleted = 0
       GROUP BY department
       ORDER BY count DESC`,
      [batchId]
    );

    return {
      batch,
      statistics: {
        totalStudents: stats.totalStudents,
        completed: stats.completed,
        notCompleted: stats.totalStudents - stats.completed,
        completionRate: stats.completionRate
      },
      departmentStats: deptRows.map((row: any) => ({
        department: row.department || '未分配',
        count: row.count,
        completed: row.completed
      }))
    };
  }
}

export default new BatchService();

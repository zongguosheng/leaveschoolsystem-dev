// backend/src/services/boolean.service.ts

import pool from '../config/database';
import {
  BooleanLinkConfig,
  StudentBooleanStatus,
  BooleanAuditLog,
  BooleanStatus,
  AuditAction,
  StudentBooleanSummary,
  BooleanStatistics,
  BatchAuditParams,
  BooleanLinkType
} from '../models/boolean.model';
import logger from '../utils/logger';
import { formatDateTime } from '../utils/format';

export class BooleanService {
  // 数据映射：环节配置
  private mapConfigRow(row: any): BooleanLinkConfig {
    return {
      id: row.id,
      batchId: row.batch_id,
      code: row.code,
      name: row.name,
      description: row.description,
      linkType: row.link_type,
      dataSource: row.data_source,
      isRequired: row.is_required === 1,
      sortOrder: row.sort_order,
      status: row.status,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  // 数据映射：学生环节状态
  private mapStatusRow(row: any): StudentBooleanStatus {
    return {
      id: row.id,
      batchId: row.batch_id,
      studentId: row.student_id,
      linkId: row.link_id,
      linkName: row.link_name,
      linkCode: row.link_code,
      linkType: row.link_type,
      status: row.status,
      autoResult: row.auto_result === null ? undefined : row.auto_result === 1,
      auditResult: row.audit_result === null ? undefined : row.audit_result === 1,
      auditTime: formatDateTime(row.audit_time),
      auditor: row.auditor,
      auditRemark: row.audit_remark,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time)
    };
  }

  // ========== 环节配置管理 ==========

  // 创建环节配置
  async createLinkConfig(data: {
    batchId: number;
    code: string;
    name: string;
    description?: string;
    linkType?: number;
    dataSource?: string;
    isRequired?: boolean;
    sortOrder?: number;
  }): Promise<number> {
    const [result]: any = await pool.execute(
      `INSERT INTO boolean_link_config
        (batch_id, code, name, description, link_type, data_source, is_required, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.batchId,
        data.code,
        data.name,
        data.description || null,
        data.linkType || BooleanLinkType.SYSTEM,
        data.dataSource || null,
        data.isRequired !== false ? 1 : 0,
        data.sortOrder || 0
      ]
    );
    return result.insertId;
  }

  // 获取环节配置列表
  async getLinkConfigs(batchId: number, includeDisabled?: boolean): Promise<BooleanLinkConfig[]> {
    let sql = `SELECT * FROM boolean_link_config WHERE batch_id = ? AND deleted = 0`;
    const params: any[] = [batchId];

    if (!includeDisabled) {
      sql += ` AND status = 1`;
    }
    sql += ` ORDER BY sort_order ASC, id ASC`;

    const [rows]: any = await pool.execute(sql, params);
    return rows.map(this.mapConfigRow);
  }

  // 更新环节配置
  async updateLinkConfig(linkId: number, data: Partial<BooleanLinkConfig>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (data.description !== undefined) {
      fields.push('description = ?');
      values.push(data.description);
    }
    if (data.linkType !== undefined) {
      fields.push('link_type = ?');
      values.push(data.linkType);
    }
    if (data.dataSource !== undefined) {
      fields.push('data_source = ?');
      values.push(data.dataSource);
    }
    if (data.isRequired !== undefined) {
      fields.push('is_required = ?');
      values.push(data.isRequired ? 1 : 0);
    }
    if (data.sortOrder !== undefined) {
      fields.push('sort_order = ?');
      values.push(data.sortOrder);
    }
    if (data.status !== undefined) {
      fields.push('status = ?');
      values.push(data.status);
    }

    if (fields.length === 0) return;

    values.push(linkId);
    await pool.execute(
      `UPDATE boolean_link_config SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
      values
    );
  }

  // 删除环节配置
  async deleteLinkConfig(linkId: number): Promise<void> {
    await pool.execute(
      `UPDATE boolean_link_config SET deleted = 1, update_time = NOW() WHERE id = ?`,
      [linkId]
    );
  }

  // ========== 学生环节状态管理 ==========

  // 初始化学生环节状态
  async initStudentStatuses(batchId: number, studentIds: number[]): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 获取启用的环节配置
      const [configs]: any = await conn.execute(
        `SELECT id FROM boolean_link_config WHERE batch_id = ? AND status = 1 AND deleted = 0`,
        [batchId]
      );

      for (const studentId of studentIds) {
        for (const config of configs) {
          // 检查是否已存在
          const [existing]: any = await conn.execute(
            `SELECT id FROM student_boolean_status
             WHERE batch_id = ? AND student_id = ? AND link_id = ?`,
            [batchId, studentId, config.id]
          );

          if (existing.length === 0) {
            await conn.execute(
              `INSERT INTO student_boolean_status
                (batch_id, student_id, link_id, status)
               VALUES (?, ?, ?, ?)`,
              [batchId, studentId, config.id, BooleanStatus.UNCHECKED]
            );
          }
        }
      }

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      logger.error(`Init student boolean statuses error: ${error}`);
      throw error;
    } finally {
      conn.release();
    }
  }

  // 获取学生环节状态列表
  async getStudentStatuses(batchId: number, studentId: number): Promise<StudentBooleanStatus[]> {
    const [rows]: any = await pool.execute(
      `SELECT sbs.*, blc.name as link_name, blc.code as link_code, blc.link_type
       FROM student_boolean_status sbs
       JOIN boolean_link_config blc ON sbs.link_id = blc.id
       WHERE sbs.batch_id = ? AND sbs.student_id = ?
       ORDER BY blc.sort_order ASC, blc.id ASC`,
      [batchId, studentId]
    );
    return rows.map(this.mapStatusRow);
  }

  // 更新系统判断结果
  async updateAutoResult(
    batchId: number,
    studentId: number,
    linkId: number,
    result: boolean,
    operator?: string
  ): Promise<void> {
    const status = result ? BooleanStatus.PASSED : BooleanStatus.REJECTED;

    await pool.execute(
      `UPDATE student_boolean_status SET
        status = ?,
        auto_result = ?,
        update_time = NOW()
       WHERE batch_id = ? AND student_id = ? AND link_id = ?`,
      [status, result ? 1 : 0, batchId, studentId, linkId]
    );

    // 记录日志
    await this.logAuditAction(batchId, studentId, linkId, result ? AuditAction.PASS : AuditAction.REJECT, operator);
  }

  // 人工审核
  async auditStatus(
    batchId: number,
    studentId: number,
    linkId: number,
    action: AuditAction,
    auditor?: string,
    remark?: string
  ): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 获取当前状态
      const [current]: any = await conn.execute(
        `SELECT status FROM student_boolean_status
         WHERE batch_id = ? AND student_id = ? AND link_id = ?`,
        [batchId, studentId, linkId]
      );

      if (current.length === 0) {
        throw new Error('学生环节状态不存在');
      }

      const beforeStatus = current[0].status;
      let afterStatus: BooleanStatus;
      let auditResult: boolean | null = null;

      switch (action) {
        case AuditAction.PASS:
          afterStatus = BooleanStatus.PASSED;
          auditResult = true;
          break;
        case AuditAction.REJECT:
          afterStatus = BooleanStatus.REJECTED;
          auditResult = false;
          break;
        case AuditAction.RESET:
          afterStatus = BooleanStatus.UNCHECKED;
          auditResult = null;
          break;
        default:
          throw new Error('无效的审核操作');
      }

      await conn.execute(
        `UPDATE student_boolean_status SET
          status = ?,
          audit_result = ?,
          audit_time = NOW(),
          auditor = ?,
          audit_remark = ?,
          update_time = NOW()
         WHERE batch_id = ? AND student_id = ? AND link_id = ?`,
        [afterStatus, auditResult, auditor || null, remark || null, batchId, studentId, linkId]
      );

      // 记录日志
      await conn.execute(
        `INSERT INTO boolean_audit_log
          (batch_id, student_id, link_id, action, before_status, after_status, operator, remark)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [batchId, studentId, linkId, action, beforeStatus, afterStatus, auditor || null, remark || null]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  // 批量审核
  async batchAudit(params: BatchAuditParams, operator?: string): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const studentId of params.studentIds) {
      try {
        await this.auditStatus(
          params.batchId,
          studentId,
          params.linkId,
          params.action,
          operator,
          params.remark
        );
        success++;
      } catch (error) {
        failed++;
        logger.error(`Batch audit failed for student ${studentId}: ${error}`);
      }
    }

    return { success, failed };
  }

  // 记录日志（系统判断用）
  private async logAuditAction(
    batchId: number,
    studentId: number,
    linkId: number,
    action: AuditAction,
    operator?: string
  ): Promise<void> {
    await pool.execute(
      `INSERT INTO boolean_audit_log
        (batch_id, student_id, link_id, action, after_status, operator)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [batchId, studentId, linkId, action, action === AuditAction.PASS ? BooleanStatus.PASSED : BooleanStatus.REJECTED, operator || null]
    );
  }

  // ========== 统计查询 ==========

  // 获取学生环节汇总
  async getStudentSummary(batchId: number, studentId: number): Promise<StudentBooleanSummary | null> {
    const [rows]: any = await pool.execute(
      `SELECT
        sbs.student_id,
        COUNT(*) as total_links,
        SUM(CASE WHEN sbs.status = 1 THEN 1 ELSE 0 END) as passed_count,
        SUM(CASE WHEN sbs.status = 2 THEN 1 ELSE 0 END) as rejected_count,
        SUM(CASE WHEN sbs.status = 3 THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN sbs.status = 0 THEN 1 ELSE 0 END) as unchecked_count
       FROM student_boolean_status sbs
       JOIN boolean_link_config blc ON sbs.link_id = blc.id AND blc.status = 1 AND blc.deleted = 0
       WHERE sbs.batch_id = ? AND sbs.student_id = ?
       GROUP BY sbs.student_id`,
      [batchId, studentId]
    );

    if (rows.length === 0) return null;

    const row = rows[0];
    const total = row.total_links || 0;
    const passed = row.passed_count || 0;
    const rejected = row.rejected_count || 0;

    return {
      studentId,
      totalLinks: total,
      passedCount: passed,
      rejectedCount: rejected,
      pendingCount: row.pending_count || 0,
      uncheckedCount: row.unchecked_count || 0,
      completionRate: total > 0 ? Math.round((passed / total) * 100) : 0,
      overallStatus: rejected > 0 ? BooleanStatus.REJECTED : (passed === total && total > 0 ? BooleanStatus.PASSED : BooleanStatus.UNCHECKED)
    };
  }

  // 获取批次统计
  async getBatchStatistics(batchId: number): Promise<BooleanStatistics> {
    // 获取环节统计
    const [linkStats]: any = await pool.execute(
      `SELECT
        blc.id as link_id,
        blc.name as link_name,
        SUM(CASE WHEN sbs.status = 1 THEN 1 ELSE 0 END) as passed_count,
        SUM(CASE WHEN sbs.status = 2 THEN 1 ELSE 0 END) as rejected_count,
        SUM(CASE WHEN sbs.status = 3 THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN sbs.status = 0 THEN 1 ELSE 0 END) as unchecked_count
       FROM boolean_link_config blc
       LEFT JOIN student_boolean_status sbs ON blc.id = sbs.link_id
       WHERE blc.batch_id = ? AND blc.status = 1 AND blc.deleted = 0
       GROUP BY blc.id, blc.name
       ORDER BY blc.sort_order ASC`,
      [batchId]
    );

    // 获取学生统计（所有环节都通过的学生数）
    const [studentStats]: any = await pool.execute(
      `SELECT
        COUNT(DISTINCT sbs.student_id) as total_students,
        SUM(CASE WHEN sbs.rejected_count > 0 THEN 1 ELSE 0 END) as has_rejected,
        SUM(CASE WHEN sbs.pending_count > 0 AND sbs.rejected_count = 0 THEN 1 ELSE 0 END) as has_pending,
        SUM(CASE WHEN sbs.passed_count = sbs.total_links AND sbs.total_links > 0 THEN 1 ELSE 0 END) as all_passed
       FROM (
         SELECT
           student_id,
           COUNT(*) as total_links,
           SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as passed_count,
           SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as rejected_count,
           SUM(CASE WHEN status = 3 THEN 1 ELSE 0 END) as pending_count
         FROM student_boolean_status sbs
         JOIN boolean_link_config blc ON sbs.link_id = blc.id AND blc.status = 1 AND blc.deleted = 0
         WHERE sbs.batch_id = ?
         GROUP BY student_id
       ) sbs`,
      [batchId]
    );

    const stats = studentStats[0] || {};

    return {
      totalStudents: stats.total_students || 0,
      allPassedStudents: stats.all_passed || 0,
      hasRejectedStudents: stats.has_rejected || 0,
      pendingStudents: stats.has_pending || 0,
      linkStats: linkStats.map((row: any) => ({
        linkId: row.link_id,
        linkName: row.link_name,
        passedCount: row.passed_count || 0,
        rejectedCount: row.rejected_count || 0,
        pendingCount: row.pending_count || 0,
        uncheckedCount: row.unchecked_count || 0
      }))
    };
  }

  // 获取学生列表（带环节状态）
  async getStudentList(
    batchId: number,
    params: {
      status?: number;
      linkId?: number;
      page?: number;
      size?: number;
    } = {}
  ): Promise<{ list: StudentBooleanSummary[]; total: number }> {
    const { status, linkId, page = 1, size = 20 } = params;

    let whereClause = 'WHERE bs.batch_id = ?';
    const queryParams: any[] = [batchId];

    if (status !== undefined && linkId !== undefined) {
      whereClause += ` AND EXISTS (
        SELECT 1 FROM student_boolean_status sbs
        WHERE sbs.batch_id = bs.batch_id AND sbs.student_id = bs.student_id AND sbs.link_id = ? AND sbs.status = ?
      )`;
      queryParams.push(linkId, status);
    }

    // 查询总数
    const [countRows]: any = await pool.execute(
      `SELECT COUNT(*) as total FROM batch_student bs ${whereClause}`,
      queryParams
    );
    const total = countRows[0].total;

    // 查询列表
    const [rows]: any = await pool.execute(
      `SELECT
        bs.student_id,
        bs.student_name,
        bs.student_no,
        bs.department,
        bs.major,
        COUNT(sbs.id) as total_links,
        SUM(CASE WHEN sbs.status = 1 THEN 1 ELSE 0 END) as passed_count,
        SUM(CASE WHEN sbs.status = 2 THEN 1 ELSE 0 END) as rejected_count,
        SUM(CASE WHEN sbs.status = 3 THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN sbs.status = 0 THEN 1 ELSE 0 END) as unchecked_count
       FROM batch_student bs
       LEFT JOIN student_boolean_status sbs ON bs.batch_id = sbs.batch_id AND bs.student_id = sbs.student_id
       LEFT JOIN boolean_link_config blc ON sbs.link_id = blc.id AND blc.status = 1 AND blc.deleted = 0
       ${whereClause}
       GROUP BY bs.student_id, bs.student_name, bs.student_no, bs.department, bs.major
       ORDER BY bs.student_no ASC
       LIMIT ? OFFSET ?`,
      [...queryParams, size, (page - 1) * size]
    );

    const list = rows.map((row: any) => {
      const total = row.total_links || 0;
      const passed = row.passed_count || 0;
      const rejected = row.rejected_count || 0;

      return {
        studentId: row.student_id,
        studentName: row.student_name,
        studentNo: row.student_no,
        department: row.department,
        major: row.major,
        totalLinks: total,
        passedCount: passed,
        rejectedCount: rejected,
        pendingCount: row.pending_count || 0,
        uncheckedCount: row.unchecked_count || 0,
        completionRate: total > 0 ? Math.round((passed / total) * 100) : 0,
        overallStatus: rejected > 0 ? BooleanStatus.REJECTED : (passed === total && total > 0 ? BooleanStatus.PASSED : BooleanStatus.UNCHECKED)
      };
    });

    return { list, total };
  }

  // 获取审核日志
  async getAuditLogs(
    batchId: number,
    params: {
      studentId?: number;
      linkId?: number;
      limit?: number;
    } = {}
  ): Promise<BooleanAuditLog[]> {
    const { studentId, linkId, limit = 50 } = params;

    let sql = `SELECT bal.*, blc.name as link_name
               FROM boolean_audit_log bal
               JOIN boolean_link_config blc ON bal.link_id = blc.id
               WHERE bal.batch_id = ?`;
    const queryParams: any[] = [batchId];

    if (studentId !== undefined) {
      sql += ` AND bal.student_id = ?`;
      queryParams.push(studentId);
    }
    if (linkId !== undefined) {
      sql += ` AND bal.link_id = ?`;
      queryParams.push(linkId);
    }
    sql += ` ORDER BY bal.create_time DESC LIMIT ?`;
    queryParams.push(limit);

    const [rows]: any = await pool.execute(sql, queryParams);

    return rows.map((row: any) => ({
      id: row.id,
      batchId: row.batch_id,
      studentId: row.student_id,
      linkId: row.link_id,
      linkName: row.link_name,
      action: row.action,
      beforeStatus: row.before_status,
      afterStatus: row.after_status,
      operator: row.operator,
      remark: row.remark,
      createTime: formatDateTime(row.create_time)
    }));
  }
}

export default new BooleanService();

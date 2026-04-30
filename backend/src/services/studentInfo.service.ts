// backend/src/services/studentInfo.service.ts

import pool from '../config/database';
import {
  StudentInfo,
  StudentInfoConfirmLog,
  InfoConfirmStatus,
  StudentInfoUpdateData
} from '../models/studentInfo.model';
import logger from '../utils/logger';
import { formatDateTime } from '../utils/format';

export class StudentInfoService {
  // 数据映射
  private mapStudentInfoRow(row: any): StudentInfo {
    return {
      id: row.id,
      batchId: row.batch_id,
      studentId: row.student_id,
      studentNo: row.student_no,
      studentName: row.student_name,
      studentType: row.student_type,
      gender: row.gender,
      phone: row.phone,
      email: row.email,
      idCard: row.id_card,
      department: row.department,
      major: row.major,
      className: row.class_name,
      status: row.status,
      progress: row.progress,
      infoConfirmStatus: row.info_confirm_status || InfoConfirmStatus.NOT_CONFIRMED,
      infoConfirmTime: formatDateTime(row.info_confirm_time),
      infoConfirmRemark: row.info_confirm_remark,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time)
    };
  }

  // 获取学生详细信息
  async getStudentInfo(batchId: number, studentId: number): Promise<StudentInfo | null> {
    const [rows]: any = await pool.execute(
      `SELECT id, batch_id, student_id, student_no, student_name, student_type,
              gender, phone, email, id_card, department, major, class_name,
              status, progress, info_confirm_status, info_confirm_time, info_confirm_remark,
              create_time, update_time
       FROM batch_student
       WHERE batch_id = ? AND student_id = ? AND deleted = 0`,
      [batchId, studentId]
    );

    if (rows.length === 0) return null;
    return this.mapStudentInfoRow(rows[0]);
  }

  // 确认学生信息
  async confirmStudentInfo(
    batchId: number,
    studentId: number,
    data: {
      phone?: string;
      email?: string;
      remark?: string;
    },
    userId?: number
  ): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 获取当前数据
      const [currentRows]: any = await conn.execute(
        `SELECT phone, email FROM batch_student WHERE batch_id = ? AND student_id = ?`,
        [batchId, studentId]
      );

      const beforeData = currentRows[0];

      // 更新学生信息
      await conn.query(
        `UPDATE batch_student SET phone = COALESCE(?, phone), email = COALESCE(?, email), info_confirm_status = ?, info_confirm_time = NOW(), info_confirm_remark = ?, update_time = NOW() WHERE batch_id = ? AND student_id = ?`,
        [
          data.phone,
          data.email,
          InfoConfirmStatus.CONFIRMED,
          data.remark || null,
          batchId,
          studentId
        ]
      );

      // 记录确认日志
      await conn.execute(
        `INSERT INTO student_info_confirm_log
          (batch_id, student_id, action, before_data, after_data, remark, create_user, create_time)
         VALUES (?, ?, 'confirm', ?, ?, ?, ?, NOW())`,
        [
          batchId,
          studentId,
          JSON.stringify(beforeData),
          JSON.stringify({ phone: data.phone, email: data.email }),
          data.remark || null,
          userId || null
        ]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      logger.error(`Confirm student info error: ${error}`);
      throw error;
    } finally {
      conn.release();
    }
  }

  // 提交信息反馈（有异议）
  async submitInfoFeedback(
    batchId: number,
    studentId: number,
    data: {
      issueType: string;
      issueContent: string;
      suggestedValue?: string;
    },
    userId?: number
  ): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const remark = `[${data.issueType}] ${data.issueContent}${data.suggestedValue ? ` (建议改为: ${data.suggestedValue})` : ''}`;

      // 更新状态为有异议
      await conn.execute(
        `UPDATE batch_student SET
          info_confirm_status = ?,
          info_confirm_time = NOW(),
          info_confirm_remark = ?,
          update_time = NOW()
         WHERE batch_id = ? AND student_id = ?`,
        [
          InfoConfirmStatus.HAS_ISSUE,
          remark,
          batchId,
          studentId
        ]
      );

      // 记录反馈日志
      await conn.execute(
        `INSERT INTO student_info_confirm_log
          (batch_id, student_id, action, remark, create_user, create_time)
         VALUES (?, ?, 'feedback', ?, ?, NOW())`,
        [batchId, studentId, remark, userId || null]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      logger.error(`Submit info feedback error: ${error}`);
      throw error;
    } finally {
      conn.release();
    }
  }

  // 管理员更新学生信息
  async updateStudentInfoByAdmin(
    batchId: number,
    studentId: number,
    data: StudentInfoUpdateData,
    adminId?: number
  ): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 获取当前数据
      const [currentRows]: any = await conn.execute(
        `SELECT student_name, phone, email, id_card, department, major, class_name
         FROM batch_student WHERE batch_id = ? AND student_id = ?`,
        [batchId, studentId]
      );

      if (currentRows.length === 0) {
        throw new Error('学生不存在');
      }

      const beforeData = currentRows[0];

      // 构建更新字段
      const fields: string[] = [];
      const values: any[] = [];

      if (data.studentName !== undefined) {
        fields.push('student_name = ?');
        values.push(data.studentName);
      }
      if (data.phone !== undefined) {
        fields.push('phone = ?');
        values.push(data.phone);
      }
      if (data.email !== undefined) {
        fields.push('email = ?');
        values.push(data.email);
      }
      if (data.idCard !== undefined) {
        fields.push('id_card = ?');
        values.push(data.idCard);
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

      if (fields.length === 0) {
        await conn.commit();
        return;
      }

      values.push(batchId, studentId);

      // 更新数据
      await conn.execute(
        `UPDATE batch_student SET ${fields.join(', ')}, update_time = NOW()
         WHERE batch_id = ? AND student_id = ?`,
        values
      );

      // 记录修改日志
      await conn.execute(
        `INSERT INTO student_info_confirm_log
          (batch_id, student_id, action, before_data, after_data, remark, create_user, create_time)
         VALUES (?, ?, 'admin_update', ?, ?, '管理员修改', ?, NOW())`,
        [
          batchId,
          studentId,
          JSON.stringify(beforeData),
          JSON.stringify(data),
          adminId || null
        ]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      logger.error(`Update student info by admin error: ${error}`);
      throw error;
    } finally {
      conn.release();
    }
  }

  // 获取确认记录列表
  async getConfirmLogs(
    batchId: number,
    studentId?: number,
    limit: number = 50
  ): Promise<StudentInfoConfirmLog[]> {
    let sql = `SELECT id, batch_id, student_id, action, before_data, after_data, remark, create_user, create_time
               FROM student_info_confirm_log
               WHERE batch_id = ?`;
    const params: any[] = [batchId];

    if (studentId) {
      sql += ' AND student_id = ?';
      params.push(studentId);
    }

    sql += ' ORDER BY create_time DESC LIMIT ?';
    params.push(limit);

    const [rows]: any = await pool.execute(sql, params);

    return rows.map((row: any) => ({
      id: row.id,
      batchId: row.batch_id,
      studentId: row.student_id,
      action: row.action,
      beforeData: row.before_data ? JSON.parse(row.before_data) : null,
      afterData: row.after_data ? JSON.parse(row.after_data) : null,
      remark: row.remark,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time)
    }));
  }

  // 获取批次确认统计
  async getBatchConfirmStatistics(batchId: number): Promise<{
    total: number;
    confirmed: number;
    notConfirmed: number;
    hasIssue: number;
    confirmRate: number;
  }> {
    const [rows]: any = await pool.execute(
      `SELECT
        COUNT(*) as total,
        SUM(CASE WHEN info_confirm_status = 1 THEN 1 ELSE 0 END) as confirmed,
        SUM(CASE WHEN info_confirm_status = 0 THEN 1 ELSE 0 END) as not_confirmed,
        SUM(CASE WHEN info_confirm_status = 2 THEN 1 ELSE 0 END) as has_issue
       FROM batch_student
       WHERE batch_id = ? AND deleted = 0`,
      [batchId]
    );

    const stats = rows[0];
    const total = parseInt(stats.total) || 0;
    const confirmed = parseInt(stats.confirmed) || 0;

    return {
      total,
      confirmed,
      notConfirmed: parseInt(stats.not_confirmed) || 0,
      hasIssue: parseInt(stats.has_issue) || 0,
      confirmRate: total > 0 ? Math.round((confirmed / total) * 100) : 0
    };
  }
}

export default new StudentInfoService();

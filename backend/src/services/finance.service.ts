// backend/src/services/finance.service.ts

import pool from '../config/database';
import {
  FinanceItem,
  StudentFinance,
  FinancePaymentLog,
  StudentFinanceSummary,
  FinanceStatistics,
  FinanceStatus
} from '../models/finance.model';
import logger from '../utils/logger';
import { formatDateTime } from '../utils/format';

export class FinanceService {
  // 数据映射：缴费项目
  private mapItemRow(row: any): FinanceItem {
    return {
      id: row.id,
      batchId: row.batch_id,
      code: row.code,
      name: row.name,
      description: row.description,
      isRequired: row.is_required === 1,
      status: row.status,
      sortOrder: row.sort_order,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  // 数据映射：学生财务记录
  private mapStudentFinanceRow(row: any): StudentFinance {
    return {
      id: row.id,
      batchId: row.batch_id,
      studentId: row.student_id,
      itemId: row.item_id,
      itemName: row.item_name,
      itemCode: row.item_code,
      amount: parseFloat(row.amount),
      paidAmount: parseFloat(row.paid_amount),
      status: row.status,
      payTime: formatDateTime(row.pay_time),
      payMethod: row.pay_method,
      payOrderNo: row.pay_order_no,
      remark: row.remark,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  // ========== 缴费项目管理 ==========

  // 创建缴费项目
  async createFinanceItem(data: {
    batchId: number;
    code: string;
    name: string;
    description?: string;
    isRequired?: boolean;
    sortOrder?: number;
  }): Promise<number> {
    const [result]: any = await pool.execute(
      `INSERT INTO finance_item (batch_id, code, name, description, is_required, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.batchId,
        data.code,
        data.name,
        data.description || null,
        data.isRequired !== false ? 1 : 0,
        data.sortOrder || 0
      ]
    );
    return result.insertId;
  }

  // 获取缴费项目列表
  async getFinanceItems(batchId: number, includeDisabled: boolean = false): Promise<FinanceItem[]> {
    let sql = `SELECT * FROM finance_item WHERE batch_id = ? AND deleted = 0`;
    if (!includeDisabled) {
      sql += ' AND status = 1';
    }
    sql += ' ORDER BY sort_order ASC, id ASC';

    const [rows]: any = await pool.execute(sql, [batchId]);
    return rows.map(this.mapItemRow);
  }

  // 更新缴费项目
  async updateFinanceItem(itemId: number, data: Partial<FinanceItem>): Promise<void> {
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
    if (data.isRequired !== undefined) {
      fields.push('is_required = ?');
      values.push(data.isRequired ? 1 : 0);
    }
    if (data.status !== undefined) {
      fields.push('status = ?');
      values.push(data.status);
    }
    if (data.sortOrder !== undefined) {
      fields.push('sort_order = ?');
      values.push(data.sortOrder);
    }

    if (fields.length === 0) return;

    values.push(itemId);
    await pool.execute(
      `UPDATE finance_item SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
      values
    );
  }

  // 删除缴费项目
  async deleteFinanceItem(itemId: number): Promise<void> {
    await pool.execute(
      `UPDATE finance_item SET deleted = 1, update_time = NOW() WHERE id = ?`,
      [itemId]
    );
  }

  // ========== 学生财务记录管理 ==========

  // 批量创建学生财务记录（初始化）
  async initStudentFinances(batchId: number, itemId: number, defaultAmount: number): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 获取批次下所有学生
      const [studentRows]: any = await conn.execute(
        `SELECT student_id FROM batch_student WHERE batch_id = ? AND deleted = 0`,
        [batchId]
      );

      for (const student of studentRows) {
        await conn.execute(
          `INSERT INTO student_finance (batch_id, student_id, item_id, amount, paid_amount, status)
           VALUES (?, ?, ?, ?, 0, 0)
           ON DUPLICATE KEY UPDATE amount = VALUES(amount), update_time = NOW()`,
          [batchId, student.student_id, itemId, defaultAmount]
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

  // 获取学生财务记录
  async getStudentFinances(batchId: number, studentId: number): Promise<StudentFinance[]> {
    const [rows]: any = await pool.execute(
      `SELECT sf.*, fi.name as item_name, fi.code as item_code
       FROM student_finance sf
       JOIN finance_item fi ON sf.item_id = fi.id
       WHERE sf.batch_id = ? AND sf.student_id = ? AND sf.deleted = 0
       ORDER BY fi.sort_order ASC`,
      [batchId, studentId]
    );
    return rows.map(this.mapStudentFinanceRow);
  }

  // 获取学生财务汇总
  async getStudentFinanceSummary(batchId: number, studentId: number): Promise<StudentFinanceSummary | null> {
    const [rows]: any = await pool.execute(
      `SELECT
        sf.student_id,
        bs.student_name,
        bs.student_no,
        SUM(sf.amount) as total_amount,
        SUM(sf.paid_amount) as total_paid,
        SUM(sf.amount - sf.paid_amount) as total_unpaid,
        COUNT(*) as item_count,
        SUM(CASE WHEN sf.status = 0 THEN 1 ELSE 0 END) as unpaid_count
       FROM student_finance sf
       JOIN batch_student bs ON sf.student_id = bs.student_id AND sf.batch_id = bs.batch_id
       WHERE sf.batch_id = ? AND sf.student_id = ? AND sf.deleted = 0`,
      [batchId, studentId]
    );

    if (rows.length === 0) return null;

    const row = rows[0];
    const totalUnpaid = parseFloat(row.total_unpaid) || 0;

    return {
      studentId: row.student_id,
      studentName: row.student_name,
      studentNo: row.student_no,
      totalAmount: parseFloat(row.total_amount) || 0,
      totalPaid: parseFloat(row.total_paid) || 0,
      totalUnpaid,
      itemCount: row.item_count,
      unpaidCount: row.unpaid_count,
      status: totalUnpaid === 0 ? FinanceStatus.PAID : FinanceStatus.UNPAID
    };
  }

  // 缴费/更新缴费状态
  async payStudentFinance(
    batchId: number,
    studentId: number,
    itemId: number,
    data: {
      amount: number;
      payMethod?: string;
      payOrderNo?: string;
      remark?: string;
    },
    operator?: string
  ): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 获取当前记录
      const [currentRows]: any = await conn.execute(
        `SELECT amount, paid_amount FROM student_finance
         WHERE batch_id = ? AND student_id = ? AND item_id = ? AND deleted = 0`,
        [batchId, studentId, itemId]
      );

      if (currentRows.length === 0) {
        throw new Error('财务记录不存在');
      }

      const current = currentRows[0];
      const totalAmount = parseFloat(current.amount);
      const currentPaid = parseFloat(current.paid_amount);
      const newPaid = currentPaid + data.amount;

      // 确定新状态
      let newStatus = FinanceStatus.PARTIAL;
      if (newPaid >= totalAmount) {
        newStatus = FinanceStatus.PAID;
      }

      // 更新记录
      const updateSql = `UPDATE student_finance SET paid_amount = ?, status = ?, pay_time = CASE WHEN ? >= amount THEN NOW() ELSE pay_time END, pay_method = COALESCE(?, pay_method), pay_order_no = COALESCE(?, pay_order_no), remark = COALESCE(?, remark), update_time = NOW() WHERE batch_id = ? AND student_id = ? AND item_id = ?`;
      await conn.execute(updateSql, [
        newPaid,
        newStatus,
        newPaid,
        data.payMethod || null,
        data.payOrderNo || null,
        data.remark || null,
        batchId,
        studentId,
        itemId
      ]);

      // 记录缴费日志
      await conn.execute(
        `INSERT INTO finance_payment_log
          (batch_id, student_id, item_id, amount, pay_method, pay_order_no, operator, remark)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          batchId,
          studentId,
          itemId,
          data.amount,
          data.payMethod || null,
          data.payOrderNo || null,
          operator || null,
          data.remark || null
        ]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      logger.error(`Pay student finance error: ${error}`);
      throw error;
    } finally {
      conn.release();
    }
  }

  // 免除费用
  async waiveStudentFinance(
    batchId: number,
    studentId: number,
    itemId: number,
    remark?: string,
    operator?: string
  ): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      await conn.execute(
        `UPDATE student_finance SET status = ?, remark = COALESCE(?, remark), update_time = NOW() WHERE batch_id = ? AND student_id = ? AND item_id = ?`,
        [FinanceStatus.WAIVED, remark || null, batchId, studentId, itemId]
      );

      // 记录日志
      await conn.execute(
        `INSERT INTO finance_payment_log (batch_id, student_id, item_id, amount, pay_method, operator, remark) VALUES (?, ?, ?, 0, 'waive', ?, ?)`,
        [batchId, studentId, itemId, operator || null, `费用免除${remark ? ': ' + remark : ''}`]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  // ========== 统计查询 ==========

  // 获取批次财务统计
  async getBatchFinanceStatistics(batchId: number): Promise<FinanceStatistics> {
    // 总体统计
    const [totalRows]: any = await pool.execute(
      `SELECT
        COUNT(DISTINCT student_id) as total_students,
        SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as cleared_count,
        SUM(amount) as total_amount,
        SUM(paid_amount) as total_paid,
        SUM(CASE WHEN status != 3 THEN amount - paid_amount ELSE 0 END) as total_unpaid
       FROM student_finance
       WHERE batch_id = ? AND deleted = 0`,
      [batchId]
    );

    const total = totalRows[0];

    // 各项目统计
    const [itemRows]: any = await pool.execute(
      `SELECT
        fi.id as item_id,
        fi.name as item_name,
        SUM(sf.amount) as total_amount,
        SUM(sf.paid_amount) as paid_amount,
        SUM(CASE WHEN sf.status != 3 THEN sf.amount - sf.paid_amount ELSE 0 END) as unpaid_amount
       FROM student_finance sf
       JOIN finance_item fi ON sf.item_id = fi.id
       WHERE sf.batch_id = ? AND sf.deleted = 0
       GROUP BY fi.id, fi.name
       ORDER BY fi.sort_order`,
      [batchId]
    );

    return {
      totalStudents: total.total_students || 0,
      clearedStudents: total.cleared_count || 0,
      unclearedStudents: (total.total_students || 0) - (total.cleared_count || 0),
      totalAmount: parseFloat(total.total_amount) || 0,
      totalPaid: parseFloat(total.total_paid) || 0,
      totalUnpaid: parseFloat(total.total_unpaid) || 0,
      itemStats: itemRows.map((row: any) => ({
        itemId: row.item_id,
        itemName: row.item_name,
        totalAmount: parseFloat(row.total_amount) || 0,
        paidAmount: parseFloat(row.paid_amount) || 0,
        unpaidAmount: parseFloat(row.unpaid_amount) || 0
      }))
    };
  }

  // 获取缴费记录日志
  async getPaymentLogs(
    batchId: number,
    studentId?: number,
    limit: number = 50
  ): Promise<FinancePaymentLog[]> {
    let sql = `SELECT
      pl.*,
      fi.name as item_name
     FROM finance_payment_log pl
     JOIN finance_item fi ON pl.item_id = fi.id
     WHERE pl.batch_id = ?`;
    const params: any[] = [batchId];

    if (studentId) {
      sql += ' AND pl.student_id = ?';
      params.push(studentId);
    }

    sql += ' ORDER BY pl.create_time DESC LIMIT ?';
    params.push(limit);

    const [rows]: any = await pool.execute(sql, params);

    return rows.map((row: any) => ({
      id: row.id,
      batchId: row.batch_id,
      studentId: row.student_id,
      itemId: row.item_id,
      itemName: row.item_name,
      amount: parseFloat(row.amount),
      payMethod: row.pay_method,
      payOrderNo: row.pay_order_no,
      operator: row.operator,
      remark: row.remark,
      createTime: formatDateTime(row.create_time)
    }));
  }
}

export default new FinanceService();

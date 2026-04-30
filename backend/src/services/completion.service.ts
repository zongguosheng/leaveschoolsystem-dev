// backend/src/services/completion.service.ts

import pool from '../config/database';
import {
  CompletionTemplate,
  StudentCompletion,
  CompletionLog,
  CompletionStatistics,
  CompletionStatus,
  CompletionData,
  GenerateCompletionParams
} from '../models/completion.model';
import logger from '../utils/logger';
import { formatDateTime } from '../utils/format';

export class CompletionService {
  // 数据映射：模板
  private mapTemplateRow(row: any): CompletionTemplate {
    return {
      id: row.id,
      batchId: row.batch_id,
      name: row.name,
      content: row.content,
      header: row.header,
      footer: row.footer,
      sealUrl: row.seal_url,
      isDefault: row.is_default === 1,
      status: row.status,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  // 数据映射：办结单
  private mapCompletionRow(row: any): StudentCompletion {
    return {
      id: row.id,
      batchId: row.batch_id,
      studentId: row.student_id,
      completionNo: row.completion_no,
      templateId: row.template_id,
      status: row.status,
      completionData: row.completion_data ? JSON.parse(row.completion_data) : null,
      pdfUrl: row.pdf_url,
      completedAt: row.completed_at,
      confirmedAt: row.confirmed_at,
      printedAt: row.printed_at,
      remark: row.remark,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  // ========== 模板管理 ==========

  // 创建模板
  async createTemplate(data: {
    batchId: number;
    name: string;
    content?: string;
    header?: string;
    footer?: string;
    sealUrl?: string;
    isDefault?: boolean;
  }): Promise<number> {
    const [result]: any = await pool.execute(
      `INSERT INTO completion_template (batch_id, name, content, header, footer, seal_url, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.batchId,
        data.name,
        data.content || null,
        data.header || null,
        data.footer || null,
        data.sealUrl || null,
        data.isDefault ? 1 : 0
      ]
    );
    return result.insertId;
  }

  // 获取模板列表
  async getTemplates(batchId: number): Promise<CompletionTemplate[]> {
    const [rows]: any = await pool.execute(
      `SELECT * FROM completion_template
       WHERE batch_id = ? AND deleted = 0 AND status = 1
       ORDER BY is_default DESC, id DESC`,
      [batchId]
    );
    return rows.map(this.mapTemplateRow);
  }

  // 获取默认模板
  async getDefaultTemplate(batchId: number): Promise<CompletionTemplate | null> {
    const [rows]: any = await pool.execute(
      `SELECT * FROM completion_template
       WHERE batch_id = ? AND is_default = 1 AND status = 1 AND deleted = 0
       LIMIT 1`,
      [batchId]
    );
    if (rows.length === 0) return null;
    return this.mapTemplateRow(rows[0]);
  }

  // 更新模板
  async updateTemplate(templateId: number, data: Partial<CompletionTemplate>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (data.content !== undefined) {
      fields.push('content = ?');
      values.push(data.content);
    }
    if (data.header !== undefined) {
      fields.push('header = ?');
      values.push(data.header);
    }
    if (data.footer !== undefined) {
      fields.push('footer = ?');
      values.push(data.footer);
    }
    if (data.sealUrl !== undefined) {
      fields.push('seal_url = ?');
      values.push(data.sealUrl);
    }
    if (data.isDefault !== undefined) {
      fields.push('is_default = ?');
      values.push(data.isDefault ? 1 : 0);
    }
    if (data.status !== undefined) {
      fields.push('status = ?');
      values.push(data.status);
    }

    if (fields.length === 0) return;

    values.push(templateId);
    await pool.execute(
      `UPDATE completion_template SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
      values
    );
  }

  // 删除模板
  async deleteTemplate(templateId: number): Promise<void> {
    await pool.execute(
      `UPDATE completion_template SET deleted = 1, update_time = NOW() WHERE id = ?`,
      [templateId]
    );
  }

  // ========== 办结单管理 ==========

  // 生成办结单编号
  private generateCompletionNo(batchId: number, studentId: number): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `CPL${year}${month}${day}${batchId}${studentId}${random}`;
  }

  // 生成办结单
  async generateCompletion(params: GenerateCompletionParams): Promise<number> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 检查是否已存在
      const [existing]: any = await conn.execute(
        `SELECT id FROM student_completion
         WHERE batch_id = ? AND student_id = ? AND deleted = 0`,
        [params.batchId, params.studentId]
      );

      const completionNo = this.generateCompletionNo(params.batchId, params.studentId);

      // 获取默认模板
      let templateId = params.templateId;
      if (!templateId) {
        const defaultTemplate = await this.getDefaultTemplate(params.batchId);
        if (defaultTemplate) {
          templateId = defaultTemplate.id;
        }
      }

      if (existing.length > 0) {
        // 更新现有记录
        const completionId = existing[0].id;
        await conn.execute(
          `UPDATE student_completion SET
            completion_no = ?,
            template_id = ?,
            status = ?,
            completion_data = ?,
            completed_at = NOW(),
            update_time = NOW()
           WHERE id = ?`,
          [
            completionNo,
            templateId || null,
            CompletionStatus.GENERATED,
            JSON.stringify(params.completionData),
            completionId
          ]
        );

        await conn.commit();
        return completionId;
      }

      // 创建新记录
      const [result]: any = await conn.execute(
        `INSERT INTO student_completion
          (batch_id, student_id, completion_no, template_id, status, completion_data, completed_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [
          params.batchId,
          params.studentId,
          completionNo,
          templateId || null,
          CompletionStatus.GENERATED,
          JSON.stringify(params.completionData)
        ]
      );

      await conn.commit();
      return result.insertId;
    } catch (error) {
      await conn.rollback();
      logger.error(`Generate completion error: ${error}`);
      throw error;
    } finally {
      conn.release();
    }
  }

  // 获取学生办结单
  async getStudentCompletion(batchId: number, studentId: number): Promise<StudentCompletion | null> {
    const [rows]: any = await pool.execute(
      `SELECT sc.*, ct.name as template_name, ct.content as template_content,
              ct.header as template_header, ct.footer as template_footer
       FROM student_completion sc
       LEFT JOIN completion_template ct ON sc.template_id = ct.id
       WHERE sc.batch_id = ? AND sc.student_id = ? AND sc.deleted = 0`,
      [batchId, studentId]
    );

    if (rows.length === 0) return null;
    return this.mapCompletionRow(rows[0]);
  }

  // 确认办结单
  async confirmCompletion(
    completionId: number,
    operator?: string
  ): Promise<void> {
    await pool.execute(
      `UPDATE student_completion SET
        status = ?,
        confirmed_at = NOW(),
        update_time = NOW()
       WHERE id = ?`,
      [CompletionStatus.CONFIRMED, completionId]
    );

    // 记录日志
    await this.logCompletionAction(completionId, 'confirm', operator);
  }

  // 记录打印
  async recordPrint(
    completionId: number,
    operator?: string
  ): Promise<void> {
    await pool.execute(
      `UPDATE student_completion SET
        status = ?,
        printed_at = NOW(),
        update_time = NOW()
       WHERE id = ?`,
      [CompletionStatus.PRINTED, completionId]
    );

    // 记录日志
    await this.logCompletionAction(completionId, 'print', operator);
  }

  // 记录日志
  private async logCompletionAction(
    completionId: number,
    action: 'generate' | 'confirm' | 'print' | 'download',
    operator?: string
  ): Promise<void> {
    const [rows]: any = await pool.execute(
      `SELECT batch_id, student_id FROM student_completion WHERE id = ?`,
      [completionId]
    );

    if (rows.length === 0) return;

    await pool.execute(
      `INSERT INTO completion_log
        (batch_id, student_id, completion_id, action, operator)
       VALUES (?, ?, ?, ?, ?)`,
      [rows[0].batch_id, rows[0].student_id, completionId, action, operator || null]
    );
  }

  // ========== 统计查询 ==========

  // 获取批次办结统计
  async getBatchCompletionStatistics(batchId: number): Promise<CompletionStatistics> {
    const [rows]: any = await pool.execute(
      `SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 0 THEN 1 ELSE 0 END) as not_generated,
        SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as generated,
        SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as confirmed,
        SUM(CASE WHEN status = 3 THEN 1 ELSE 0 END) as printed
       FROM student_completion
       WHERE batch_id = ? AND deleted = 0`,
      [batchId]
    );

    const stats = rows[0];
    const total = stats.total || 0;
    const completed = (stats.generated || 0) + (stats.confirmed || 0) + (stats.printed || 0);

    return {
      totalStudents: total,
      notGenerated: stats.not_generated || 0,
      generated: stats.generated || 0,
      confirmed: stats.confirmed || 0,
      printed: stats.printed || 0,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  }

  // 获取办结单列表
  async getCompletionList(
    batchId: number,
    params: {
      status?: number;
      page?: number;
      size?: number;
    } = {}
  ): Promise<{ list: StudentCompletion[]; total: number }> {
    const { status, page = 1, size = 20 } = params;

    let whereClause = 'WHERE batch_id = ? AND deleted = 0';
    const queryParams: any[] = [batchId];

    if (status !== undefined) {
      whereClause += ' AND status = ?';
      queryParams.push(status);
    }

    // 查询总数
    const [countRows]: any = await pool.execute(
      `SELECT COUNT(*) as total FROM student_completion ${whereClause}`,
      queryParams
    );
    const total = countRows[0].total;

    // 查询列表
    const [rows]: any = await pool.execute(
      `SELECT sc.*, bs.student_no, bs.student_name, bs.department, bs.major
       FROM student_completion sc
       JOIN batch_student bs ON sc.student_id = bs.student_id AND sc.batch_id = bs.batch_id
       ${whereClause}
       ORDER BY sc.completed_at DESC
       LIMIT ? OFFSET ?`,
      [...queryParams, size, (page - 1) * size]
    );

    return {
      list: rows.map(this.mapCompletionRow),
      total
    };
  }

  // 渲染办结单内容
  async renderCompletionContent(completionId: number): Promise<string | null> {
    const [rows]: any = await pool.execute(
      `SELECT sc.completion_data, ct.content, ct.header, ct.footer
       FROM student_completion sc
       LEFT JOIN completion_template ct ON sc.template_id = ct.id
       WHERE sc.id = ? AND sc.deleted = 0`,
      [completionId]
    );

    if (rows.length === 0) return null;

    const row = rows[0];
    const data: CompletionData = row.completion_data ? JSON.parse(row.completion_data) : {};
    let content = row.content || '';
    const header = row.header || '';
    const footer = row.footer || '';

    // 替换模板变量
    content = content.replace(/\{\{studentName\}\}/g, data.studentName || '')
      .replace(/\{\{studentNo\}\}/g, data.studentNo || '')
      .replace(/\{\{department\}\}/g, data.department || '')
      .replace(/\{\{major\}\}/g, data.major || '')
      .replace(/\{\{infoConfirmStatus\}\}/g, data.infoConfirmStatus || '未完成')
      .replace(/\{\{financeStatus\}\}/g, data.financeStatus || '未完成')
      .replace(/\{\{libraryStatus\}\}/g, data.libraryStatus || '未完成')
      .replace(/\{\{dormitoryStatus\}\}/g, data.dormitoryStatus || '未完成')
      .replace(/\{\{certificateStatus\}\}/g, data.certificateStatus || '未完成')
      .replace(/\{\{completionTime\}\}/g, data.completionTime || new Date().toLocaleString());

    return `${header}<div class="completion-content">${content}</div>${footer}`;
  }
}

export default new CompletionService();

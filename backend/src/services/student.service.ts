// backend/src/services/student.service.ts

import pool from '../config/database';
import logger from '../utils/logger';
import { formatDateTime } from '../utils/format';

export interface Student {
  id: number;
  studentNo: string;
  name: string;
  gender: string;
  department: string;
  major: string;
  className: string;
  phone: string;
  studentType: string;
  userId: number | null;
  status: number;
  createTime: string;
  updateTime: string;
}

export class StudentService {
  // 获取学生列表（支持分页筛选，关联批次信息）
  async getStudentList(params: {
    page?: number;
    size?: number;
    keyword?: string;
    department?: string;
    batchId?: number;
    status?: number;
  } = {}): Promise<{ list: any[]; total: number }> {
    const { page = 1, size = 20, keyword, department, batchId, status } = params;

    let fromClause = 'FROM students s';
    const queryParams: any[] = [];
    let whereClause = 'WHERE s.deleted = 0';

    // 如果指定了批次，关联 batch_student 表
    if (batchId) {
      fromClause += ' JOIN batch_student bs ON s.id = bs.student_id AND bs.batch_id = ? AND bs.deleted = 0';
      queryParams.push(batchId);
    }

    if (keyword) {
      whereClause += ' AND (s.student_no LIKE ? OR s.name LIKE ?)';
      queryParams.push(`%${keyword}%`, `%${keyword}%`);
    }
    if (department) {
      whereClause += ' AND s.department = ?';
      queryParams.push(department);
    }
    if (status !== undefined) {
      if (batchId) {
        whereClause += ' AND bs.status = ?';
      } else {
        whereClause += ' AND s.status = ?';
      }
      queryParams.push(status);
    }

    // 总数
    const [countRows]: any = await pool.query(
      `SELECT COUNT(*) as total ${fromClause} ${whereClause}`,
      queryParams
    );
    const total = countRows[0].total;

    // 列表
    let selectFields = 's.id, s.student_no, s.name, s.gender, s.department, s.major, s.class_name, s.phone, s.student_type, s.status, s.create_time, s.update_time';
    if (batchId) {
      selectFields += ', bs.status as batch_status, bs.batch_id';
    }

    const [rows]: any = await pool.query(
      `SELECT ${selectFields} ${fromClause} ${whereClause} ORDER BY s.id ASC LIMIT ? OFFSET ?`,
      [...queryParams, size, (page - 1) * size]
    );

    const list = rows.map((row: any) => this.mapStudentRow(row, !!batchId));

    // 如果指定了批次，附加批次名称
    if (batchId) {
      const [batchRows]: any = await pool.query(
        'SELECT id, name FROM leave_batch WHERE id = ? AND deleted = 0',
        [batchId]
      );
      if (batchRows.length > 0) {
        list.forEach((s: any) => { s.batchName = batchRows[0].name; });
      }
    }

    return { list, total };
  }

  // 获取学生详情
  async getStudentById(id: number): Promise<Student | null> {
    const [rows]: any = await pool.query(
      'SELECT * FROM students WHERE id = ? AND deleted = 0',
      [id]
    );
    if (rows.length === 0) return null;
    return this.mapStudentRow(rows[0], false);
  }

  // 创建学生
  async createStudent(data: {
    studentNo: string;
    name: string;
    gender?: string;
    department?: string;
    major?: string;
    className?: string;
    phone?: string;
    studentType?: string;
  }): Promise<number> {
    const [result]: any = await pool.query(
      `INSERT INTO students (student_no, name, gender, department, major, class_name, phone, student_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.studentNo, data.name, data.gender || null, data.department || null, data.major || null, data.className || null, data.phone || null, data.studentType || 'undergraduate']
    );
    return result.insertId;
  }

  // 更新学生
  async updateStudent(id: number, data: {
    studentNo?: string;
    name?: string;
    gender?: string;
    department?: string;
    major?: string;
    className?: string;
    phone?: string;
    studentType?: string;
  }): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.studentNo !== undefined) { fields.push('student_no = ?'); values.push(data.studentNo); }
    if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name); }
    if (data.gender !== undefined) { fields.push('gender = ?'); values.push(data.gender); }
    if (data.department !== undefined) { fields.push('department = ?'); values.push(data.department); }
    if (data.major !== undefined) { fields.push('major = ?'); values.push(data.major); }
    if (data.className !== undefined) { fields.push('class_name = ?'); values.push(data.className); }
    if (data.phone !== undefined) { fields.push('phone = ?'); values.push(data.phone); }
    if (data.studentType !== undefined) { fields.push('student_type = ?'); values.push(data.studentType); }

    if (fields.length === 0) return;

    values.push(id);
    await pool.query(
      `UPDATE students SET ${fields.join(', ')}, update_time = NOW() WHERE id = ? AND deleted = 0`,
      values
    );
  }

  // 删除学生（软删除）
  async deleteStudent(id: number): Promise<void> {
    await pool.query(
      'UPDATE students SET deleted = 1, update_time = NOW() WHERE id = ?',
      [id]
    );
  }

  // 批量导入学生
  async importStudents(students: {
    studentNo: string;
    name: string;
    gender?: string;
    department?: string;
    major?: string;
    className?: string;
    phone?: string;
    studentType?: string;
  }[]): Promise<{ count: number; errors: string[] }> {
    const errors: string[] = [];
    let count = 0;

    for (const s of students) {
      try {
        await pool.query(
          `INSERT INTO students (student_no, name, gender, department, major, class_name, phone, student_type)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE name = VALUES(name), department = VALUES(department), major = VALUES(major), class_name = VALUES(class_name), phone = VALUES(phone), update_time = NOW()`,
          [s.studentNo, s.name, s.gender || null, s.department || null, s.major || null, s.className || null, s.phone || null, s.studentType || 'undergraduate']
        );
        count++;
      } catch (err: any) {
        errors.push(`${s.studentNo}: ${err.message}`);
      }
    }

    return { count, errors };
  }

  // 获取学院列表（去重）
  async getDepartmentList(): Promise<string[]> {
    const [rows]: any = await pool.query(
      'SELECT DISTINCT department FROM students WHERE department IS NOT NULL AND deleted = 0 ORDER BY department'
    );
    return rows.map((r: any) => r.department);
  }

  // 设置学生角色（batch_student 中的 student_type 字段）
  async setStudentRole(batchId: number, studentId: number, role: string): Promise<void> {
    await pool.query(
      'UPDATE batch_student SET student_type = ?, update_time = NOW() WHERE batch_id = ? AND student_id = ? AND deleted = 0',
      [role, batchId, studentId]
    );
  }

  private mapStudentRow(row: any, withBatch: boolean): any {
    const result: any = {
      id: row.id,
      studentNo: row.student_no,
      name: row.name,
      gender: row.gender,
      department: row.department,
      major: row.major,
      className: row.class_name,
      phone: row.phone,
      studentType: row.student_type,
      status: withBatch ? (row.batch_status ?? row.status) : row.status,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
    };
    if (withBatch && row.batch_id) {
      result.batchId = row.batch_id;
    }
    return result;
  }
}

export default new StudentService();

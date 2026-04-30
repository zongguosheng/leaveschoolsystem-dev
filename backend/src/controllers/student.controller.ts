// backend/src/controllers/student.controller.ts

import { Request, Response } from 'express';
import studentService from '../services/student.service';
import logger from '../utils/logger';

export class StudentController {
  // 获取学生列表
  async getStudentList(req: Request, res: Response): Promise<void> {
    try {
      const { page, size, keyword, department, batchId, status } = req.query;
      const result = await studentService.getStudentList({
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20,
        keyword: keyword as string,
        department: department as string,
        batchId: batchId ? Number(batchId) : undefined,
        status: status !== undefined ? Number(status) : undefined,
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          list: result.list,
          pagination: {
            page: page ? Number(page) : 1,
            size: size ? Number(size) : 20,
            total: result.total,
          }
        }
      });
    } catch (error) {
      logger.error(`Get student list error: ${error}`);
      res.status(500).json({ code: 500, message: '获取学生列表失败', data: null });
    }
  }

  // 获取学生详情
  async getStudentById(req: Request, res: Response): Promise<void> {
    try {
      const student = await studentService.getStudentById(Number(req.params.id));
      if (!student) {
        res.status(404).json({ code: 404, message: '学生不存在', data: null });
        return;
      }
      res.json({ code: 200, message: '获取成功', data: student });
    } catch (error) {
      logger.error(`Get student error: ${error}`);
      res.status(500).json({ code: 500, message: '获取学生信息失败', data: null });
    }
  }

  // 创建学生
  async createStudent(req: Request, res: Response): Promise<void> {
    try {
      const { studentNo, name, gender, department, major, className, phone, studentType } = req.body;
      if (!studentNo || !name) {
        res.status(400).json({ code: 400, message: '学号和姓名为必填项', data: null });
        return;
      }
      const id = await studentService.createStudent({ studentNo, name, gender, department, major, className, phone, studentType });
      res.json({ code: 200, message: '创建成功', data: { id } });
    } catch (error) {
      logger.error(`Create student error: ${error}`);
      res.status(500).json({ code: 500, message: '创建学生失败', data: null });
    }
  }

  // 更新学生
  async updateStudent(req: Request, res: Response): Promise<void> {
    try {
      await studentService.updateStudent(Number(req.params.id), req.body);
      res.json({ code: 200, message: '更新成功', data: null });
    } catch (error) {
      logger.error(`Update student error: ${error}`);
      res.status(500).json({ code: 500, message: '更新学生失败', data: null });
    }
  }

  // 删除学生
  async deleteStudent(req: Request, res: Response): Promise<void> {
    try {
      await studentService.deleteStudent(Number(req.params.id));
      res.json({ code: 200, message: '删除成功', data: null });
    } catch (error) {
      logger.error(`Delete student error: ${error}`);
      res.status(500).json({ code: 500, message: '删除学生失败', data: null });
    }
  }

  // 批量导入学生
  async importStudents(req: Request, res: Response): Promise<void> {
    try {
      const { students } = req.body;
      if (!students || !Array.isArray(students)) {
        res.status(400).json({ code: 400, message: '请提供学生数据数组', data: null });
        return;
      }
      const result = await studentService.importStudents(students);
      res.json({ code: 200, message: `成功导入 ${result.count} 名学生`, data: result });
    } catch (error) {
      logger.error(`Import students error: ${error}`);
      res.status(500).json({ code: 500, message: '导入学生失败', data: null });
    }
  }

  // 获取学院列表
  async getDepartmentList(req: Request, res: Response): Promise<void> {
    try {
      const departments = await studentService.getDepartmentList();
      res.json({ code: 200, message: '获取成功', data: departments });
    } catch (error) {
      logger.error(`Get departments error: ${error}`);
      res.status(500).json({ code: 500, message: '获取学院列表失败', data: null });
    }
  }

  // 设置学生角色
  async setStudentRole(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, role } = req.body;
      const studentId = Number(req.params.id);
      if (!batchId || !role) {
        res.status(400).json({ code: 400, message: 'batchId 和 role 为必填项', data: null });
        return;
      }
      await studentService.setStudentRole(batchId, studentId, role);
      res.json({ code: 200, message: '角色设置成功', data: null });
    } catch (error) {
      logger.error(`Set student role error: ${error}`);
      res.status(500).json({ code: 500, message: '角色设置失败', data: null });
    }
  }
}

export default new StudentController();

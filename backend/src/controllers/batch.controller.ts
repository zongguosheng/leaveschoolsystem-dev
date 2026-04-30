// backend/src/controllers/batch.controller.ts

import { Request, Response } from 'express';
import batchService from '../services/batch.service';
import logger from '../utils/logger';
import { BatchStatus, BatchStudentStatus } from '../models/batch.model';

export class BatchController {
  /**
   * 创建批次
   */
  async createBatch(req: Request, res: Response): Promise<void> {
    try {
      const { name, startDate, endDate, studentTypes, description } = req.body;

      // 参数校验
      if (!name || !startDate || !endDate) {
        res.status(400).json({
          code: 400,
          message: '批次名称、开始日期和结束日期为必填项',
          data: null
        });
        return;
      }

      const batchId = await batchService.createBatch({
        name,
        startDate,
        endDate,
        studentTypes: studentTypes || ['undergraduate'],
        description
      });

      res.json({
        code: 200,
        message: '批次创建成功',
        data: { id: batchId }
      });
    } catch (error) {
      logger.error(`Create batch error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '创建批次失败',
        data: null
      });
    }
  }

  /**
   * 获取批次详情
   */
  async getBatchById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const batch = await batchService.getBatchById(Number(id));

      if (!batch) {
        res.status(404).json({
          code: 404,
          message: '批次不存在',
          data: null
        });
        return;
      }

      res.json({
        code: 200,
        message: '获取成功',
        data: batch
      });
    } catch (error) {
      logger.error(`Get batch error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取批次失败',
        data: null
      });
    }
  }

  /**
   * 获取批次列表
   */
  async getBatchList(req: Request, res: Response): Promise<void> {
    try {
      const { page, size, keyword, status } = req.query;

      const result = await batchService.getBatchList({
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20,
        keyword: keyword as string,
        status: status !== undefined ? Number(status) : undefined
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          list: result.list,
          pagination: {
            page: Number(page) || 1,
            size: Number(size) || 20,
            total: result.total,
            pages: Math.ceil(result.total / (Number(size) || 20))
          }
        }
      });
    } catch (error: any) {
      logger.error(`Get batch list error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取批次列表失败: ' + error.message,
        data: error.stack
      });
    }
  }

  /**
   * 更新批次
   */
  async updateBatch(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, startDate, endDate, studentTypes, description, status } = req.body;

      await batchService.updateBatch(Number(id), {
        name,
        startDate,
        endDate,
        studentTypes,
        description,
        status: status !== undefined ? Number(status) : undefined
      });

      res.json({
        code: 200,
        message: '更新成功',
        data: null
      });
    } catch (error) {
      logger.error(`Update batch error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '更新批次失败',
        data: null
      });
    }
  }

  /**
   * 删除批次
   */
  async deleteBatch(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      await batchService.deleteBatch(Number(id));

      res.json({
        code: 200,
        message: '删除成功',
        data: null
      });
    } catch (error) {
      logger.error(`Delete batch error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '删除批次失败',
        data: null
      });
    }
  }

  /**
   * 批量导入学生
   */
  async importStudents(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { students } = req.body;

      if (!Array.isArray(students) || students.length === 0) {
        res.status(400).json({
          code: 400,
          message: '学生列表不能为空',
          data: null
        });
        return;
      }

      await batchService.importStudents(Number(id), students);

      res.json({
        code: 200,
        message: '导入成功',
        data: { count: students.length }
      });
    } catch (error) {
      logger.error(`Import students error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '导入学生失败',
        data: null
      });
    }
  }

  /**
   * 获取批次学生列表
   */
  async getBatchStudents(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { page, size, keyword, status } = req.query;

      const result = await batchService.getBatchStudents(Number(id), {
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20,
        keyword: keyword as string,
        status: status !== undefined ? Number(status) : undefined
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          list: result.list,
          pagination: {
            page: Number(page) || 1,
            size: Number(size) || 20,
            total: result.total,
            pages: Math.ceil(result.total / (Number(size) || 20))
          }
        }
      });
    } catch (error) {
      logger.error(`Get batch students error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取学生列表失败',
        data: null
      });
    }
  }

  /**
   * 获取批次统计信息
   */
  async getBatchStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const stats = await batchService.getBatchStatistics(Number(id));

      res.json({
        code: 200,
        message: '获取成功',
        data: stats
      });
    } catch (error) {
      logger.error(`Get batch statistics error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取统计信息失败',
        data: null
      });
    }
  }

  /**
   * 更新批次学生信息
   */
  async updateBatchStudent(req: Request, res: Response): Promise<void> {
    try {
      const { id, studentId } = req.params;
      const { studentName, department, major, className, status, progress } = req.body;

      await batchService.updateStudentInfo(Number(id), Number(studentId), {
        studentName,
        department,
        major,
        className,
        status: status !== undefined ? Number(status) : undefined,
        progress: progress !== undefined ? Number(progress) : undefined
      });

      res.json({
        code: 200,
        message: '更新成功',
        data: null
      });
    } catch (error) {
      logger.error(`Update batch student error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '更新学生信息失败',
        data: null
      });
    }
  }

  /**
   * 移除批次学生
   */
  async removeBatchStudent(req: Request, res: Response): Promise<void> {
    try {
      const { id, studentId } = req.params;

      await batchService.removeStudent(Number(id), Number(studentId));

      res.json({
        code: 200,
        message: '移除成功',
        data: null
      });
    } catch (error) {
      logger.error(`Remove batch student error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '移除学生失败',
        data: null
      });
    }
  }

  /**
   * 获取批次状态选项
   */
  getBatchStatusOptions(req: Request, res: Response): void {
    res.json({
      code: 200,
      message: '获取成功',
      data: [
        { value: BatchStatus.NOT_STARTED, label: '未开始', color: '#909399' },
        { value: BatchStatus.IN_PROGRESS, label: '进行中', color: '#409EFF' },
        { value: BatchStatus.ENDED, label: '已结束', color: '#67C23A' },
        { value: BatchStatus.ARCHIVED, label: '已归档', color: '#E6A23C' }
      ]
    });
  }

  /**
   * 获取学生类型选项
   */
  getStudentTypeOptions(req: Request, res: Response): void {
    res.json({
      code: 200,
      message: '获取成功',
      data: [
        { value: 'undergraduate', label: '本科生' },
        { value: 'postgraduate', label: '研究生' },
        { value: 'phd', label: '博士生' },
        { value: 'international', label: '留学生' }
      ]
    });
  }

  /**
   * 获取归档批次列表
   */
  async getArchivedBatchList(req: Request, res: Response): Promise<void> {
    try {
      const { page, size, keyword, year } = req.query;

      const result = await batchService.getArchivedBatchList({
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20,
        keyword: keyword as string,
        year: year as string
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          list: result.list,
          pagination: {
            page: Number(page) || 1,
            size: Number(size) || 20,
            total: result.total,
            pages: Math.ceil(result.total / (Number(size) || 20))
          }
        }
      });
    } catch (error) {
      logger.error(`Get archived batch list error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取归档批次列表失败',
        data: null
      });
    }
  }

  /**
   * 获取归档批次学生数据
   */
  async getArchivedBatchStudents(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { page, size, keyword, status, department } = req.query;

      const result = await batchService.getArchivedBatchStudents(Number(id), {
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20,
        keyword: keyword as string,
        status: status !== undefined ? Number(status) : undefined,
        department: department as string
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          list: result.list,
          pagination: {
            page: Number(page) || 1,
            size: Number(size) || 20,
            total: result.total,
            pages: Math.ceil(result.total / (Number(size) || 20))
          }
        }
      });
    } catch (error) {
      logger.error(`Get archived batch students error: ${error}`);
      const errorMessage = error instanceof Error ? error.message : '获取归档学生数据失败';
      res.status(500).json({
        code: 500,
        message: errorMessage,
        data: null
      });
    }
  }

  /**
   * 获取归档批次详情（含统计）
   */
  async getArchivedBatchDetail(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const detail = await batchService.getArchivedBatchDetail(Number(id));

      if (!detail) {
        res.status(404).json({
          code: 404,
          message: '归档批次不存在',
          data: null
        });
        return;
      }

      res.json({
        code: 200,
        message: '获取成功',
        data: detail
      });
    } catch (error) {
      logger.error(`Get archived batch detail error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取归档批次详情失败',
        data: null
      });
    }
  }

  /**
   * 导出归档批次学生数据
   */
  async exportArchivedBatchStudents(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const result = await batchService.getArchivedBatchStudents(Number(batchId), {
        page: 1,
        size: 10000
      });

      // 简单 CSV 导出
      const header = '学号,姓名,学生类型,院系,专业,班级,状态,办理进度\n';
      const rows = result.list.map((s: any) =>
        `${s.studentNo},${s.studentName},${s.studentType},${s.department},${s.major},${s.className},${s.status === 2 ? '已完成' : s.status === 1 ? '办理中' : '未开始'},${s.progress || 0}%`
      ).join('\n');

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=archive_batch_${batchId}.csv`);
      res.send('\uFEFF' + header + rows);
    } catch (error) {
      logger.error(`Export archived students error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '导出失败',
        data: null
      });
    }
  }
}

export default new BatchController();

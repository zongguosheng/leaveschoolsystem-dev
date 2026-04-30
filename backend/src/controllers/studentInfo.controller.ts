// backend/src/controllers/studentInfo.controller.ts

import { Request, Response } from 'express';
import studentInfoService from '../services/studentInfo.service';
import { InfoConfirmStatus, InfoConfirmStatusText } from '../models/studentInfo.model';
import logger from '../utils/logger';

export class StudentInfoController {
  // 获取学生详细信息
  async getStudentInfo(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId } = req.params;

      const info = await studentInfoService.getStudentInfo(
        Number(batchId),
        Number(studentId)
      );

      if (!info) {
        res.status(404).json({
          code: 404,
          message: '学生信息不存在',
          data: null
        });
        return;
      }

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          ...info,
          infoConfirmStatusText: InfoConfirmStatusText[info.infoConfirmStatus]
        }
      });
    } catch (error) {
      logger.error(`Get student info error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取学生信息失败',
        data: null
      });
    }
  }

  // 确认学生信息
  async confirmStudentInfo(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId } = req.params;
      const { phone, email, remark } = req.body;

      // TODO: 从认证信息中获取当前用户ID
      const userId = (req as any).user?.id;

      await studentInfoService.confirmStudentInfo(
        Number(batchId),
        Number(studentId),
        { phone, email, remark },
        userId
      );

      res.json({
        code: 200,
        message: '信息确认成功',
        data: null
      });
    } catch (error) {
      logger.error(`Confirm student info error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '确认失败',
        data: null
      });
    }
  }

  // 提交信息反馈（有异议）
  async submitFeedback(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId } = req.params;
      const { issueType, issueContent, suggestedValue } = req.body;

      if (!issueType || !issueContent) {
        res.status(400).json({
          code: 400,
          message: '问题类型和描述为必填项',
          data: null
        });
        return;
      }

      // TODO: 从认证信息中获取当前用户ID
      const userId = (req as any).user?.id;

      await studentInfoService.submitInfoFeedback(
        Number(batchId),
        Number(studentId),
        { issueType, issueContent, suggestedValue },
        userId
      );

      res.json({
        code: 200,
        message: '反馈提交成功',
        data: null
      });
    } catch (error) {
      logger.error(`Submit feedback error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '提交失败',
        data: null
      });
    }
  }

  // 管理员更新学生信息
  async updateStudentInfo(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId } = req.params;
      const { studentName, phone, email, idCard, department, major, className } = req.body;

      // TODO: 从认证信息中获取当前用户ID
      const adminId = (req as any).user?.id;

      await studentInfoService.updateStudentInfoByAdmin(
        Number(batchId),
        Number(studentId),
        { studentName, phone, email, idCard, department, major, className },
        adminId
      );

      res.json({
        code: 200,
        message: '更新成功',
        data: null
      });
    } catch (error) {
      logger.error(`Update student info error: ${error}`);
      const message = error instanceof Error ? error.message : '更新失败';
      res.status(500).json({
        code: 500,
        message,
        data: null
      });
    }
  }

  // 获取确认记录
  async getConfirmLogs(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { studentId, limit } = req.query;

      const logs = await studentInfoService.getConfirmLogs(
        Number(batchId),
        studentId ? Number(studentId) : undefined,
        limit ? Number(limit) : 50
      );

      res.json({
        code: 200,
        message: '获取成功',
        data: logs
      });
    } catch (error) {
      logger.error(`Get confirm logs error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取记录失败',
        data: null
      });
    }
  }

  // 获取批次确认统计
  async getBatchConfirmStats(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;

      const stats = await studentInfoService.getBatchConfirmStatistics(Number(batchId));

      res.json({
        code: 200,
        message: '获取成功',
        data: stats
      });
    } catch (error) {
      logger.error(`Get batch confirm stats error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取统计失败',
        data: null
      });
    }
  }

  // 获取确认状态选项
  getConfirmStatusOptions(req: Request, res: Response): void {
    res.json({
      code: 200,
      message: '获取成功',
      data: [
        { value: InfoConfirmStatus.NOT_CONFIRMED, label: InfoConfirmStatusText[InfoConfirmStatus.NOT_CONFIRMED] },
        { value: InfoConfirmStatus.CONFIRMED, label: InfoConfirmStatusText[InfoConfirmStatus.CONFIRMED] },
        { value: InfoConfirmStatus.HAS_ISSUE, label: InfoConfirmStatusText[InfoConfirmStatus.HAS_ISSUE] }
      ]
    });
  }
}

export default new StudentInfoController();

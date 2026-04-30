// backend/src/controllers/finance.controller.ts

import { Request, Response } from 'express';
import financeService from '../services/finance.service';
import { FinanceStatus, FinanceStatusText } from '../models/finance.model';
import logger from '../utils/logger';

export class FinanceController {
  // ========== 缴费项目管理 ==========

  // 创建缴费项目
  async createFinanceItem(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, code, name, description, isRequired, sortOrder } = req.body;

      if (!batchId || !code || !name) {
        res.status(400).json({
          code: 400,
          message: '批次ID、项目代码和名称为必填项',
          data: null
        });
        return;
      }

      const itemId = await financeService.createFinanceItem({
        batchId: Number(batchId),
        code,
        name,
        description,
        isRequired,
        sortOrder
      });

      res.status(201).json({
        code: 201,
        message: '创建成功',
        data: { id: itemId }
      });
    } catch (error) {
      logger.error(`Create finance item error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '创建失败',
        data: null
      });
    }
  }

  // 获取缴费项目列表
  async getFinanceItems(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { includeDisabled } = req.query;

      const items = await financeService.getFinanceItems(
        Number(batchId),
        includeDisabled === 'true'
      );

      res.json({
        code: 200,
        message: '获取成功',
        data: items
      });
    } catch (error) {
      logger.error(`Get finance items error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  // 更新缴费项目
  async updateFinanceItem(req: Request, res: Response): Promise<void> {
    try {
      const { itemId } = req.params;
      const { name, description, isRequired, status, sortOrder } = req.body;

      await financeService.updateFinanceItem(Number(itemId), {
        name,
        description,
        isRequired,
        status: status !== undefined ? Number(status) : undefined,
        sortOrder
      });

      res.json({
        code: 200,
        message: '更新成功',
        data: null
      });
    } catch (error) {
      logger.error(`Update finance item error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '更新失败',
        data: null
      });
    }
  }

  // 删除缴费项目
  async deleteFinanceItem(req: Request, res: Response): Promise<void> {
    try {
      const { itemId } = req.params;

      await financeService.deleteFinanceItem(Number(itemId));

      res.json({
        code: 200,
        message: '删除成功',
        data: null
      });
    } catch (error) {
      logger.error(`Delete finance item error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '删除失败',
        data: null
      });
    }
  }

  // ========== 学生财务记录管理 ==========

  // 获取学生财务记录
  async getStudentFinances(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId } = req.params;

      const finances = await financeService.getStudentFinances(
        Number(batchId),
        Number(studentId)
      );

      res.json({
        code: 200,
        message: '获取成功',
        data: finances.map(f => ({
          ...f,
          statusText: FinanceStatusText[f.status]
        }))
      });
    } catch (error) {
      logger.error(`Get student finances error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  // 获取学生财务汇总
  async getStudentFinanceSummary(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId } = req.params;

      const summary = await financeService.getStudentFinanceSummary(
        Number(batchId),
        Number(studentId)
      );

      if (!summary) {
        res.status(404).json({
          code: 404,
          message: '财务记录不存在',
          data: null
        });
        return;
      }

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          ...summary,
          statusText: FinanceStatusText[summary.status]
        }
      });
    } catch (error) {
      logger.error(`Get student finance summary error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  // 初始化学生财务记录
  async initStudentFinances(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, itemId, defaultAmount } = req.body;

      if (!batchId || !itemId || !defaultAmount) {
        res.status(400).json({
          code: 400,
          message: '批次ID、项目ID和默认金额为必填项',
          data: null
        });
        return;
      }

      await financeService.initStudentFinances(
        Number(batchId),
        Number(itemId),
        Number(defaultAmount)
      );

      res.json({
        code: 200,
        message: '初始化成功',
        data: null
      });
    } catch (error) {
      logger.error(`Init student finances error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '初始化失败',
        data: null
      });
    }
  }

  // 缴费
  async payStudentFinance(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId, itemId } = req.params;
      const { amount, payMethod, payOrderNo, remark } = req.body;

      if (!amount || amount <= 0) {
        res.status(400).json({
          code: 400,
          message: '缴费金额必须大于0',
          data: null
        });
        return;
      }

      const operator = (req as any).user?.name || (req as any).user?.username;

      await financeService.payStudentFinance(
        Number(batchId),
        Number(studentId),
        Number(itemId),
        { amount: Number(amount), payMethod, payOrderNo, remark },
        operator
      );

      res.json({
        code: 200,
        message: '缴费成功',
        data: null
      });
    } catch (error) {
      logger.error(`Pay student finance error: ${error}`);
      const message = error instanceof Error ? error.message : '缴费失败';
      res.status(500).json({
        code: 500,
        message,
        data: null
      });
    }
  }

  // 免除费用
  async waiveStudentFinance(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId, itemId } = req.params;
      const { remark } = req.body;

      const operator = (req as any).user?.name || (req as any).user?.username;

      await financeService.waiveStudentFinance(
        Number(batchId),
        Number(studentId),
        Number(itemId),
        remark,
        operator
      );

      res.json({
        code: 200,
        message: '免除成功',
        data: null
      });
    } catch (error) {
      logger.error(`Waive student finance error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '免除失败',
        data: null
      });
    }
  }

  // ========== 统计查询 ==========

  // 获取批次财务统计
  async getBatchFinanceStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;

      const stats = await financeService.getBatchFinanceStatistics(Number(batchId));

      res.json({
        code: 200,
        message: '获取成功',
        data: stats
      });
    } catch (error) {
      logger.error(`Get batch finance statistics error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取统计失败',
        data: null
      });
    }
  }

  // 获取缴费记录日志
  async getPaymentLogs(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { studentId, limit } = req.query;

      const logs = await financeService.getPaymentLogs(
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
      logger.error(`Get payment logs error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取记录失败',
        data: null
      });
    }
  }

  // 获取缴费状态选项
  getFinanceStatusOptions(req: Request, res: Response): void {
    res.json({
      code: 200,
      message: '获取成功',
      data: [
        { value: FinanceStatus.UNPAID, label: FinanceStatusText[FinanceStatus.UNPAID] },
        { value: FinanceStatus.PARTIAL, label: FinanceStatusText[FinanceStatus.PARTIAL] },
        { value: FinanceStatus.PAID, label: FinanceStatusText[FinanceStatus.PAID] },
        { value: FinanceStatus.WAIVED, label: FinanceStatusText[FinanceStatus.WAIVED] }
      ]
    });
  }
}

export default new FinanceController();

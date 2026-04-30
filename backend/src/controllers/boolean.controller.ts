// backend/src/controllers/boolean.controller.ts

import { Request, Response } from 'express';
import booleanService from '../services/boolean.service';
import {
  BooleanStatus,
  BooleanStatusText,
  BooleanLinkType,
  BooleanLinkTypeText,
  AuditAction,
  AuditActionText
} from '../models/boolean.model';
import logger from '../utils/logger';

export class BooleanController {
  // ========== 环节配置管理 ==========

  // 创建环节配置
  async createLinkConfig(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, code, name, description, linkType, dataSource, isRequired, sortOrder } = req.body;

      if (!batchId || !code || !name) {
        res.status(400).json({
          code: 400,
          message: '批次ID、环节代码和名称为必填项',
          data: null
        });
        return;
      }

      const linkId = await booleanService.createLinkConfig({
        batchId: Number(batchId),
        code,
        name,
        description,
        linkType: linkType ? Number(linkType) : undefined,
        dataSource,
        isRequired,
        sortOrder: sortOrder ? Number(sortOrder) : undefined
      });

      res.status(201).json({
        code: 201,
        message: '创建成功',
        data: { id: linkId }
      });
    } catch (error) {
      logger.error(`Create link config error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '创建失败',
        data: null
      });
    }
  }

  // 获取环节配置列表
  async getLinkConfigs(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { includeDisabled } = req.query;

      const configs = await booleanService.getLinkConfigs(
        Number(batchId),
        includeDisabled === 'true'
      );

      res.json({
        code: 200,
        message: '获取成功',
        data: configs.map(c => ({
          ...c,
          linkTypeText: BooleanLinkTypeText[c.linkType as BooleanLinkType]
        }))
      });
    } catch (error) {
      logger.error(`Get link configs error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  // 更新环节配置
  async updateLinkConfig(req: Request, res: Response): Promise<void> {
    try {
      const { linkId } = req.params;
      const { name, description, linkType, dataSource, isRequired, sortOrder, status } = req.body;

      await booleanService.updateLinkConfig(Number(linkId), {
        name,
        description,
        linkType: linkType !== undefined ? Number(linkType) : undefined,
        dataSource,
        isRequired,
        sortOrder: sortOrder !== undefined ? Number(sortOrder) : undefined,
        status: status !== undefined ? Number(status) : undefined
      });

      res.json({
        code: 200,
        message: '更新成功',
        data: null
      });
    } catch (error) {
      logger.error(`Update link config error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '更新失败',
        data: null
      });
    }
  }

  // 删除环节配置
  async deleteLinkConfig(req: Request, res: Response): Promise<void> {
    try {
      const { linkId } = req.params;

      await booleanService.deleteLinkConfig(Number(linkId));

      res.json({
        code: 200,
        message: '删除成功',
        data: null
      });
    } catch (error) {
      logger.error(`Delete link config error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '删除失败',
        data: null
      });
    }
  }

  // ========== 学生环节状态管理 ==========

  // 初始化学生环节状态
  async initStudentStatuses(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { studentIds } = req.body;

      if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
        res.status(400).json({
          code: 400,
          message: '学生ID列表为必填项',
          data: null
        });
        return;
      }

      await booleanService.initStudentStatuses(Number(batchId), studentIds.map(Number));

      res.json({
        code: 200,
        message: '初始化成功',
        data: null
      });
    } catch (error) {
      logger.error(`Init student statuses error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '初始化失败',
        data: null
      });
    }
  }

  // 获取学生环节状态
  async getStudentStatuses(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId } = req.params;

      const statuses = await booleanService.getStudentStatuses(Number(batchId), Number(studentId));

      res.json({
        code: 200,
        message: '获取成功',
        data: statuses.map(s => ({
          ...s,
          statusText: BooleanStatusText[s.status],
          linkTypeText: s.linkType ? BooleanLinkTypeText[s.linkType as BooleanLinkType] : undefined
        }))
      });
    } catch (error) {
      logger.error(`Get student statuses error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  // 更新系统判断结果
  async updateAutoResult(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId, linkId } = req.params;
      const { result } = req.body;
      const operator = (req as any).user?.name || (req as any).user?.username;

      if (result === undefined) {
        res.status(400).json({
          code: 400,
          message: '判断结果为必填项',
          data: null
        });
        return;
      }

      await booleanService.updateAutoResult(
        Number(batchId),
        Number(studentId),
        Number(linkId),
        Boolean(result),
        operator
      );

      res.json({
        code: 200,
        message: '更新成功',
        data: null
      });
    } catch (error) {
      logger.error(`Update auto result error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '更新失败',
        data: null
      });
    }
  }

  // 人工审核
  async auditStatus(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId, linkId } = req.params;
      const { action, remark } = req.body;
      const operator = (req as any).user?.name || (req as any).user?.username;

      if (action === undefined) {
        res.status(400).json({
          code: 400,
          message: '审核操作为必填项',
          data: null
        });
        return;
      }

      await booleanService.auditStatus(
        Number(batchId),
        Number(studentId),
        Number(linkId),
        Number(action),
        operator,
        remark
      );

      res.json({
        code: 200,
        message: '审核成功',
        data: null
      });
    } catch (error) {
      logger.error(`Audit status error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '审核失败',
        data: null
      });
    }
  }

  // 批量审核
  async batchAudit(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { linkId, studentIds, action, remark } = req.body;
      const operator = (req as any).user?.name || (req as any).user?.username;

      if (!linkId || !studentIds || !Array.isArray(studentIds) || action === undefined) {
        res.status(400).json({
          code: 400,
          message: '环节ID、学生ID列表和审核操作为必填项',
          data: null
        });
        return;
      }

      const result = await booleanService.batchAudit({
        batchId: Number(batchId),
        linkId: Number(linkId),
        studentIds: studentIds.map(Number),
        action: Number(action),
        remark
      }, operator);

      res.json({
        code: 200,
        message: '批量审核完成',
        data: result
      });
    } catch (error) {
      logger.error(`Batch audit error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '批量审核失败',
        data: null
      });
    }
  }

  // ========== 统计查询 ==========

  // 获取学生环节汇总
  async getStudentSummary(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId } = req.params;

      const summary = await booleanService.getStudentSummary(Number(batchId), Number(studentId));

      if (!summary) {
        res.status(404).json({
          code: 404,
          message: '学生环节数据不存在',
          data: null
        });
        return;
      }

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          ...summary,
          overallStatusText: BooleanStatusText[summary.overallStatus]
        }
      });
    } catch (error) {
      logger.error(`Get student summary error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  // 获取批次统计
  async getBatchStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;

      const stats = await booleanService.getBatchStatistics(Number(batchId));

      res.json({
        code: 200,
        message: '获取成功',
        data: stats
      });
    } catch (error) {
      logger.error(`Get batch statistics error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取统计失败',
        data: null
      });
    }
  }

  // 获取学生列表
  async getStudentList(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { status, linkId, page, size } = req.query;

      const result = await booleanService.getStudentList(Number(batchId), {
        status: status !== undefined ? Number(status) : undefined,
        linkId: linkId !== undefined ? Number(linkId) : undefined,
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          list: result.list.map(s => ({
            ...s,
            overallStatusText: BooleanStatusText[s.overallStatus]
          })),
          pagination: {
            page: Number(page) || 1,
            size: Number(size) || 20,
            total: result.total,
            pages: Math.ceil(result.total / (Number(size) || 20))
          }
        }
      });
    } catch (error) {
      logger.error(`Get student list error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取列表失败',
        data: null
      });
    }
  }

  // 获取审核日志
  async getAuditLogs(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { studentId, linkId, limit } = req.query;

      const logs = await booleanService.getAuditLogs(Number(batchId), {
        studentId: studentId !== undefined ? Number(studentId) : undefined,
        linkId: linkId !== undefined ? Number(linkId) : undefined,
        limit: limit ? Number(limit) : 50
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: logs.map(l => ({
          ...l,
          actionText: AuditActionText[l.action as AuditAction],
          beforeStatusText: l.beforeStatus !== undefined ? BooleanStatusText[l.beforeStatus as BooleanStatus] : undefined,
          afterStatusText: l.afterStatus !== undefined ? BooleanStatusText[l.afterStatus as BooleanStatus] : undefined
        }))
      });
    } catch (error) {
      logger.error(`Get audit logs error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取日志失败',
        data: null
      });
    }
  }

  // 获取状态选项
  getStatusOptions(req: Request, res: Response): void {
    res.json({
      code: 200,
      message: '获取成功',
      data: [
        { value: BooleanStatus.UNCHECKED, label: BooleanStatusText[BooleanStatus.UNCHECKED] },
        { value: BooleanStatus.PASSED, label: BooleanStatusText[BooleanStatus.PASSED] },
        { value: BooleanStatus.REJECTED, label: BooleanStatusText[BooleanStatus.REJECTED] },
        { value: BooleanStatus.PENDING, label: BooleanStatusText[BooleanStatus.PENDING] }
      ]
    });
  }

  // 获取环节类型选项
  getLinkTypeOptions(req: Request, res: Response): void {
    res.json({
      code: 200,
      message: '获取成功',
      data: [
        { value: BooleanLinkType.SYSTEM, label: BooleanLinkTypeText[BooleanLinkType.SYSTEM] },
        { value: BooleanLinkType.MANUAL, label: BooleanLinkTypeText[BooleanLinkType.MANUAL] }
      ]
    });
  }
}

export default new BooleanController();

// backend/src/controllers/completion.controller.ts

import { Request, Response } from 'express';
import completionService from '../services/completion.service';
import { CompletionStatus, CompletionStatusText } from '../models/completion.model';
import logger from '../utils/logger';

export class CompletionController {
  // ========== 模板管理 ==========

  // 创建模板
  async createTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, name, content, header, footer, sealUrl, isDefault } = req.body;

      if (!batchId || !name) {
        res.status(400).json({
          code: 400,
          message: '批次ID和模板名称为必填项',
          data: null
        });
        return;
      }

      const templateId = await completionService.createTemplate({
        batchId: Number(batchId),
        name,
        content,
        header,
        footer,
        sealUrl,
        isDefault
      });

      res.status(201).json({
        code: 201,
        message: '创建成功',
        data: { id: templateId }
      });
    } catch (error) {
      logger.error(`Create completion template error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '创建失败',
        data: null
      });
    }
  }

  // 获取模板列表
  async getTemplates(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;

      const templates = await completionService.getTemplates(Number(batchId));

      res.json({
        code: 200,
        message: '获取成功',
        data: templates
      });
    } catch (error) {
      logger.error(`Get completion templates error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  // 更新模板
  async updateTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { templateId } = req.params;
      const { name, content, header, footer, sealUrl, isDefault, status } = req.body;

      await completionService.updateTemplate(Number(templateId), {
        name,
        content,
        header,
        footer,
        sealUrl,
        isDefault,
        status
      });

      res.json({
        code: 200,
        message: '更新成功',
        data: null
      });
    } catch (error) {
      logger.error(`Update completion template error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '更新失败',
        data: null
      });
    }
  }

  // 删除模板
  async deleteTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { templateId } = req.params;

      await completionService.deleteTemplate(Number(templateId));

      res.json({
        code: 200,
        message: '删除成功',
        data: null
      });
    } catch (error) {
      logger.error(`Delete completion template error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '删除失败',
        data: null
      });
    }
  }

  // ========== 办结单管理 ==========

  // 生成办结单
  async generateCompletion(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId, templateId, completionData } = req.body;

      if (!batchId || !studentId || !completionData) {
        res.status(400).json({
          code: 400,
          message: '批次ID、学生ID和办结单数据为必填项',
          data: null
        });
        return;
      }

      const completionId = await completionService.generateCompletion({
        batchId: Number(batchId),
        studentId: Number(studentId),
        templateId: templateId ? Number(templateId) : undefined,
        completionData
      });

      res.status(201).json({
        code: 201,
        message: '生成成功',
        data: { id: completionId }
      });
    } catch (error) {
      logger.error(`Generate completion error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '生成失败',
        data: null
      });
    }
  }

  // 获取学生办结单
  async getStudentCompletion(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentId } = req.params;

      const completion = await completionService.getStudentCompletion(
        Number(batchId),
        Number(studentId)
      );

      if (!completion) {
        res.status(404).json({
          code: 404,
          message: '办结单不存在',
          data: null
        });
        return;
      }

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          ...completion,
          statusText: CompletionStatusText[completion.status]
        }
      });
    } catch (error) {
      logger.error(`Get student completion error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  // 确认办结单
  async confirmCompletion(req: Request, res: Response): Promise<void> {
    try {
      const { completionId } = req.params;
      const operator = (req as any).user?.name || (req as any).user?.username;

      await completionService.confirmCompletion(Number(completionId), operator);

      res.json({
        code: 200,
        message: '确认成功',
        data: null
      });
    } catch (error) {
      logger.error(`Confirm completion error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '确认失败',
        data: null
      });
    }
  }

  // 记录打印
  async recordPrint(req: Request, res: Response): Promise<void> {
    try {
      const { completionId } = req.params;
      const operator = (req as any).user?.name || (req as any).user?.username;

      await completionService.recordPrint(Number(completionId), operator);

      res.json({
        code: 200,
        message: '打印记录成功',
        data: null
      });
    } catch (error) {
      logger.error(`Record print error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '记录失败',
        data: null
      });
    }
  }

  // 获取办结单渲染内容
  async getCompletionContent(req: Request, res: Response): Promise<void> {
    try {
      const { completionId } = req.params;

      const content = await completionService.renderCompletionContent(Number(completionId));

      if (!content) {
        res.status(404).json({
          code: 404,
          message: '办结单不存在',
          data: null
        });
        return;
      }

      res.json({
        code: 200,
        message: '获取成功',
        data: { content }
      });
    } catch (error) {
      logger.error(`Get completion content error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  // ========== 统计查询 ==========

  // 获取批次办结统计
  async getBatchCompletionStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;

      const stats = await completionService.getBatchCompletionStatistics(Number(batchId));

      res.json({
        code: 200,
        message: '获取成功',
        data: stats
      });
    } catch (error) {
      logger.error(`Get batch completion statistics error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取统计失败',
        data: null
      });
    }
  }

  // 获取办结单列表
  async getCompletionList(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { status, page, size } = req.query;

      const result = await completionService.getCompletionList(Number(batchId), {
        status: status !== undefined ? Number(status) : undefined,
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          list: result.list.map(c => ({
            ...c,
            statusText: CompletionStatusText[c.status]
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
      logger.error(`Get completion list error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取列表失败',
        data: null
      });
    }
  }

  // 获取办结状态选项
  getCompletionStatusOptions(req: Request, res: Response): void {
    res.json({
      code: 200,
      message: '获取成功',
      data: [
        { value: CompletionStatus.NOT_GENERATED, label: CompletionStatusText[CompletionStatus.NOT_GENERATED] },
        { value: CompletionStatus.GENERATED, label: CompletionStatusText[CompletionStatus.GENERATED] },
        { value: CompletionStatus.CONFIRMED, label: CompletionStatusText[CompletionStatus.CONFIRMED] },
        { value: CompletionStatus.PRINTED, label: CompletionStatusText[CompletionStatus.PRINTED] }
      ]
    });
  }
}

export default new CompletionController();

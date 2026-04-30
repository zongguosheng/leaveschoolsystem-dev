import { Request, Response, NextFunction } from 'express';
import { processEngineService } from '../services/process-engine.service';
import { CreateProcessConfigRequest, UpdateProcessConfigRequest } from '../types/process-engine.types';

export class ProcessEngineController {
  /**
   * 获取流程配置列表
   */
  async getConfigList(req: Request, res: Response, next: NextFunction) {
    try {
      const { batchId, studentType, page, size } = req.query;

      const result = await processEngineService.getConfigList({
        batchId: batchId ? Number(batchId) : undefined,
        studentType: studentType as string,
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20
      });

      res.json({
        code: 200,
        data: result,
        message: 'success'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取流程配置详情
   */
  async getConfigById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const config = await processEngineService.getConfigById(Number(id));

      res.json({
        code: 200,
        data: config,
        message: 'success'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 创建流程配置
   */
  async createConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const data: CreateProcessConfigRequest = req.body;
      const userId = req.user?.id;

      const config = await processEngineService.createConfig(data, userId || 0);

      res.json({
        code: 200,
        data: config,
        message: '创建成功'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 更新流程配置
   */
  async updateConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data: UpdateProcessConfigRequest = req.body;

      const config = await processEngineService.updateConfig(Number(id), data);

      res.json({
        code: 200,
        data: config,
        message: '更新成功'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 删除流程配置
   */
  async deleteConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      await processEngineService.deleteConfig(Number(id));

      res.json({
        code: 200,
        message: '删除成功'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取学生流程状态
   */
  async getStudentProcessStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { studentId } = req.params;
      const { batchId } = req.query;

      const status = await processEngineService.getStudentProcessStatus(
        Number(studentId),
        Number(batchId)
      );

      res.json({
        code: 200,
        data: status,
        message: 'success'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 开始办理节点
   */
  async startNode(req: Request, res: Response, next: NextFunction) {
    try {
      const { nodeId } = req.params;
      const { studentId, batchId } = req.body;

      await processEngineService.startNode(Number(nodeId), Number(studentId), Number(batchId));

      res.json({
        code: 200,
        message: '已开始办理'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 完成节点
   */
  async completeNode(req: Request, res: Response, next: NextFunction) {
    try {
      const { nodeId } = req.params;
      const { studentId, batchId, remark } = req.body;

      const result = await processEngineService.completeNode(
        Number(nodeId),
        Number(studentId),
        Number(batchId),
        remark
      );

      res.json({
        code: 200,
        data: result,
        message: '节点完成'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 跳过节点
   */
  async skipNode(req: Request, res: Response, next: NextFunction) {
    try {
      const { nodeId } = req.params;
      const { studentId, batchId, reason } = req.body;

      await processEngineService.skipNode(Number(nodeId), Number(studentId), Number(batchId), reason);

      res.json({
        code: 200,
        message: '已跳过节点'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 重置节点
   */
  async resetNode(req: Request, res: Response, next: NextFunction) {
    try {
      const { nodeId } = req.params;
      const { studentId, batchId, reason } = req.body;

      await processEngineService.resetNode(Number(nodeId), Number(studentId), Number(batchId), reason);

      res.json({
        code: 200,
        message: '节点已重置'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 初始化学生流程
   */
  async initStudentProcess(req: Request, res: Response, next: NextFunction) {
    try {
      const { studentId, batchId, studentType } = req.body;

      await processEngineService.initStudentProcess(
        Number(studentId),
        Number(batchId),
        studentType as string
      );

      res.json({
        code: 200,
        message: '流程初始化成功'
      });
    } catch (error) {
      next(error);
    }
  }
}

export const processEngineController = new ProcessEngineController();

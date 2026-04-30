// backend/src/controllers/process.controller.ts

import { Request, Response } from 'express';
import * as path from 'path';
import processConfigService from '../services/processConfig.service';
import processEngineService from '../services/processEngine.service';
import processPageGenerator from '../services/processPageGenerator.service';
import logger from '../utils/logger';
import { NodeStatus } from '../models/processConfig.model';

export class ProcessController {
  async createConfig(req: Request, res: Response): Promise<void> {
    try {
      const configId = await processConfigService.createConfig(req.body);
      res.status(201).json({ code: 201, message: '流程配置创建成功', data: { id: configId } });
    } catch (error) {
      logger.error(`Create process config error: ${error}`);
      res.status(500).json({ code: 500, message: '创建流程配置失败', data: null });
    }
  }

  async getConfig(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, studentType } = req.params;
      const config = await processConfigService.getConfigByBatchAndType(
        Number(batchId),
        String(studentType)
      );

      if (!config) {
        res.status(404).json({ code: 404, message: '流程配置不存在', data: null });
        return;
      }

      res.json({ code: 200, message: '获取成功', data: config });
    } catch (error) {
      logger.error(`Get process config error: ${error}`);
      res.status(500).json({ code: 500, message: '获取流程配置失败', data: null });
    }
  }

  async updateConfig(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await processConfigService.updateConfig(Number(id), req.body);
      res.json({ code: 200, message: '更新成功', data: null });
    } catch (error) {
      logger.error(`Update process config error: ${error}`);
      res.status(500).json({ code: 500, message: '更新流程配置失败', data: null });
    }
  }

  async deleteConfig(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await processConfigService.deleteConfig(Number(id));
      res.json({ code: 200, message: '删除成功', data: null });
    } catch (error) {
      logger.error(`Delete process config error: ${error}`);
      res.status(500).json({ code: 500, message: '删除流程配置失败', data: null });
    }
  }

  async getStudentProgress(req: Request, res: Response): Promise<void> {
    try {
      const { studentId } = req.params;
      const progress = await processEngineService.getStudentProgress(Number(studentId));

      if (!progress) {
        res.status(404).json({ code: 404, message: '学生流程进度不存在', data: null });
        return;
      }

      res.json({ code: 200, message: '获取成功', data: progress });
    } catch (error) {
      logger.error(`Get student progress error: ${error}`);
      res.status(500).json({ code: 500, message: '获取学生进度失败', data: null });
    }
  }

  async canProcessNode(req: Request, res: Response): Promise<void> {
    try {
      const { studentId, nodeId } = req.params;
      const result = await processEngineService.canProcessNode(
        Number(studentId),
        Number(nodeId)
      );

      res.json({ code: 200, message: '获取成功', data: result });
    } catch (error) {
      logger.error(`Check can process node error: ${error}`);
      res.status(500).json({ code: 500, message: '检查失败', data: null });
    }
  }

  async updateNodeStatus(req: Request, res: Response): Promise<void> {
    try {
      const { studentId, nodeId } = req.params;
      const { status, remark } = req.body;

      if (!Object.values(NodeStatus).includes(Number(status))) {
        res.status(400).json({ code: 400, message: '无效的状态值', data: null });
        return;
      }

      await processEngineService.updateNodeStatus(
        Number(studentId),
        Number(nodeId),
        Number(status) as NodeStatus,
        remark
      );

      res.json({ code: 200, message: '状态更新成功', data: null });
    } catch (error) {
      logger.error(`Update node status error: ${error}`);
      res.status(500).json({ code: 500, message: '更新状态失败', data: null });
    }
  }

  async skipNode(req: Request, res: Response): Promise<void> {
    try {
      const { studentId, nodeId } = req.params;
      const { reason } = req.body;

      await processEngineService.skipNode(
        Number(studentId),
        Number(nodeId),
        reason
      );

      res.json({ code: 200, message: '节点已跳过', data: null });
    } catch (error) {
      logger.error(`Skip node error: ${error}`);
      res.status(500).json({ code: 500, message: '跳过节点失败', data: null });
    }
  }

  async initializeStudentProcess(req: Request, res: Response): Promise<void> {
    try {
      const { studentId } = req.body;

      await processEngineService.initializeStudentProcess(Number(studentId));

      res.json({ code: 200, message: '流程初始化成功', data: null });
    } catch (error) {
      logger.error(`Initialize student process error: ${error}`);
      res.status(500).json({ code: 500, message: '初始化失败', data: null });
    }
  }

  // 获取流程配置列表
  async getConfigList(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.query;
      const configs = await processConfigService.getConfigList(
        batchId ? Number(batchId) : undefined
      );
      res.json({ code: 200, message: '获取成功', data: configs });
    } catch (error) {
      logger.error(`Get config list error: ${error}`);
      res.status(500).json({ code: 500, message: '获取列表失败', data: null });
    }
  }

  // 获取节点代码选项
  async getNodeCodeOptions(req: Request, res: Response): Promise<void> {
    try {
      const options = processConfigService.getNodeCodeOptions();
      res.json({ code: 200, message: '获取成功', data: options });
    } catch (error) {
      logger.error(`Get node code options error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  // 生成流程静态页面
  async generateProcessPage(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { theme, title } = req.body;

      const config = await processConfigService.getConfigById(Number(id));
      if (!config) {
        res.status(404).json({ code: 404, message: '流程配置不存在', data: null });
        return;
      }

      const filePath = await processPageGenerator.generateProcessPage(config, {
        theme: theme || 'default',
        title: title || config.name,
        showProgress: true,
        editable: false
      });

      res.json({
        code: 200,
        message: '页面生成成功',
        data: {
          filePath,
          url: `/process-pages/${path.basename(filePath)}`
        }
      });
    } catch (error) {
      logger.error(`Generate process page error: ${error}`);
      res.status(500).json({ code: 500, message: '生成页面失败', data: null });
    }
  }

  // 生成流程预览页面
  async generatePreviewPage(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const config = await processConfigService.getConfigById(Number(id));
      if (!config) {
        res.status(404).json({ code: 404, message: '流程配置不存在', data: null });
        return;
      }

      const filePath = await processPageGenerator.generatePreviewPage(config);

      res.json({
        code: 200,
        message: '预览页面生成成功',
        data: {
          filePath,
          url: `/process-pages/preview/${path.basename(filePath)}`
        }
      });
    } catch (error) {
      logger.error(`Generate preview page error: ${error}`);
      res.status(500).json({ code: 500, message: '生成预览页面失败', data: null });
    }
  }
  // 发布流程配置
  async publishConfig(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await processConfigService.publishConfig(Number(id));
      res.json({ code: 200, message: '发布成功', data: null });
    } catch (error) {
      logger.error(`Publish config error: ${error}`);
      res.status(500).json({ code: 500, message: '发布失败', data: null });
    }
  }

  // 归档流程配置
  async archiveConfig(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await processConfigService.archiveConfig(Number(id));
      res.json({ code: 200, message: '归档成功', data: null });
    } catch (error) {
      logger.error(`Archive config error: ${error}`);
      res.status(500).json({ code: 500, message: '归档失败', data: null });
    }
  }

  // 根据 ID 获取流程配置（前端 process-engine 用）
  async getConfigById(req: Request, res: Response): Promise<void> {
    try {
      const config = await processConfigService.getConfigById(Number(req.params.id));
      if (!config) {
        res.status(404).json({ code: 404, message: '流程配置不存在', data: null });
        return;
      }
      res.json({ code: 200, message: '获取成功', data: config });
    } catch (error) {
      logger.error(`Get config by id error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  // 获取学生流程状态（前端 process-engine 用）
  async getStudentProcessStatus(req: Request, res: Response): Promise<void> {
    try {
      const { studentId } = req.params;
      const { batchId } = req.query;
      const progress = await processEngineService.getStudentProgress(Number(studentId));
      if (!progress) {
        res.status(404).json({ code: 404, message: '学生流程状态不存在', data: null });
        return;
      }
      res.json({ code: 200, message: '获取成功', data: progress });
    } catch (error) {
      logger.error(`Get student process status error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  // 开始办理节点
  async startNode(req: Request, res: Response): Promise<void> {
    try {
      const { nodeId } = req.params;
      const { studentId, batchId } = req.body;
      const canProcess = await processEngineService.canProcessNode(Number(studentId), Number(nodeId));
      if (!canProcess.allowed) {
        res.status(400).json({ code: 400, message: canProcess.reason || '当前无法办理该节点', data: null });
        return;
      }
      await processEngineService.updateNodeStatus(Number(studentId), Number(nodeId), NodeStatus.IN_PROGRESS);
      res.json({ code: 200, message: '节点开始办理', data: null });
    } catch (error) {
      logger.error(`Start node error: ${error}`);
      res.status(500).json({ code: 500, message: '开始办理失败', data: null });
    }
  }

  // 完成节点
  async completeNode(req: Request, res: Response): Promise<void> {
    try {
      const { nodeId } = req.params;
      const { studentId, batchId, remark } = req.body;
      await processEngineService.updateNodeStatus(Number(studentId), Number(nodeId), NodeStatus.COMPLETED, remark);
      res.json({ code: 200, message: '节点已完成', data: null });
    } catch (error) {
      logger.error(`Complete node error: ${error}`);
      res.status(500).json({ code: 500, message: '完成节点失败', data: null });
    }
  }

  // 跳过节点（按 nodeId，前端 process-engine 用）
  async skipNodeByNodeId(req: Request, res: Response): Promise<void> {
    try {
      const { nodeId } = req.params;
      const { studentId, batchId, reason } = req.body;
      await processEngineService.skipNode(Number(studentId), Number(nodeId), reason);
      res.json({ code: 200, message: '节点已跳过', data: null });
    } catch (error) {
      logger.error(`Skip node by nodeId error: ${error}`);
      res.status(500).json({ code: 500, message: '跳过节点失败', data: null });
    }
  }

  // 重置节点
  async resetNode(req: Request, res: Response): Promise<void> {
    try {
      const { nodeId } = req.params;
      const { studentId, batchId, reason } = req.body;
      await processEngineService.updateNodeStatus(Number(studentId), Number(nodeId), NodeStatus.NOT_STARTED, reason);
      res.json({ code: 200, message: '节点已重置', data: null });
    } catch (error) {
      logger.error(`Reset node error: ${error}`);
      res.status(500).json({ code: 500, message: '重置节点失败', data: null });
    }
  }

  // 初始化学生流程（前端 process-engine 用，别名）
  async initStudentProcess(req: Request, res: Response): Promise<void> {
    try {
      const { studentId, batchId, studentType } = req.body;
      const result = await processEngineService.initializeStudentProcess(Number(studentId));
      res.json({ code: 200, message: '流程初始化成功', data: result });
    } catch (error) {
      logger.error(`Init student process error: ${error}`);
      res.status(500).json({ code: 500, message: '初始化失败', data: null });
    }
  }

  // 获取配置状态选项
  getConfigStatusOptions(req: Request, res: Response): void {
    res.json({
      code: 200,
      message: '获取成功',
      data: processConfigService.getConfigStatusOptions()
    });
  }
}

export default new ProcessController();

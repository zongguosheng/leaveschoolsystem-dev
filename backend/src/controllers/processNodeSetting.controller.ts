// backend/src/controllers/processNodeSetting.controller.ts

import { Request, Response } from 'express';
import processNodeSettingService from '../services/processNodeSetting.service';
import logger from '../utils/logger';

export class ProcessNodeSettingController {
  // 获取节点设置列表
  async getSettings(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.query;
      const settings = await processNodeSettingService.getSettings(
        batchId ? Number(batchId) : undefined
      );
      res.json({ code: 200, message: '获取成功', data: settings });
    } catch (error) {
      logger.error(`Get node settings error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  // 创建或更新节点设置
  async upsertSetting(req: Request, res: Response): Promise<void> {
    try {
      const { nodeCode, batchId, handleType, configJson, description } = req.body;

      if (!nodeCode || !handleType) {
        res.status(400).json({ code: 400, message: '节点代码和办理方式为必填项', data: null });
        return;
      }

      const settingId = await processNodeSettingService.upsertSetting({
        nodeCode, batchId, handleType, configJson, description
      });

      res.json({ code: 200, message: '保存成功', data: { id: settingId } });
    } catch (error) {
      logger.error(`Upsert node setting error: ${error}`);
      res.status(500).json({ code: 500, message: '保存失败', data: null });
    }
  }

  // 删除节点设置
  async deleteSetting(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await processNodeSettingService.deleteSetting(Number(id));
      res.json({ code: 200, message: '删除成功', data: null });
    } catch (error) {
      logger.error(`Delete node setting error: ${error}`);
      res.status(500).json({ code: 500, message: '删除失败', data: null });
    }
  }

  // 获取办理方式选项
  getHandleTypeOptions(req: Request, res: Response): void {
    res.json({
      code: 200,
      message: '获取成功',
      data: processNodeSettingService.getHandleTypeOptions()
    });
  }
}

export default new ProcessNodeSettingController();

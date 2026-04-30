// backend/src/controllers/homepage.controller.ts

import { Request, Response } from 'express';
import homepageService from '../services/homepage.service';
import logger from '../utils/logger';

export class HomepageController {
  // 创建首页配置
  async createConfig(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, title, welcome, showBanner, showProgress, showStats, isDefault } = req.body;

      if (!batchId || !title) {
        res.status(400).json({
          code: 400,
          message: '批次ID和标题为必填项',
          data: null
        });
        return;
      }

      const configId = await homepageService.createConfig({
        batchId: Number(batchId),
        title,
        welcome,
        showBanner,
        showProgress,
        showStats,
        isDefault
      });

      res.status(201).json({
        code: 201,
        message: '创建成功',
        data: { id: configId }
      });
    } catch (error) {
      logger.error(`Create homepage config error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '创建失败',
        data: null
      });
    }
  }

  // 获取配置详情
  async getConfigById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const config = await homepageService.getConfigById(Number(id));

      if (!config) {
        res.status(404).json({
          code: 404,
          message: '配置不存在',
          data: null
        });
        return;
      }

      res.json({
        code: 200,
        message: '获取成功',
        data: config
      });
    } catch (error) {
      logger.error(`Get homepage config error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  // 获取批次的首页配置
  async getConfigByBatch(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const config = await homepageService.getConfigByBatchId(Number(batchId));

      if (!config) {
        res.status(404).json({
          code: 404,
          message: '该批次暂无首页配置',
          data: null
        });
        return;
      }

      res.json({
        code: 200,
        message: '获取成功',
        data: config
      });
    } catch (error) {
      logger.error(`Get batch homepage config error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取失败',
        data: null
      });
    }
  }

  // 获取配置列表
  async getConfigList(req: Request, res: Response): Promise<void> {
    try {
      const { page, size, batchId, status } = req.query;

      const result = await homepageService.getConfigList({
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20,
        batchId: batchId ? Number(batchId) : undefined,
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
      logger.error(`Get homepage config list error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取列表失败',
        data: null
      });
    }
  }

  // 更新配置
  async updateConfig(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { title, welcome, showBanner, showProgress, showStats, isDefault, status } = req.body;

      await homepageService.updateConfig(Number(id), {
        title,
        welcome,
        showBanner,
        showProgress,
        showStats,
        isDefault,
        status: status !== undefined ? Number(status) : undefined
      });

      res.json({
        code: 200,
        message: '更新成功',
        data: null
      });
    } catch (error) {
      logger.error(`Update homepage config error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '更新失败',
        data: null
      });
    }
  }

  // 删除配置
  async deleteConfig(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await homepageService.deleteConfig(Number(id));

      res.json({
        code: 200,
        message: '删除成功',
        data: null
      });
    } catch (error) {
      logger.error(`Delete homepage config error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '删除失败',
        data: null
      });
    }
  }

  // 添加服务
  async addService(req: Request, res: Response): Promise<void> {
    try {
      const { configId } = req.params;
      const { name, icon, description, type, link, visible, sortOrder } = req.body;

      if (!name || !type || !link) {
        res.status(400).json({
          code: 400,
          message: '服务名称、类型和链接为必填项',
          data: null
        });
        return;
      }

      const serviceId = await homepageService.addService(Number(configId), {
        name,
        icon,
        description,
        type,
        link,
        visible,
        sortOrder
      });

      res.status(201).json({
        code: 201,
        message: '添加成功',
        data: { id: serviceId }
      });
    } catch (error) {
      logger.error(`Add service error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '添加失败',
        data: null
      });
    }
  }

  // 更新服务
  async updateService(req: Request, res: Response): Promise<void> {
    try {
      const { serviceId } = req.params;
      const { name, icon, description, type, link, visible, sortOrder } = req.body;

      await homepageService.updateService(Number(serviceId), {
        name,
        icon,
        description,
        type,
        link,
        visible,
        sortOrder
      });

      res.json({
        code: 200,
        message: '更新成功',
        data: null
      });
    } catch (error) {
      logger.error(`Update service error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '更新失败',
        data: null
      });
    }
  }

  // 删除服务
  async deleteService(req: Request, res: Response): Promise<void> {
    try {
      const { serviceId } = req.params;
      await homepageService.deleteService(Number(serviceId));

      res.json({
        code: 200,
        message: '删除成功',
        data: null
      });
    } catch (error) {
      logger.error(`Delete service error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '删除失败',
        data: null
      });
    }
  }

  // 添加公告
  async addAnnouncement(req: Request, res: Response): Promise<void> {
    try {
      const { configId } = req.params;
      const { title, content, position, startTime, endTime, isActive, sortOrder } = req.body;

      if (!title) {
        res.status(400).json({
          code: 400,
          message: '公告标题为必填项',
          data: null
        });
        return;
      }

      const announcementId = await homepageService.addAnnouncement(Number(configId), {
        title,
        content,
        position,
        startTime,
        endTime,
        isActive,
        sortOrder
      });

      res.status(201).json({
        code: 201,
        message: '添加成功',
        data: { id: announcementId }
      });
    } catch (error) {
      logger.error(`Add announcement error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '添加失败',
        data: null
      });
    }
  }

  // 更新公告
  async updateAnnouncement(req: Request, res: Response): Promise<void> {
    try {
      const { announcementId } = req.params;
      const { title, content, position, startTime, endTime, isActive, sortOrder } = req.body;

      await homepageService.updateAnnouncement(Number(announcementId), {
        title,
        content,
        position,
        startTime,
        endTime,
        isActive,
        sortOrder
      });

      res.json({
        code: 200,
        message: '更新成功',
        data: null
      });
    } catch (error) {
      logger.error(`Update announcement error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '更新失败',
        data: null
      });
    }
  }

  // 删除公告
  async deleteAnnouncement(req: Request, res: Response): Promise<void> {
    try {
      const { announcementId } = req.params;
      await homepageService.deleteAnnouncement(Number(announcementId));

      res.json({
        code: 200,
        message: '删除成功',
        data: null
      });
    } catch (error) {
      logger.error(`Delete announcement error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '删除失败',
        data: null
      });
    }
  }
}

export default new HomepageController();

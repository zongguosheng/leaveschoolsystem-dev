// backend/src/controllers/overview.controller.ts

import { Request, Response } from 'express';
import overviewService from '../services/overview.service';
import logger from '../utils/logger';

export class OverviewController {
  /**
   * 获取批次整体办理统计
   */
  async getBatchOverview(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;

      const overview = await overviewService.getBatchOverview(Number(batchId));

      if (!overview) {
        res.status(404).json({
          code: 404,
          message: '批次不存在或无数据',
          data: null
        });
        return;
      }

      res.json({
        code: 200,
        message: '获取成功',
        data: overview
      });
    } catch (error) {
      logger.error(`Get batch overview error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取统计失败',
        data: null
      });
    }
  }

  /**
   * 获取各环节办理统计
   */
  async getNodeStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;

      const stats = await overviewService.getNodeStatistics(Number(batchId));

      res.json({
        code: 200,
        message: '获取成功',
        data: stats
      });
    } catch (error) {
      logger.error(`Get node statistics error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取统计失败',
        data: null
      });
    }
  }

  /**
   * 按学院统计办理情况
   */
  async getDepartmentStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;

      const stats = await overviewService.getDepartmentStatistics(Number(batchId));

      res.json({
        code: 200,
        message: '获取成功',
        data: stats
      });
    } catch (error) {
      logger.error(`Get department statistics error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取统计失败',
        data: null
      });
    }
  }

  /**
   * 获取最近办理动态
   */
  async getRecentActivities(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { limit } = req.query;

      const activities = await overviewService.getRecentActivities(
        Number(batchId),
        limit ? Number(limit) : 20
      );

      res.json({
        code: 200,
        message: '获取成功',
        data: activities
      });
    } catch (error) {
      logger.error(`Get recent activities error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取动态失败',
        data: null
      });
    }
  }

  /**
   * 获取办理趋势
   */
  async getDailyTrend(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { days } = req.query;

      const trend = await overviewService.getDailyTrend(
        Number(batchId),
        days ? Number(days) : 30
      );

      res.json({
        code: 200,
        message: '获取成功',
        data: trend
      });
    } catch (error) {
      logger.error(`Get daily trend error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取趋势失败',
        data: null
      });
    }
  }

  /**
   * 获取完整总览数据
   */
  async getFullOverview(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;

      const [overview, nodeStats, departmentStats, recentActivities] = await Promise.all([
        overviewService.getBatchOverview(Number(batchId)),
        overviewService.getNodeStatistics(Number(batchId)),
        overviewService.getDepartmentStatistics(Number(batchId)),
        overviewService.getRecentActivities(Number(batchId), 10)
      ]);

      if (!overview) {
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
        data: {
          overview,
          nodeStats,
          departmentStats,
          recentActivities
        }
      });
    } catch (error) {
      logger.error(`Get full overview error: ${error}`);
      res.status(500).json({
        code: 500,
        message: '获取总览失败',
        data: null
      });
    }
  }
}

export default new OverviewController();

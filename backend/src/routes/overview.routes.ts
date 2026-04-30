// backend/src/routes/overview.routes.ts

import { Router } from 'express';
import overviewController from '../controllers/overview.controller';

const router = Router();

// 总览数据
router.get('/batch/:batchId/full', overviewController.getFullOverview);
router.get('/batch/:batchId/overview', overviewController.getBatchOverview);
router.get('/batch/:batchId/nodes', overviewController.getNodeStatistics);
router.get('/batch/:batchId/departments', overviewController.getDepartmentStatistics);
router.get('/batch/:batchId/activities', overviewController.getRecentActivities);
router.get('/batch/:batchId/trend', overviewController.getDailyTrend);

export default router;

// backend/src/routes/finance.routes.ts

import { Router } from 'express';
import financeController from '../controllers/finance.controller';

const router = Router();

// 缴费项目管理
router.post('/items', financeController.createFinanceItem);
router.get('/items/batch/:batchId', financeController.getFinanceItems);
router.put('/items/:itemId', financeController.updateFinanceItem);
router.delete('/items/:itemId', financeController.deleteFinanceItem);

// 学生财务记录
router.get('/batch/:batchId/student/:studentId', financeController.getStudentFinances);
router.get('/batch/:batchId/student/:studentId/summary', financeController.getStudentFinanceSummary);
router.post('/init', financeController.initStudentFinances);
router.post('/batch/:batchId/student/:studentId/item/:itemId/pay', financeController.payStudentFinance);
router.post('/batch/:batchId/student/:studentId/item/:itemId/waive', financeController.waiveStudentFinance);

// 统计查询
router.get('/batch/:batchId/statistics', financeController.getBatchFinanceStatistics);
router.get('/batch/:batchId/logs', financeController.getPaymentLogs);
router.get('/status-options', financeController.getFinanceStatusOptions);

export default router;

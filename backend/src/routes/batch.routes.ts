// backend/src/routes/batch.routes.ts

import { Router } from 'express';
import batchController from '../controllers/batch.controller';

const router = Router();

// 批次 CRUD
router.post('/', batchController.createBatch);
router.get('/list', batchController.getBatchList);
router.get('/status-options', batchController.getBatchStatusOptions);
router.get('/student-type-options', batchController.getStudentTypeOptions);
router.get('/:id', batchController.getBatchById);
router.put('/:id', batchController.updateBatch);
router.delete('/:id', batchController.deleteBatch);

// 批次学生管理
router.get('/:id/students', batchController.getBatchStudents);
router.post('/:id/students', batchController.importStudents);
router.put('/:id/students/:studentId', batchController.updateBatchStudent);
router.delete('/:id/students/:studentId', batchController.removeBatchStudent);
router.get('/:id/statistics', batchController.getBatchStatistics);

// 归档数据查询
router.get('/archived/list', batchController.getArchivedBatchList);
router.get('/archived/:id/students', batchController.getArchivedBatchStudents);
router.get('/archived/:id/detail', batchController.getArchivedBatchDetail);
router.get('/archived/:batchId/export', batchController.exportArchivedBatchStudents);

export default router;

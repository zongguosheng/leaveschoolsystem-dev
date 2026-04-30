// backend/src/routes/completion.routes.ts

import { Router } from 'express';
import completionController from '../controllers/completion.controller';

const router = Router();

// 模板管理
router.post('/templates', completionController.createTemplate);
router.get('/templates/batch/:batchId', completionController.getTemplates);
router.put('/templates/:templateId', completionController.updateTemplate);
router.delete('/templates/:templateId', completionController.deleteTemplate);

// 办结单管理
router.post('/', completionController.generateCompletion);
router.get('/batch/:batchId/student/:studentId', completionController.getStudentCompletion);
router.post('/:completionId/confirm', completionController.confirmCompletion);
router.post('/:completionId/print', completionController.recordPrint);
router.get('/:completionId/content', completionController.getCompletionContent);

// 统计查询
router.get('/batch/:batchId/statistics', completionController.getBatchCompletionStatistics);
router.get('/batch/:batchId/list', completionController.getCompletionList);
router.get('/status-options', completionController.getCompletionStatusOptions);

export default router;

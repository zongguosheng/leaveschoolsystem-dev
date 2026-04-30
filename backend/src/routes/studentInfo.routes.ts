// backend/src/routes/studentInfo.routes.ts

import { Router } from 'express';
import studentInfoController from '../controllers/studentInfo.controller';

const router = Router();

// 学生信息查询
router.get('/batch/:batchId/student/:studentId', studentInfoController.getStudentInfo);

// 学生确认信息
router.post('/batch/:batchId/student/:studentId/confirm', studentInfoController.confirmStudentInfo);

// 学生提交反馈
router.post('/batch/:batchId/student/:studentId/feedback', studentInfoController.submitFeedback);

// 管理员更新学生信息
router.put('/batch/:batchId/student/:studentId', studentInfoController.updateStudentInfo);

// 确认记录查询
router.get('/batch/:batchId/logs', studentInfoController.getConfirmLogs);

// 批次确认统计
router.get('/batch/:batchId/stats', studentInfoController.getBatchConfirmStats);

// 确认状态选项
router.get('/status-options', studentInfoController.getConfirmStatusOptions);

export default router;

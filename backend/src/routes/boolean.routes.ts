// backend/src/routes/boolean.routes.ts

import { Router } from 'express';
import booleanController from '../controllers/boolean.controller';

const router = Router();

// ========== 环节配置管理 ==========

// 创建环节配置
router.post('/configs', booleanController.createLinkConfig);

// 获取环节配置列表
router.get('/configs/batch/:batchId', booleanController.getLinkConfigs);

// 更新环节配置
router.put('/configs/:linkId', booleanController.updateLinkConfig);

// 删除环节配置
router.delete('/configs/:linkId', booleanController.deleteLinkConfig);

// ========== 学生环节状态管理 ==========

// 初始化学生环节状态
router.post('/batch/:batchId/init', booleanController.initStudentStatuses);

// 获取学生环节状态
router.get('/batch/:batchId/student/:studentId', booleanController.getStudentStatuses);

// 更新系统判断结果
router.put('/batch/:batchId/student/:studentId/link/:linkId/auto', booleanController.updateAutoResult);

// 人工审核
router.post('/batch/:batchId/student/:studentId/link/:linkId/audit', booleanController.auditStatus);

// 批量审核
router.post('/batch/:batchId/batch-audit', booleanController.batchAudit);

// ========== 统计查询 ==========

// 获取学生环节汇总
router.get('/batch/:batchId/student/:studentId/summary', booleanController.getStudentSummary);

// 获取批次统计
router.get('/batch/:batchId/statistics', booleanController.getBatchStatistics);

// 获取学生列表
router.get('/batch/:batchId/students', booleanController.getStudentList);

// 获取审核日志
router.get('/batch/:batchId/logs', booleanController.getAuditLogs);

// 获取状态选项
router.get('/status-options', booleanController.getStatusOptions);

// 获取环节类型选项
router.get('/link-type-options', booleanController.getLinkTypeOptions);

export default router;

import { Router } from 'express';
import { processEngineController } from '../controllers/process-engine.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// 流程配置管理
router.get('/configs', authenticate, processEngineController.getConfigList);
router.get('/configs/:id', authenticate, processEngineController.getConfigById);
router.post('/configs', authenticate, processEngineController.createConfig);
router.put('/configs/:id', authenticate, processEngineController.updateConfig);
router.delete('/configs/:id', authenticate, processEngineController.deleteConfig);

// 学生流程办理
router.get('/student/:studentId/status', authenticate, processEngineController.getStudentProcessStatus);
router.post('/nodes/:nodeId/start', authenticate, processEngineController.startNode);
router.post('/nodes/:nodeId/complete', authenticate, processEngineController.completeNode);
router.post('/nodes/:nodeId/skip', authenticate, processEngineController.skipNode);
router.post('/nodes/:nodeId/reset', authenticate, processEngineController.resetNode);

// 初始化学生流程
router.post('/init', authenticate, processEngineController.initStudentProcess);

export default router;

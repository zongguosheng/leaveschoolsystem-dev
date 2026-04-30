// backend/src/routes/process.routes.ts

import { Router } from 'express';
import processController from '../controllers/process.controller';
import processNodeSettingController from '../controllers/processNodeSetting.controller';

const router = Router();

// Process config management (admin only)
router.post('/configs', processController.createConfig);
router.get('/configs/list', processController.getConfigList);
router.get('/configs/status-options', processController.getConfigStatusOptions);
router.get('/configs/:batchId/:studentType', processController.getConfig);
router.get('/configs/:id', processController.getConfigById);
router.put('/configs/:id', processController.updateConfig);
router.delete('/configs/:id', processController.deleteConfig);

// 发布/归档
router.post('/configs/:id/publish', processController.publishConfig);
router.post('/configs/:id/archive', processController.archiveConfig);

// Node code options
router.get('/node-code-options', processController.getNodeCodeOptions);

// Node setting management
router.get('/node-settings', processNodeSettingController.getSettings);
router.post('/node-settings', processNodeSettingController.upsertSetting);
router.delete('/node-settings/:id', processNodeSettingController.deleteSetting);
router.get('/handle-type-options', processNodeSettingController.getHandleTypeOptions);

// Static page generation
router.post('/configs/:id/generate-page', processController.generateProcessPage);
router.post('/configs/:id/preview', processController.generatePreviewPage);

// Student process progress
router.get('/progress/:studentId', processController.getStudentProgress);
router.get('/student/:studentId/status', processController.getStudentProcessStatus);

// Node processing
router.get('/can-process/:studentId/:nodeId', processController.canProcessNode);
router.post('/status/:studentId/:nodeId', processController.updateNodeStatus);
router.post('/nodes/:nodeId/start', processController.startNode);
router.post('/nodes/:nodeId/complete', processController.completeNode);
router.post('/nodes/:nodeId/skip', processController.skipNodeByNodeId);
router.post('/nodes/:nodeId/reset', processController.resetNode);
router.post('/skip/:studentId/:nodeId', processController.skipNode);

// Initialize process (admin/teacher)
router.post('/initialize', processController.initializeStudentProcess);
router.post('/init', processController.initStudentProcess);

export default router;

// backend/src/routes/homepage.routes.ts

import { Router } from 'express';
import homepageController from '../controllers/homepage.controller';

const router = Router();

// 首页配置管理
router.post('/', homepageController.createConfig);
router.get('/list', homepageController.getConfigList);
router.get('/batch/:batchId', homepageController.getConfigByBatch);
router.get('/:id', homepageController.getConfigById);
router.put('/:id', homepageController.updateConfig);
router.delete('/:id', homepageController.deleteConfig);

// 服务管理
router.post('/:configId/services', homepageController.addService);
router.put('/services/:serviceId', homepageController.updateService);
router.delete('/services/:serviceId', homepageController.deleteService);

// 公告管理
router.post('/:configId/announcements', homepageController.addAnnouncement);
router.put('/announcements/:announcementId', homepageController.updateAnnouncement);
router.delete('/announcements/:announcementId', homepageController.deleteAnnouncement);

export default router;

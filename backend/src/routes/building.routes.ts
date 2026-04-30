// backend/src/routes/building.routes.ts

import { Router } from 'express';
import buildingController from '../controllers/building.controller';

const router = Router();

// 楼栋管理
router.post('/', buildingController.createBuilding);
router.get('/list', buildingController.getBuildingList);
router.get('/type-options', buildingController.getBuildingTypeOptions);
router.get('/:id', buildingController.getBuildingById);
router.put('/:id', buildingController.updateBuilding);
router.delete('/:id', buildingController.deleteBuilding);

// 寝室管理
router.post('/dormitories', buildingController.createDormitory);
router.get('/dormitories/list', buildingController.getDormitoryList);
router.get('/dormitories/status-options', buildingController.getDormitoryStatusOptions);
router.delete('/dormitories/:id', buildingController.deleteDormitory);

// 学生住宿管理
router.post('/student-dorm/assign', buildingController.assignStudent);
router.post('/student-dorm/:id/checkout', buildingController.checkoutStudent);
router.get('/student-dorm/list', buildingController.getStudentDormList);

export default router;

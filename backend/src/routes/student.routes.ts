// backend/src/routes/student.routes.ts

import { Router } from 'express';
import studentController from '../controllers/student.controller';

const router = Router();

// 学生 CRUD
router.get('/', studentController.getStudentList);
router.get('/departments', studentController.getDepartmentList);
router.get('/:id', studentController.getStudentById);
router.post('/', studentController.createStudent);
router.put('/:id', studentController.updateStudent);
router.delete('/:id', studentController.deleteStudent);

// 批量导入
router.post('/import', studentController.importStudents);

// 设置角色
router.post('/:id/role', studentController.setStudentRole);

export default router;

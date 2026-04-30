import { Router } from 'express';
import checkoutRoutes from './checkout';
import processRoutes from './process.routes';
import batchRoutes from './batch.routes';
import buildingRoutes from './building.routes';
import homepageRoutes from './homepage.routes';
import overviewRoutes from './overview.routes';
import studentInfoRoutes from './studentInfo.routes';
import financeRoutes from './finance.routes';
import completionRoutes from './completion.routes';
import booleanRoutes from './boolean.routes';
import chatbotRoutes from './chatbot.routes';
import roleMenuRoutes from './roleMenu.routes';
import authRoutes from './auth.routes';
import studentRoutes from './student.routes';

const router = Router();

// 健康检查
router.get('/health', (req, res) => {
  res.json({ code: 200, message: 'OK', data: null });
});

// 认证模块
router.use('/auth', authRoutes);

// 批次管理
router.use('/batches', batchRoutes);

// 楼栋宿管管理
router.use('/buildings', buildingRoutes);

// 流程引擎
router.use('/process', processRoutes);

// 退寝管理
router.use('/checkout', checkoutRoutes);

// 首页配置
router.use('/homepage', homepageRoutes);

// 数据总览
router.use('/overview', overviewRoutes);

// 学生信息确认
router.use('/student-info', studentInfoRoutes);

// 财务模块
router.use('/finance', financeRoutes);

// 办结单模块
router.use('/completion', completionRoutes);

// 是否环节模块
router.use('/boolean', booleanRoutes);

// 小助手配置模块
router.use('/chatbot', chatbotRoutes);

// 角色菜单权限模块
router.use('/role-menu', roleMenuRoutes);

// 学生管理
router.use('/students', studentRoutes);

export default router;

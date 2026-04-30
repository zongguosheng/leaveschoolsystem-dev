// backend/src/routes/chatbot.routes.ts

import { Router } from 'express';
import chatbotController from '../controllers/chatbot.controller';

const router = Router();

// ========== 配置管理 ==========

// 保存配置
router.post('/config', chatbotController.saveConfig);

// 获取配置
router.get('/config/batch/:batchId', chatbotController.getConfig);

// 获取完整配置（学生端）
router.get('/config/batch/:batchId/full', chatbotController.getFullConfig);

// ========== 分类管理 ==========

// 创建分类
router.post('/categories', chatbotController.createCategory);

// 获取分类列表
router.get('/categories/batch/:batchId', chatbotController.getCategories);

// 更新分类
router.put('/categories/:categoryId', chatbotController.updateCategory);

// 删除分类
router.delete('/categories/:categoryId', chatbotController.deleteCategory);

// ========== 知识库管理 ==========

// 创建知识条目
router.post('/knowledge', chatbotController.createKnowledge);

// 获取知识列表
router.get('/knowledge/batch/:batchId', chatbotController.getKnowledges);

// 获取知识详情
router.get('/knowledge/:knowledgeId', chatbotController.getKnowledgeById);

// 更新知识
router.put('/knowledge/:knowledgeId', chatbotController.updateKnowledge);

// 删除知识
router.delete('/knowledge/:knowledgeId', chatbotController.deleteKnowledge);

// ========== FAQ管理 ==========

// 创建FAQ
router.post('/faq', chatbotController.createFaq);

// 获取FAQ列表
router.get('/faq/batch/:batchId', chatbotController.getFaqs);

// 更新FAQ
router.put('/faq/:faqId', chatbotController.updateFaq);

// 删除FAQ
router.delete('/faq/:faqId', chatbotController.deleteFaq);

// ========== 快捷问题管理 ==========

// 创建快捷问题
router.post('/quick-questions', chatbotController.createQuickQuestion);

// 获取快捷问题列表
router.get('/quick-questions/batch/:batchId', chatbotController.getQuickQuestions);

// 更新快捷问题
router.put('/quick-questions/:questionId', chatbotController.updateQuickQuestion);

// 删除快捷问题
router.delete('/quick-questions/:questionId', chatbotController.deleteQuickQuestion);

// ========== 智能搜索 ==========

// 搜索
router.get('/search/batch/:batchId', chatbotController.search);

export default router;

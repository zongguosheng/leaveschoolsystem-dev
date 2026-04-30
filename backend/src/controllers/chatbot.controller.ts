// backend/src/controllers/chatbot.controller.ts

import { Request, Response } from 'express';
import chatbotService from '../services/chatbot.service';
import logger from '../utils/logger';

export class ChatbotController {
  // ========== 配置管理 ==========

  // 保存配置
  async saveConfig(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, name, welcomeMessage, avatar, position, autoOpen, showHistory, status } = req.body;

      if (!batchId) {
        res.status(400).json({ code: 400, message: '批次ID为必填项', data: null });
        return;
      }

      const configId = await chatbotService.saveConfig({
        batchId: Number(batchId),
        name,
        welcomeMessage,
        avatar,
        position,
        autoOpen,
        showHistory,
        status
      });

      res.json({ code: 200, message: '保存成功', data: { id: configId } });
    } catch (error) {
      logger.error(`Save chatbot config error: ${error}`);
      res.status(500).json({ code: 500, message: '保存失败', data: null });
    }
  }

  // 获取配置
  async getConfig(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const config = await chatbotService.getConfig(Number(batchId));

      if (!config) {
        res.status(404).json({ code: 404, message: '配置不存在', data: null });
        return;
      }

      res.json({ code: 200, message: '获取成功', data: config });
    } catch (error) {
      logger.error(`Get chatbot config error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  // 获取完整配置（学生端用）
  async getFullConfig(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const fullConfig = await chatbotService.getFullConfig(Number(batchId));

      if (!fullConfig) {
        res.status(404).json({ code: 404, message: '配置不存在', data: null });
        return;
      }

      res.json({ code: 200, message: '获取成功', data: fullConfig });
    } catch (error) {
      logger.error(`Get chatbot full config error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  // ========== 分类管理 ==========

  async createCategory(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, name, description, icon, sortOrder } = req.body;

      if (!batchId || !name) {
        res.status(400).json({ code: 400, message: '批次ID和分类名称为必填项', data: null });
        return;
      }

      const categoryId = await chatbotService.createCategory({
        batchId: Number(batchId),
        name,
        description,
        icon,
        sortOrder
      });

      res.status(201).json({ code: 201, message: '创建成功', data: { id: categoryId } });
    } catch (error) {
      logger.error(`Create category error: ${error}`);
      res.status(500).json({ code: 500, message: '创建失败', data: null });
    }
  }

  async getCategories(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const categories = await chatbotService.getCategories(Number(batchId));
      res.json({ code: 200, message: '获取成功', data: categories });
    } catch (error) {
      logger.error(`Get categories error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  async updateCategory(req: Request, res: Response): Promise<void> {
    try {
      const { categoryId } = req.params;
      const { name, description, icon, sortOrder, status } = req.body;

      await chatbotService.updateCategory(Number(categoryId), {
        name, description, icon, sortOrder, status
      });

      res.json({ code: 200, message: '更新成功', data: null });
    } catch (error) {
      logger.error(`Update category error: ${error}`);
      res.status(500).json({ code: 500, message: '更新失败', data: null });
    }
  }

  async deleteCategory(req: Request, res: Response): Promise<void> {
    try {
      const { categoryId } = req.params;
      await chatbotService.deleteCategory(Number(categoryId));
      res.json({ code: 200, message: '删除成功', data: null });
    } catch (error) {
      logger.error(`Delete category error: ${error}`);
      res.status(500).json({ code: 500, message: '删除失败', data: null });
    }
  }

  // ========== 知识库管理 ==========

  async createKnowledge(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, categoryId, title, content, keywords, sortOrder } = req.body;

      if (!batchId || !title || !content) {
        res.status(400).json({ code: 400, message: '批次ID、标题和内容为必填项', data: null });
        return;
      }

      const knowledgeId = await chatbotService.createKnowledge({
        batchId: Number(batchId),
        categoryId: categoryId ? Number(categoryId) : undefined,
        title,
        content,
        keywords,
        sortOrder
      });

      res.status(201).json({ code: 201, message: '创建成功', data: { id: knowledgeId } });
    } catch (error) {
      logger.error(`Create knowledge error: ${error}`);
      res.status(500).json({ code: 500, message: '创建失败', data: null });
    }
  }

  async getKnowledges(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { categoryId, keyword, page, size } = req.query;

      const result = await chatbotService.getKnowledges(Number(batchId), {
        categoryId: categoryId !== undefined ? Number(categoryId) : undefined,
        keyword: keyword as string,
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          list: result.list,
          pagination: {
            page: Number(page) || 1,
            size: Number(size) || 20,
            total: result.total,
            pages: Math.ceil(result.total / (Number(size) || 20))
          }
        }
      });
    } catch (error) {
      logger.error(`Get knowledges error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  async getKnowledgeById(req: Request, res: Response): Promise<void> {
    try {
      const { knowledgeId } = req.params;
      const knowledge = await chatbotService.getKnowledgeById(Number(knowledgeId));

      if (!knowledge) {
        res.status(404).json({ code: 404, message: '知识条目不存在', data: null });
        return;
      }

      // 增加浏览次数
      await chatbotService.incrementViewCount(Number(knowledgeId));

      res.json({ code: 200, message: '获取成功', data: knowledge });
    } catch (error) {
      logger.error(`Get knowledge error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  async updateKnowledge(req: Request, res: Response): Promise<void> {
    try {
      const { knowledgeId } = req.params;
      const { categoryId, title, content, keywords, sortOrder, status } = req.body;

      await chatbotService.updateKnowledge(Number(knowledgeId), {
        categoryId, title, content, keywords, sortOrder, status
      });

      res.json({ code: 200, message: '更新成功', data: null });
    } catch (error) {
      logger.error(`Update knowledge error: ${error}`);
      res.status(500).json({ code: 500, message: '更新失败', data: null });
    }
  }

  async deleteKnowledge(req: Request, res: Response): Promise<void> {
    try {
      const { knowledgeId } = req.params;
      await chatbotService.deleteKnowledge(Number(knowledgeId));
      res.json({ code: 200, message: '删除成功', data: null });
    } catch (error) {
      logger.error(`Delete knowledge error: ${error}`);
      res.status(500).json({ code: 500, message: '删除失败', data: null });
    }
  }

  // ========== FAQ管理 ==========

  async createFaq(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, question, answer, category, hot, sortOrder } = req.body;

      if (!batchId || !question || !answer) {
        res.status(400).json({ code: 400, message: '批次ID、问题和答案为必填项', data: null });
        return;
      }

      const faqId = await chatbotService.createFaq({
        batchId: Number(batchId),
        question,
        answer,
        category,
        hot,
        sortOrder
      });

      res.status(201).json({ code: 201, message: '创建成功', data: { id: faqId } });
    } catch (error) {
      logger.error(`Create FAQ error: ${error}`);
      res.status(500).json({ code: 500, message: '创建失败', data: null });
    }
  }

  async getFaqs(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { category, hot, keyword, page, size } = req.query;

      const result = await chatbotService.getFaqs(Number(batchId), {
        category: category as string,
        hot: hot !== undefined ? hot === 'true' : undefined,
        keyword: keyword as string,
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          list: result.list,
          pagination: {
            page: Number(page) || 1,
            size: Number(size) || 20,
            total: result.total,
            pages: Math.ceil(result.total / (Number(size) || 20))
          }
        }
      });
    } catch (error) {
      logger.error(`Get FAQs error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  async updateFaq(req: Request, res: Response): Promise<void> {
    try {
      const { faqId } = req.params;
      const { question, answer, category, hot, sortOrder, status } = req.body;

      await chatbotService.updateFaq(Number(faqId), {
        question, answer, category, hot, sortOrder, status
      });

      res.json({ code: 200, message: '更新成功', data: null });
    } catch (error) {
      logger.error(`Update FAQ error: ${error}`);
      res.status(500).json({ code: 500, message: '更新失败', data: null });
    }
  }

  async deleteFaq(req: Request, res: Response): Promise<void> {
    try {
      const { faqId } = req.params;
      await chatbotService.deleteFaq(Number(faqId));
      res.json({ code: 200, message: '删除成功', data: null });
    } catch (error) {
      logger.error(`Delete FAQ error: ${error}`);
      res.status(500).json({ code: 500, message: '删除失败', data: null });
    }
  }

  // ========== 快捷问题管理 ==========

  async createQuickQuestion(req: Request, res: Response): Promise<void> {
    try {
      const { batchId, question, sortOrder } = req.body;

      if (!batchId || !question) {
        res.status(400).json({ code: 400, message: '批次ID和问题为必填项', data: null });
        return;
      }

      const questionId = await chatbotService.createQuickQuestion({
        batchId: Number(batchId),
        question,
        sortOrder
      });

      res.status(201).json({ code: 201, message: '创建成功', data: { id: questionId } });
    } catch (error) {
      logger.error(`Create quick question error: ${error}`);
      res.status(500).json({ code: 500, message: '创建失败', data: null });
    }
  }

  async getQuickQuestions(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const questions = await chatbotService.getQuickQuestions(Number(batchId));
      res.json({ code: 200, message: '获取成功', data: questions });
    } catch (error) {
      logger.error(`Get quick questions error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  async updateQuickQuestion(req: Request, res: Response): Promise<void> {
    try {
      const { questionId } = req.params;
      const { question, sortOrder, status } = req.body;

      await chatbotService.updateQuickQuestion(Number(questionId), {
        question, sortOrder, status
      });

      res.json({ code: 200, message: '更新成功', data: null });
    } catch (error) {
      logger.error(`Update quick question error: ${error}`);
      res.status(500).json({ code: 500, message: '更新失败', data: null });
    }
  }

  async deleteQuickQuestion(req: Request, res: Response): Promise<void> {
    try {
      const { questionId } = req.params;
      await chatbotService.deleteQuickQuestion(Number(questionId));
      res.json({ code: 200, message: '删除成功', data: null });
    } catch (error) {
      logger.error(`Delete quick question error: ${error}`);
      res.status(500).json({ code: 500, message: '删除失败', data: null });
    }
  }

  // ========== 智能搜索 ==========

  async search(req: Request, res: Response): Promise<void> {
    try {
      const { batchId } = req.params;
      const { keyword, limit } = req.query;

      if (!keyword) {
        res.status(400).json({ code: 400, message: '搜索关键词为必填项', data: null });
        return;
      }

      const results = await chatbotService.search(
        Number(batchId),
        keyword as string,
        limit ? Number(limit) : 5
      );

      res.json({ code: 200, message: '搜索成功', data: results });
    } catch (error) {
      logger.error(`Search error: ${error}`);
      res.status(500).json({ code: 500, message: '搜索失败', data: null });
    }
  }
}

export default new ChatbotController();

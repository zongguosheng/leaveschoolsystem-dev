// backend/src/services/chatbot.service.ts

import pool from '../config/database';
import {
  ChatbotConfig,
  ChatbotCategory,
  ChatbotKnowledge,
  ChatbotFaq,
  ChatbotQuickQuestion,
  ChatbotFullConfig,
  ChatbotSearchResult
} from '../models/chatbot.model';
import logger from '../utils/logger';
import { formatDateTime } from '../utils/format';

export class ChatbotService {
  // ========== 配置管理 ==========

  private mapConfigRow(row: any): ChatbotConfig {
    return {
      id: row.id,
      batchId: row.batch_id,
      name: row.name,
      welcomeMessage: row.welcome_message,
      avatar: row.avatar,
      position: row.position,
      autoOpen: row.auto_open === 1,
      showHistory: row.show_history === 1,
      isDefault: row.is_default === 1,
      status: row.status,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  // 创建/更新配置
  async saveConfig(data: Partial<ChatbotConfig>): Promise<number> {
    if (!data.batchId) {
      throw new Error('批次ID为必填项');
    }

    const [existing]: any = await pool.execute(
      `SELECT id FROM chatbot_config WHERE batch_id = ? AND is_default = 1 AND deleted = 0`,
      [data.batchId]
    );

    if (existing.length > 0) {
      // 更新
      const configId = existing[0].id;
      const fields: string[] = [];
      const values: any[] = [];

      if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name); }
      if (data.welcomeMessage !== undefined) { fields.push('welcome_message = ?'); values.push(data.welcomeMessage); }
      if (data.avatar !== undefined) { fields.push('avatar = ?'); values.push(data.avatar); }
      if (data.position !== undefined) { fields.push('position = ?'); values.push(data.position); }
      if (data.autoOpen !== undefined) { fields.push('auto_open = ?'); values.push(data.autoOpen ? 1 : 0); }
      if (data.showHistory !== undefined) { fields.push('show_history = ?'); values.push(data.showHistory ? 1 : 0); }
      if (data.status !== undefined) { fields.push('status = ?'); values.push(data.status); }

      if (fields.length > 0) {
        values.push(configId);
        await pool.execute(
          `UPDATE chatbot_config SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
          values
        );
      }
      return configId;
    } else {
      // 创建
      const [result]: any = await pool.execute(
        `INSERT INTO chatbot_config
          (batch_id, name, welcome_message, avatar, position, auto_open, show_history, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.batchId,
          data.name || '离校小助手',
          data.welcomeMessage || '你好！我是离校小助手，有什么可以帮你的吗？',
          data.avatar || null,
          data.position || 'right',
          data.autoOpen !== false ? 1 : 0,
          data.showHistory !== false ? 1 : 0,
          1
        ]
      );
      return result.insertId;
    }
  }

  // 获取配置
  async getConfig(batchId: number): Promise<ChatbotConfig | null> {
    const [rows]: any = await pool.execute(
      `SELECT * FROM chatbot_config WHERE batch_id = ? AND is_default = 1 AND deleted = 0 LIMIT 1`,
      [batchId]
    );
    if (rows.length === 0) return null;
    return this.mapConfigRow(rows[0]);
  }

  // 获取完整配置（包含分类、热门FAQ、快捷问题）
  async getFullConfig(batchId: number): Promise<ChatbotFullConfig | null> {
    const config = await this.getConfig(batchId);
    if (!config) return null;

    const [categories, hotFaqs, quickQuestions] = await Promise.all([
      this.getCategories(batchId),
      this.getHotFaqs(batchId),
      this.getQuickQuestions(batchId)
    ]);

    return { config, categories, hotFaqs, quickQuestions };
  }

  // ========== 分类管理 ==========

  private mapCategoryRow(row: any): ChatbotCategory {
    return {
      id: row.id,
      batchId: row.batch_id,
      name: row.name,
      description: row.description,
      icon: row.icon,
      sortOrder: row.sort_order,
      status: row.status,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  async createCategory(data: {
    batchId: number;
    name: string;
    description?: string;
    icon?: string;
    sortOrder?: number;
  }): Promise<number> {
    const [result]: any = await pool.execute(
      `INSERT INTO chatbot_category (batch_id, name, description, icon, sort_order)
       VALUES (?, ?, ?, ?, ?)`,
      [data.batchId, data.name, data.description || null, data.icon || null, data.sortOrder || 0]
    );
    return result.insertId;
  }

  async getCategories(batchId: number): Promise<ChatbotCategory[]> {
    const [rows]: any = await pool.execute(
      `SELECT * FROM chatbot_category
       WHERE batch_id = ? AND status = 1 AND deleted = 0
       ORDER BY sort_order ASC, id ASC`,
      [batchId]
    );
    return rows.map(this.mapCategoryRow);
  }

  async updateCategory(categoryId: number, data: Partial<ChatbotCategory>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name); }
    if (data.description !== undefined) { fields.push('description = ?'); values.push(data.description); }
    if (data.icon !== undefined) { fields.push('icon = ?'); values.push(data.icon); }
    if (data.sortOrder !== undefined) { fields.push('sort_order = ?'); values.push(data.sortOrder); }
    if (data.status !== undefined) { fields.push('status = ?'); values.push(data.status); }

    if (fields.length === 0) return;

    values.push(categoryId);
    await pool.execute(
      `UPDATE chatbot_category SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
      values
    );
  }

  async deleteCategory(categoryId: number): Promise<void> {
    await pool.execute(
      `UPDATE chatbot_category SET deleted = 1, update_time = NOW() WHERE id = ?`,
      [categoryId]
    );
  }

  // ========== 知识库管理 ==========

  private mapKnowledgeRow(row: any): ChatbotKnowledge {
    return {
      id: row.id,
      batchId: row.batch_id,
      categoryId: row.category_id,
      categoryName: row.category_name,
      title: row.title,
      content: row.content,
      keywords: row.keywords,
      sortOrder: row.sort_order,
      viewCount: row.view_count,
      status: row.status,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  async createKnowledge(data: {
    batchId: number;
    categoryId?: number;
    title: string;
    content: string;
    keywords?: string;
    sortOrder?: number;
  }): Promise<number> {
    const [result]: any = await pool.execute(
      `INSERT INTO chatbot_knowledge
        (batch_id, category_id, title, content, keywords, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [data.batchId, data.categoryId || null, data.title, data.content, data.keywords || null, data.sortOrder || 0]
    );
    return result.insertId;
  }

  async getKnowledges(
    batchId: number,
    params: {
      categoryId?: number;
      keyword?: string;
      page?: number;
      size?: number;
    } = {}
  ): Promise<{ list: ChatbotKnowledge[]; total: number }> {
    const { categoryId, keyword, page = 1, size = 20 } = params;

    let whereClause = 'WHERE k.batch_id = ? AND k.deleted = 0';
    const queryParams: any[] = [batchId];

    if (categoryId !== undefined) {
      whereClause += ' AND k.category_id = ?';
      queryParams.push(categoryId);
    }
    if (keyword) {
      whereClause += ' AND (k.title LIKE ? OR k.content LIKE ? OR k.keywords LIKE ?)';
      queryParams.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
    }

    const [countRows]: any = await pool.execute(
      `SELECT COUNT(*) as total FROM chatbot_knowledge k ${whereClause}`,
      queryParams
    );
    const total = countRows[0].total;

    const [rows]: any = await pool.execute(
      `SELECT k.*, c.name as category_name
       FROM chatbot_knowledge k
       LEFT JOIN chatbot_category c ON k.category_id = c.id
       ${whereClause}
       ORDER BY k.sort_order ASC, k.id DESC
       LIMIT ? OFFSET ?`,
      [...queryParams, size, (page - 1) * size]
    );

    return { list: rows.map(this.mapKnowledgeRow), total };
  }

  async getKnowledgeById(knowledgeId: number): Promise<ChatbotKnowledge | null> {
    const [rows]: any = await pool.execute(
      `SELECT k.*, c.name as category_name
       FROM chatbot_knowledge k
       LEFT JOIN chatbot_category c ON k.category_id = c.id
       WHERE k.id = ?`,
      [knowledgeId]
    );
    if (rows.length === 0) return null;
    return this.mapKnowledgeRow(rows[0]);
  }

  async updateKnowledge(knowledgeId: number, data: Partial<ChatbotKnowledge>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.categoryId !== undefined) { fields.push('category_id = ?'); values.push(data.categoryId); }
    if (data.title !== undefined) { fields.push('title = ?'); values.push(data.title); }
    if (data.content !== undefined) { fields.push('content = ?'); values.push(data.content); }
    if (data.keywords !== undefined) { fields.push('keywords = ?'); values.push(data.keywords); }
    if (data.sortOrder !== undefined) { fields.push('sort_order = ?'); values.push(data.sortOrder); }
    if (data.status !== undefined) { fields.push('status = ?'); values.push(data.status); }

    if (fields.length === 0) return;

    values.push(knowledgeId);
    await pool.execute(
      `UPDATE chatbot_knowledge SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
      values
    );
  }

  async deleteKnowledge(knowledgeId: number): Promise<void> {
    await pool.execute(
      `UPDATE chatbot_knowledge SET deleted = 1, update_time = NOW() WHERE id = ?`,
      [knowledgeId]
    );
  }

  async incrementViewCount(knowledgeId: number): Promise<void> {
    await pool.execute(
      `UPDATE chatbot_knowledge SET view_count = view_count + 1 WHERE id = ?`,
      [knowledgeId]
    );
  }

  // ========== FAQ管理 ==========

  private mapFaqRow(row: any): ChatbotFaq {
    return {
      id: row.id,
      batchId: row.batch_id,
      question: row.question,
      answer: row.answer,
      category: row.category,
      hot: row.hot === 1,
      sortOrder: row.sort_order,
      status: row.status,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  async createFaq(data: {
    batchId: number;
    question: string;
    answer: string;
    category?: string;
    hot?: boolean;
    sortOrder?: number;
  }): Promise<number> {
    const [result]: any = await pool.execute(
      `INSERT INTO chatbot_faq
        (batch_id, question, answer, category, hot, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [data.batchId, data.question, data.answer, data.category || null, data.hot ? 1 : 0, data.sortOrder || 0]
    );
    return result.insertId;
  }

  async getFaqs(
    batchId: number,
    params: {
      category?: string;
      hot?: boolean;
      keyword?: string;
      page?: number;
      size?: number;
    } = {}
  ): Promise<{ list: ChatbotFaq[]; total: number }> {
    const { category, hot, keyword, page = 1, size = 20 } = params;

    let whereClause = 'WHERE batch_id = ? AND deleted = 0';
    const queryParams: any[] = [batchId];

    if (category) {
      whereClause += ' AND category = ?';
      queryParams.push(category);
    }
    if (hot !== undefined) {
      whereClause += ' AND hot = ?';
      queryParams.push(hot ? 1 : 0);
    }
    if (keyword) {
      whereClause += ' AND (question LIKE ? OR answer LIKE ?)';
      queryParams.push(`%${keyword}%`, `%${keyword}%`);
    }

    const [countRows]: any = await pool.execute(
      `SELECT COUNT(*) as total FROM chatbot_faq ${whereClause}`,
      queryParams
    );
    const total = countRows[0].total;

    const [rows]: any = await pool.execute(
      `SELECT * FROM chatbot_faq ${whereClause}
       ORDER BY hot DESC, sort_order ASC, id DESC
       LIMIT ? OFFSET ?`,
      [...queryParams, size, (page - 1) * size]
    );

    return { list: rows.map(this.mapFaqRow), total };
  }

  async getHotFaqs(batchId: number, limit: number = 10): Promise<ChatbotFaq[]> {
    const [rows]: any = await pool.execute(
      `SELECT * FROM chatbot_faq
       WHERE batch_id = ? AND hot = 1 AND status = 1 AND deleted = 0
       ORDER BY sort_order ASC, id DESC
       LIMIT ?`,
      [batchId, limit]
    );
    return rows.map(this.mapFaqRow);
  }

  async updateFaq(faqId: number, data: Partial<ChatbotFaq>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.question !== undefined) { fields.push('question = ?'); values.push(data.question); }
    if (data.answer !== undefined) { fields.push('answer = ?'); values.push(data.answer); }
    if (data.category !== undefined) { fields.push('category = ?'); values.push(data.category); }
    if (data.hot !== undefined) { fields.push('hot = ?'); values.push(data.hot ? 1 : 0); }
    if (data.sortOrder !== undefined) { fields.push('sort_order = ?'); values.push(data.sortOrder); }
    if (data.status !== undefined) { fields.push('status = ?'); values.push(data.status); }

    if (fields.length === 0) return;

    values.push(faqId);
    await pool.execute(
      `UPDATE chatbot_faq SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
      values
    );
  }

  async deleteFaq(faqId: number): Promise<void> {
    await pool.execute(
      `UPDATE chatbot_faq SET deleted = 1, update_time = NOW() WHERE id = ?`,
      [faqId]
    );
  }

  // ========== 快捷问题管理 ==========

  private mapQuickQuestionRow(row: any): ChatbotQuickQuestion {
    return {
      id: row.id,
      batchId: row.batch_id,
      question: row.question,
      sortOrder: row.sort_order,
      status: row.status,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  async createQuickQuestion(data: {
    batchId: number;
    question: string;
    sortOrder?: number;
  }): Promise<number> {
    const [result]: any = await pool.execute(
      `INSERT INTO chatbot_quick_question (batch_id, question, sort_order)
       VALUES (?, ?, ?)`,
      [data.batchId, data.question, data.sortOrder || 0]
    );
    return result.insertId;
  }

  async getQuickQuestions(batchId: number): Promise<ChatbotQuickQuestion[]> {
    const [rows]: any = await pool.execute(
      `SELECT * FROM chatbot_quick_question
       WHERE batch_id = ? AND status = 1 AND deleted = 0
       ORDER BY sort_order ASC, id ASC`,
      [batchId]
    );
    return rows.map(this.mapQuickQuestionRow);
  }

  async updateQuickQuestion(questionId: number, data: Partial<ChatbotQuickQuestion>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.question !== undefined) { fields.push('question = ?'); values.push(data.question); }
    if (data.sortOrder !== undefined) { fields.push('sort_order = ?'); values.push(data.sortOrder); }
    if (data.status !== undefined) { fields.push('status = ?'); values.push(data.status); }

    if (fields.length === 0) return;

    values.push(questionId);
    await pool.execute(
      `UPDATE chatbot_quick_question SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
      values
    );
  }

  async deleteQuickQuestion(questionId: number): Promise<void> {
    await pool.execute(
      `UPDATE chatbot_quick_question SET deleted = 1, update_time = NOW() WHERE id = ?`,
      [questionId]
    );
  }

  // ========== 智能搜索 ==========

  async search(batchId: number, keyword: string, limit: number = 5): Promise<ChatbotSearchResult[]> {
    const results: ChatbotSearchResult[] = [];

    // 搜索知识库
    const [knowledgeRows]: any = await pool.execute(
      `SELECT id, title, content, 'knowledge' as type
       FROM chatbot_knowledge
       WHERE batch_id = ? AND status = 1 AND deleted = 0
         AND (title LIKE ? OR content LIKE ? OR keywords LIKE ?)
       ORDER BY sort_order ASC, view_count DESC
       LIMIT ?`,
      [batchId, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`, limit]
    );

    for (const row of knowledgeRows) {
      results.push({
        type: 'knowledge',
        id: row.id,
        title: row.title,
        content: row.content.substring(0, 200),
        relevance: 1.0
      });
    }

    // 搜索FAQ
    const [faqRows]: any = await pool.execute(
      `SELECT id, question as title, answer as content, category, 'faq' as type
       FROM chatbot_faq
       WHERE batch_id = ? AND status = 1 AND deleted = 0
         AND (question LIKE ? OR answer LIKE ?)
       ORDER BY hot DESC, sort_order ASC
       LIMIT ?`,
      [batchId, `%${keyword}%`, `%${keyword}%`, limit]
    );

    for (const row of faqRows) {
      results.push({
        type: 'faq',
        id: row.id,
        title: row.title,
        content: row.content.substring(0, 200),
        category: row.category,
        relevance: 0.9
      });
    }

    // 按相关度排序
    return results.sort((a, b) => b.relevance - a.relevance).slice(0, limit);
  }
}

export default new ChatbotService();

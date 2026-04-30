// backend/src/models/chatbot.model.ts

export interface ChatbotConfig {
  id: number;
  batchId: number;
  name: string;
  welcomeMessage: string;
  avatar?: string;
  position: 'left' | 'right';
  autoOpen: boolean;
  showHistory: boolean;
  isDefault: boolean;
  status: number;
  createUser?: number;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export interface ChatbotCategory {
  id: number;
  batchId: number;
  name: string;
  description?: string;
  icon?: string;
  sortOrder: number;
  status: number;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export interface ChatbotKnowledge {
  id: number;
  batchId: number;
  categoryId?: number;
  categoryName?: string; // 关联字段
  title: string;
  content: string;
  keywords?: string;
  sortOrder: number;
  viewCount: number;
  status: number;
  createUser?: number;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export interface ChatbotFaq {
  id: number;
  batchId: number;
  question: string;
  answer: string;
  category?: string;
  hot: boolean;
  sortOrder: number;
  status: number;
  createUser?: number;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export interface ChatbotQuickQuestion {
  id: number;
  batchId: number;
  question: string;
  sortOrder: number;
  status: number;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export interface ChatbotFullConfig {
  config: ChatbotConfig;
  categories: ChatbotCategory[];
  hotFaqs: ChatbotFaq[];
  quickQuestions: ChatbotQuickQuestion[];
}

export interface ChatbotQueryParams {
  page?: number;
  size?: number;
  batchId?: number;
  categoryId?: number;
  keyword?: string;
  status?: number;
}

export interface ChatbotSearchResult {
  type: 'knowledge' | 'faq';
  id: number;
  title: string;
  content: string;
  category?: string;
  relevance: number;
}

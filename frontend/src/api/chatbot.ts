import request from '@/utils/request'

// ========== 配置管理 ==========

export interface ChatbotConfig {
  id: number
  batchId: number
  name: string
  welcomeMessage: string
  avatar?: string
  position: 'left' | 'right'
  autoOpen: boolean
  showHistory: boolean
  isDefault: boolean
  status: number
  createTime?: string
  updateTime?: string
}

export interface ChatbotCategory {
  id: number
  batchId: number
  name: string
  description?: string
  icon?: string
  sortOrder: number
  status: number
  createTime?: string
  updateTime?: string
}

export interface ChatbotKnowledge {
  id: number
  batchId: number
  categoryId?: number
  categoryName?: string
  title: string
  content: string
  keywords?: string
  sortOrder: number
  viewCount: number
  status: number
  createTime?: string
  updateTime?: string
}

export interface ChatbotFaq {
  id: number
  batchId: number
  question: string
  answer: string
  category?: string
  hot: boolean
  sortOrder: number
  status: number
  createTime?: string
  updateTime?: string
}

export interface ChatbotQuickQuestion {
  id: number
  batchId: number
  question: string
  sortOrder: number
  status: number
  createTime?: string
  updateTime?: string
}

export interface ChatbotFullConfig {
  config: ChatbotConfig
  categories: ChatbotCategory[]
  hotFaqs: ChatbotFaq[]
  quickQuestions: ChatbotQuickQuestion[]
}

export interface ChatbotSearchResult {
  type: 'knowledge' | 'faq'
  id: number
  title: string
  content: string
  category?: string
  relevance: number
}

// 保存配置
export const saveChatbotConfig = (data: Partial<ChatbotConfig>) => {
  return request.post<{ id: number }>('/chatbot/config', data)
}

// 获取配置
export const getChatbotConfig = (batchId: number) => {
  return request.get<ChatbotConfig>(`/chatbot/config/batch/${batchId}`)
}

// 获取完整配置（学生端）
export const getChatbotFullConfig = (batchId: number) => {
  return request.get<ChatbotFullConfig>(`/chatbot/config/batch/${batchId}/full`)
}

// ========== 分类管理 ==========

export const createChatbotCategory = (data: {
  batchId: number
  name: string
  description?: string
  icon?: string
  sortOrder?: number
}) => {
  return request.post<{ id: number }>('/chatbot/categories', data)
}

export const getChatbotCategories = (batchId: number) => {
  return request.get<ChatbotCategory[]>(`/chatbot/categories/batch/${batchId}`)
}

export const updateChatbotCategory = (categoryId: number, data: Partial<ChatbotCategory>) => {
  return request.put(`/chatbot/categories/${categoryId}`, data)
}

export const deleteChatbotCategory = (categoryId: number) => {
  return request.delete(`/chatbot/categories/${categoryId}`)
}

// ========== 知识库管理 ==========

export const createChatbotKnowledge = (data: {
  batchId: number
  categoryId?: number
  title: string
  content: string
  keywords?: string
  sortOrder?: number
}) => {
  return request.post<{ id: number }>('/chatbot/knowledge', data)
}

export const getChatbotKnowledges = (
  batchId: number,
  params?: {
    categoryId?: number
    keyword?: string
    page?: number
    size?: number
  }
) => {
  return request.get<{
    list: ChatbotKnowledge[]
    pagination: {
      page: number
      size: number
      total: number
      pages: number
    }
  }>(`/chatbot/knowledge/batch/${batchId}`, { params })
}

export const getChatbotKnowledgeById = (knowledgeId: number) => {
  return request.get<ChatbotKnowledge>(`/chatbot/knowledge/${knowledgeId}`)
}

export const updateChatbotKnowledge = (knowledgeId: number, data: Partial<ChatbotKnowledge>) => {
  return request.put(`/chatbot/knowledge/${knowledgeId}`, data)
}

export const deleteChatbotKnowledge = (knowledgeId: number) => {
  return request.delete(`/chatbot/knowledge/${knowledgeId}`)
}

// ========== FAQ管理 ==========

export const createChatbotFaq = (data: {
  batchId: number
  question: string
  answer: string
  category?: string
  hot?: boolean
  sortOrder?: number
}) => {
  return request.post<{ id: number }>('/chatbot/faq', data)
}

export const getChatbotFaqs = (
  batchId: number,
  params?: {
    category?: string
    hot?: boolean
    keyword?: string
    page?: number
    size?: number
  }
) => {
  return request.get<{
    list: ChatbotFaq[]
    pagination: {
      page: number
      size: number
      total: number
      pages: number
    }
  }>(`/chatbot/faq/batch/${batchId}`, { params })
}

export const updateChatbotFaq = (faqId: number, data: Partial<ChatbotFaq>) => {
  return request.put(`/chatbot/faq/${faqId}`, data)
}

export const deleteChatbotFaq = (faqId: number) => {
  return request.delete(`/chatbot/faq/${faqId}`)
}

// ========== 快捷问题管理 ==========

export const createChatbotQuickQuestion = (data: {
  batchId: number
  question: string
  sortOrder?: number
}) => {
  return request.post<{ id: number }>('/chatbot/quick-questions', data)
}

export const getChatbotQuickQuestions = (batchId: number) => {
  return request.get<ChatbotQuickQuestion[]>(`/chatbot/quick-questions/batch/${batchId}`)
}

export const updateChatbotQuickQuestion = (questionId: number, data: Partial<ChatbotQuickQuestion>) => {
  return request.put(`/chatbot/quick-questions/${questionId}`, data)
}

export const deleteChatbotQuickQuestion = (questionId: number) => {
  return request.delete(`/chatbot/quick-questions/${questionId}`)
}

// ========== 智能搜索 ==========

export const searchChatbot = (
  batchId: number,
  params: {
    keyword: string
    limit?: number
  }
) => {
  return request.get<ChatbotSearchResult[]>(`/chatbot/search/batch/${batchId}`, { params })
}

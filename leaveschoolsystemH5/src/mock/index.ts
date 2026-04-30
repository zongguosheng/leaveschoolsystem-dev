import { MOCK_ENABLED, mockAuthData, mockStudentData, mockTeacherData } from './data'

// 模拟延迟
const mockDelay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms))

// Mock请求处理器
export const mockRequest = async (url: string, method: string, data?: any): Promise<any> => {
  console.log('[Mock]', method, url, data || '')

  await mockDelay()

  // 登录接口
  if (url === '/auth/login' && method === 'POST') {
    const { username } = data || {}
    // 根据用户名判断是学生还是教师
    if (username?.includes('teacher') || username === 'admin') {
      return mockAuthData.teacherLogin
    }
    return mockAuthData.login
  }

  // 获取用户信息
  if (url === '/auth/profile' && method === 'GET') {
    return mockAuthData.profile
  }

  // 登出
  if (url === '/auth/logout' && method === 'POST') {
    return { success: true }
  }

  // 学生流程数据
  if (url === '/student/process' && method === 'GET') {
    return mockStudentData.process
  }

  // 学生退寝信息
  if (url === '/student/checkout' && method === 'GET') {
    return mockStudentData.checkout
  }

  // 学生办结单
  if (url === '/student/completion' && method === 'GET') {
    return mockStudentData.completion
  }

  // 教师概览
  if (url === '/teacher/overview' && method === 'GET') {
    return mockTeacherData.overview
  }

  // 教师查询学生
  if (url === '/teacher/student/search' && method === 'POST') {
    return mockTeacherData.studentSearch
  }

  // 教师退寝统计
  if (url === '/teacher/checkout/stats' && method === 'GET') {
    return mockTeacherData.checkoutStats
  }

  // 默认返回
  console.warn('[Mock] 未匹配的接口:', method, url)
  return { success: true, message: 'Mock数据暂未配置' }
}

export { MOCK_ENABLED }

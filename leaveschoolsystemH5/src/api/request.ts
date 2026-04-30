const BASE_URL = '/api/v1'

// 导入Mock
import { MOCK_ENABLED, mockRequest } from '@/mock'

interface ApiResponse<T> {
  code: number
  message: string
  data: T
  timestamp: number
}

const request = <T>(options: UniApp.RequestOptions): Promise<T> => {
  return new Promise((resolve, reject) => {
    // 如果启用了Mock模式，使用静态数据
    if (MOCK_ENABLED) {
      mockRequest(options.url, options.method || 'GET', options.data)
        .then(data => {
          resolve(data as T)
        })
        .catch(err => {
          reject(new Error(err.message || 'Mock请求失败'))
        })
      return
    }

    const token = uni.getStorageSync('token')

    uni.request({
      ...options,
      url: `${BASE_URL}${options.url}`,
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
        ...options.header
      },
      success: (res) => {
        const data = res.data as ApiResponse<T>
        if (data.code === 200) {
          resolve(data.data)
        } else if (data.code === 401) {
          uni.removeStorageSync('token')
          uni.removeStorageSync('userInfo')
          uni.reLaunch({ url: '/pages/common/login/index' })
          reject(new Error(data.message || '登录已过期'))
        } else {
          reject(new Error(data.message || '请求失败'))
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '网络请求失败'))
      }
    })
  })
}

export const api = {
  get: <T>(url: string, params?: Record<string, any>) => {
    return request<T>({
      url,
      method: 'GET',
      data: params
    })
  },

  post: <T>(url: string, data?: Record<string, any>) => {
    return request<T>({
      url,
      method: 'POST',
      data
    })
  },

  put: <T>(url: string, data?: Record<string, any>) => {
    return request<T>({
      url,
      method: 'PUT',
      data
    })
  },

  delete: <T>(url: string, params?: Record<string, any>) => {
    return request<T>({
      url,
      method: 'DELETE',
      data: params
    })
  }
}

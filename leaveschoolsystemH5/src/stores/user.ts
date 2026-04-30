import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type UserRole = 'student' | 'teacher' | 'admin' | null

export interface UserInfo {
  id: number
  username: string
  name: string
  role: UserRole
  avatar?: string
  department?: string
  phone?: string
}

export const useUserStore = defineStore('user', () => {
  // State
  const token = ref<string>('')
  const userInfo = ref<UserInfo | null>(null)
  const isLoggedIn = computed(() => !!token.value && !!userInfo.value)

  // Getters
  const isStudent = computed(() => userInfo.value?.role === 'student')
  const isTeacher = computed(() => userInfo.value?.role === 'teacher' || userInfo.value?.role === 'admin')
  const currentRole = computed(() => userInfo.value?.role)

  // Actions
  const setToken = (newToken: string) => {
    token.value = newToken
    uni.setStorageSync('token', newToken)
  }

  const setUserInfo = (info: UserInfo) => {
    userInfo.value = info
    uni.setStorageSync('userInfo', JSON.stringify(info))
  }

  const loadFromStorage = () => {
    const storedToken = uni.getStorageSync('token')
    const storedUserInfo = uni.getStorageSync('userInfo')

    if (storedToken) {
      token.value = storedToken
    }

    if (storedUserInfo) {
      try {
        userInfo.value = JSON.parse(storedUserInfo)
      } catch (e) {
        console.error('Parse userInfo failed:', e)
      }
    }
  }

  const logout = () => {
    token.value = ''
    userInfo.value = null
    uni.removeStorageSync('token')
    uni.removeStorageSync('userInfo')

    uni.reLaunch({
      url: '/pages/common/login/index'
    })
  }

  const redirectByRole = () => {
    if (!userInfo.value) return

    const role = userInfo.value.role
    if (role === 'student') {
      uni.reLaunch({
        url: '/pages/student/home/index'
      })
    } else if (role === 'teacher' || role === 'admin') {
      uni.reLaunch({
        url: '/pages/teacher/home/index'
      })
    }
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    isStudent,
    isTeacher,
    currentRole,
    setToken,
    setUserInfo,
    loadFromStorage,
    logout,
    redirectByRole
  }
})

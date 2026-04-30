// 工具函数

/**
 * 格式化日期
 * @param date 日期对象或时间戳
 * @param format 格式字符串，默认 'YYYY-MM-DD'
 */
export const formatDate = (date: Date | number | string, format = 'YYYY-MM-DD'): string => {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

/**
 * 防抖函数
 * @param fn 要执行的函数
 * @param delay 延迟时间（毫秒）
 */
export const debounce = <T extends (...args: any[]) => any>(fn: T, delay = 300): (...args: Parameters<T>) => void => {
  let timer: ReturnType<typeof setTimeout> | null = null
  return function (...args: Parameters<T>) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

/**
 * 节流函数
 * @param fn 要执行的函数
 * @param interval 间隔时间（毫秒）
 */
export const throttle = <T extends (...args: any[]) => any>(fn: T, interval = 300): (...args: Parameters<T>) => void => {
  let lastTime = 0
  return function (...args: Parameters<T>) {
    const now = Date.now()
    if (now - lastTime >= interval) {
      lastTime = now
      fn(...args)
    }
  }
}

/**
 * 显示加载提示
 * @param title 提示文字
 * @param mask 是否显示透明蒙层
 */
export const showLoading = (title = '加载中...', mask = true) => {
  uni.showLoading({ title, mask })
}

/**
 * 隐藏加载提示
 */
export const hideLoading = () => {
  uni.hideLoading()
}

/**
 * 显示成功提示
 * @param title 提示文字
 * @param duration 持续时间
 */
export const showSuccess = (title: string, duration = 1500) => {
  uni.showToast({ title, icon: 'success', duration })
}

/**
 * 显示错误提示
 * @param title 提示文字
 * @param duration 持续时间
 */
export const showError = (title: string, duration = 1500) => {
  uni.showToast({ title, icon: 'none', duration })
}

/**
 * 确认对话框
 * @param title 标题
 * @param content 内容
 * @returns Promise<boolean>
 */
export const confirm = (title: string, content: string): Promise<boolean> => {
  return new Promise((resolve) => {
    uni.showModal({
      title,
      content,
      success: (res) => resolve(res.confirm)
    })
  })
}

/**
 * 复制文本到剪贴板
 * @param text 要复制的文本
 */
export const copyText = (text: string) => {
  uni.setClipboardData({
    data: text,
    success: () => {
      showSuccess('复制成功')
    },
    fail: () => {
      showError('复制失败')
    }
  })
}

/**
 * 拨打电话
 * @param phoneNumber 电话号码
 */
export const makePhoneCall = (phoneNumber: string) => {
  uni.makePhoneCall({
    phoneNumber,
    fail: () => {
      showError('拨打电话失败')
    }
  })
}

/**
 * 检查网络状态
 * @returns Promise<boolean>
 */
export const checkNetwork = async (): Promise<boolean> => {
  try {
    const res = await uni.getNetworkType()
    return res.networkType !== 'none'
  } catch {
    return false
  }
}

/**
 * 获取系统信息
 */
export const getSystemInfo = async (): Promise<UniApp.GetSystemInfoResult> => {
  const res = await uni.getSystemInfo()
  return res
}

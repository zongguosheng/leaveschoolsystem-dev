import { ref } from 'vue'
import jsQR from 'jsqr'

// 码类型定义
type QRCodeType = 'GENERAL' | 'MODULE' | 'CHECKOUT'

// 二维码数据结构
interface QRCodeData {
  v: number           // 版本号
  t: QRCodeType       // 类型
  s: string           // 学号
  b: number            // 批次ID
  ts: number           // 生成时间戳
  exp: number          // 过期时间戳
  m?: string           // 模块编码 (MODULE类型)
  n?: number           // 节点ID (MODULE类型)
  a?: string           // 操作类型 (CHECKOUT类型)
}

// 扫码选项
interface ScanOptions {
  onSuccess: (result: QRCodeData) => void
  onFail?: (error: string) => void
}

// 路由结果
interface RouteResult {
  path: string
  params: Record<string, any>
}

/**
 * 跨平台扫码功能封装
 * - 微信小程序：使用 uni.scanCode 调用原生扫码
 * - H5 端：使用文件选择 + jsQR 解析二维码图片
 */
export function useScan() {
  const isScanning = ref(false)
  const fileInputRef = ref<HTMLInputElement | null>(null)

  // H5 端创建隐藏的文件输入框
  const createFileInput = () => {
    if (fileInputRef.value) return fileInputRef.value

    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.style.display = 'none'
    input.capture = 'environment' // 优先使用后置摄像头
    document.body.appendChild(input)
    fileInputRef.value = input
    return input
  }

  // H5 端解析二维码图片
  const parseQRCodeFromFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement('canvas')
          const context = canvas.getContext('2d')
          if (!context) {
            reject('Canvas context not available')
            return
          }

          canvas.width = img.width
          canvas.height = img.height
          context.drawImage(img, 0, 0)

          const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
          const code = jsQR(imageData.data, imageData.width, imageData.height)

          if (code) {
            resolve(code.data)
          } else {
            reject('未能识别二维码，请尝试其他图片')
          }
        }
        img.onerror = () => reject('图片加载失败')
        img.src = e.target?.result as string
      }
      reader.onerror = () => reject('文件读取失败')
      reader.readAsDataURL(file)
    })
  }

  // H5 端扫码实现
  const scanInH5 = async (options: ScanOptions) => {
    const input = createFileInput()

    // 清理之前的事件监听
    const newInput = input.cloneNode(true) as HTMLInputElement
    input.parentNode?.replaceChild(newInput, input)
    fileInputRef.value = newInput

    newInput.onchange = async (e: Event) => {
      const target = e.target as HTMLInputElement
      const file = target.files?.[0]

      if (!file) {
        options.onFail?.('未选择文件')
        return
      }

      isScanning.value = true
      try {
        const result = await parseQRCodeFromFile(file)
        // 解析二维码数据
        const qrData = parseQRCode(result)
        options.onSuccess(qrData)
      } catch (error) {
        options.onFail?.(error as string)
      } finally {
        isScanning.value = false
        newInput.value = '' // 重置以便可以选择同一文件
      }
    }

    newInput.click()
  }

  // 微信小程序端扫码
  const scanInMP = (options: ScanOptions) => {
    uni.scanCode({
      success: (res) => {
        try {
          const qrData = parseQRCode(res.result)
          options.onSuccess(qrData)
        } catch (error) {
          options.onFail?.('二维码解析失败：' + (error as Error).message)
        }
      },
      fail: () => {
        options.onFail?.('扫码失败')
      }
    })
  }

  // 统一的扫码入口
  const startScan = (options: ScanOptions) => {
    // #ifdef H5
    scanInH5(options)
    // #endif

    // #ifdef MP-WEIXIN
    scanInMP(options)
    // #endif

    // #ifndef H5 || MP-WEIXIN
    // 其他平台默认使用 uni.scanCode
    scanInMP(options)
    // #endif
  }

  /**
   * 解析二维码数据
   * @param qrString 二维码原始字符串（Base64编码的JSON）
   * @returns 解析后的二维码数据
   */
  const parseQRCode = (qrString: string): QRCodeData => {
    try {
      // 1. 尝试直接解析JSON
      let data: QRCodeData

      try {
        data = JSON.parse(qrString)
      } catch {
        // 2. 尝试Base64解码
        const decoded = decodeURIComponent(atob(qrString))
        data = JSON.parse(decoded)
      }

      // 3. 验证数据有效性
      validateQRCode(data)

      return data
    } catch (error) {
      throw new Error('无效的二维码：' + (error as Error).message)
    }
  }

  /**
   * 验证二维码数据
   */
  const validateQRCode = (data: QRCodeData): void => {
    // 验证版本号
    if (data.v !== 1) {
      throw new Error('不支持的二维码版本')
    }

    // 验证类型
    if (!['GENERAL', 'MODULE', 'CHECKOUT'].includes(data.t)) {
      throw new Error('无效的二维码类型')
    }

    // 验证必填字段
    if (!data.s) {
      throw new Error('缺少学号信息')
    }

    if (!data.b) {
      throw new Error('缺少批次信息')
    }

    // 验证过期时间
    if (data.exp && Date.now() > data.exp) {
      throw new Error('二维码已过期，请让学生刷新后重新扫描')
    }

    // MODULE类型验证
    if (data.t === 'MODULE') {
      if (!data.m) {
        throw new Error('环节码缺少模块编码')
      }
      if (!data.n) {
        throw new Error('环节码缺少节点ID')
      }
    }
  }

  /**
   * 根据二维码类型路由到对应页面
   * @param qrData 二维码数据
   * @returns 路由结果
   */
  const routeByQRType = (qrData: QRCodeData): RouteResult => {
    const { t, s, b, m, n, a } = qrData

    switch (t) {
      case 'GENERAL':
        // 通用码 - 跳转到学生办理详情页
        return {
          path: '/pages/teacher/student-detail/index',
          params: {
            code: s,
            batchId: b,
            type: 'GENERAL'
          }
        }

      case 'MODULE':
        // 环节专用码 - 跳转到对应环节办理页
        const modulePages: Record<string, string> = {
          'LIBRARY': '/pages/teacher/process-handlers/library/index',
          'FINANCE': '/pages/teacher/process-handlers/finance/index',
          'DORM_CHECKOUT': '/pages/teacher/checkout/detail',
          'HOUSEHOLD': '/pages/teacher/process-handlers/generic/index',
          'PARTY': '/pages/teacher/process-handlers/generic/index',
          'ARCHIVE': '/pages/teacher/process-handlers/generic/index',
          'CERTIFICATE': '/pages/teacher/process-handlers/generic/index',
          'COMPLETION': '/pages/teacher/process-handlers/completion/index'
        }

        const targetPath = modulePages[m!]
        if (!targetPath) {
          // 未知的模块编码，跳转到学生详情页
          return {
            path: '/pages/teacher/student-detail/index',
            params: {
              code: s,
              batchId: b,
              type: 'MODULE',
              moduleCode: m,
              nodeId: n
            }
          }
        }

        return {
          path: targetPath,
          params: {
            studentNo: s,
            batchId: b,
            moduleCode: m,
            nodeId: n,
            fromQR: true
          }
        }

      case 'CHECKOUT':
        // 退寝专用码 - 跳转到退寝确认页
        return {
          path: '/pages/teacher/checkout/detail',
          params: {
            studentNo: s,
            batchId: b,
            action: a || 'checkout',
            fromQR: true
          }
        }

      default:
        throw new Error('未知的二维码类型')
    }
  }

  /**
   * 执行扫码并自动路由
   * @param onRoute 路由回调
   * @param onError 错误回调
   */
  const scanAndRoute = (options: {
    onRoute?: (result: RouteResult) => void
    onError?: (error: string) => void
    onBeforeRoute?: (qrData: QRCodeData) => boolean // 返回false阻止自动跳转
  }) => {
    startScan({
      onSuccess: (qrData) => {
        try {
          // 执行自定义验证
          if (options.onBeforeRoute) {
            const shouldContinue = options.onBeforeRoute(qrData)
            if (!shouldContinue) return
          }

          // 自动路由
          const route = routeByQRType(qrData)

          if (options.onRoute) {
            options.onRoute(route)
          } else {
            // 默认跳转
            const queryStr = Object.entries(route.params)
              .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
              .join('&')
            uni.navigateTo({
              url: `${route.path}?${queryStr}`
            })
          }
        } catch (error) {
          options.onError?.((error as Error).message)
        }
      },
      onFail: (error) => {
        options.onError?.(error)
      }
    })
  }

  /**
   * 生成二维码数据字符串
   * @param data 二维码数据
   * @returns Base64编码的字符串
   */
  const generateQRString = (data: QRCodeData): string => {
    const jsonStr = JSON.stringify(data)
    return btoa(encodeURIComponent(jsonStr))
  }

  return {
    isScanning,
    startScan,
    parseQRCode,
    validateQRCode,
    routeByQRType,
    scanAndRoute,
    generateQRString
  }
}

// 导出类型
export type { QRCodeType, QRCodeData, ScanOptions, RouteResult }

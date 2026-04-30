import { ref } from 'vue'
import { useScan } from './use-scan'

/**
 * H5开发模式模拟扫码功能
 * 在H5环境下点击扫码时弹出模拟选择弹窗，而非调用真实扫码
 */
export function useMockScan() {
  const showMockScan = ref(false)
  const isH5Dev = typeof window !== 'undefined'

  const handleScan = () => {
    if (isH5Dev) {
      showMockScan.value = true
      return
    }
    // 非H5环境使用真实扫码
    const { scanAndRoute } = useScan()
    scanAndRoute({
      onError: (error) => {
        uni.showToast({ title: error, icon: 'none' })
      }
    })
  }

  const handleMockScanResult = (qrData: Record<string, any>) => {
    try {
      const { routeByQRType } = useScan()
      const route = routeByQRType(qrData as any)
      const queryStr = Object.entries(route.params)
        .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
        .join('&')
      uni.navigateTo({
        url: `${route.path}?${queryStr}`
      })
    } catch (error) {
      uni.showToast({ title: (error as Error).message, icon: 'none' })
    }
  }

  return {
    showMockScan,
    isH5Dev,
    handleScan,
    handleMockScanResult
  }
}

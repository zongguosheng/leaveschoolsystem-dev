

---

## 特殊功能实现

### 1. 电子签名功能

```vue
<!-- src/components/signature-pad/index.vue -->
<template>
  <div class="signature-pad">
    <div class="pad-header">
      <span class="title">请签名</span>
      <van-button type="default" size="small" @click="clear">
        重写
      </van-button>
    </div>
    
    <canvas
      ref="canvasRef"
      class="signature-canvas"
      @touchstart="startDraw"
      @touchmove="draw"
      @touchend="endDraw"
    />
    
    <div class="pad-footer">
      <van-button type="default" block @click="cancel">取消</van-button>
      <van-button type="primary" block @click="confirm" :disabled="!hasDrawn">
        确认
      </van-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const props = defineProps<{
  width?: number
  height?: number
}>()

const emit = defineEmits<['confirm', 'cancel']>()

const canvasRef = ref<HTMLCanvasElement>()
const ctx = ref<CanvasRenderingContext2D | null>(null)
const isDrawing = ref(false)
const hasDrawn = ref(false)

onMounted(() => {
  initCanvas()
})

function initCanvas() {
  const canvas = canvasRef.value
  if (!canvas) return
  
  // 设置画布大小
  const rect = canvas.getBoundingClientRect()
  canvas.width = props.width || rect.width
  canvas.height = props.height || rect.height
  
  ctx.value = canvas.getContext('2d')
  if (ctx.value) {
    ctx.value.strokeStyle = '#000'
    ctx.value.lineWidth = 2
    ctx.value.lineCap = 'round'
    ctx.value.lineJoin = 'round'
  }
}

function startDraw(e: TouchEvent) {
  e.preventDefault()
  isDrawing.value = true
  hasDrawn.value = true
  
  const touch = e.touches[0]
  const canvas = canvasRef.value
  if (!canvas || !ctx.value) return
  
  const rect = canvas.getBoundingClientRect()
  ctx.value.beginPath()
  ctx.value.moveTo(touch.clientX - rect.left, touch.clientY - rect.top)
}

function draw(e: TouchEvent) {
  e.preventDefault()
  if (!isDrawing.value) return
  
  const touch = e.touches[0]
  const canvas = canvasRef.value
  if (!canvas || !ctx.value) return
  
  const rect = canvas.getBoundingClientRect()
  ctx.value.lineTo(touch.clientX - rect.left, touch.clientY - rect.top)
  ctx.value.stroke()
}

function endDraw() {
  isDrawing.value = false
}

function clear() {
  const canvas = canvasRef.value
  if (!canvas || !ctx.value) return
  
  ctx.value.clearRect(0, 0, canvas.width, canvas.height)
  hasDrawn.value = false
}

function cancel() {
  emit('cancel')
}

function confirm() {
  const canvas = canvasRef.value
  if (!canvas) return
  
  // 导出为base64
  const dataUrl = canvas.toDataURL('image/png')
  emit('confirm', dataUrl)
}
</script>

<style scoped>
.signature-pad {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
}

.pad-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #ebedf0;
}

.signature-canvas {
  width: 100%;
  height: 200px;
  background: #fafafa;
  touch-action: none;
}

.pad-footer {
  display: flex;
  gap: 12px;
  padding: 16px;
  border-top: 1px solid #ebedf0;
}
</style>
```

### 2. 扫码功能

```typescript
// src/composables/useScanner.ts
import { ref } from 'vue'
import { showToast } from 'vant'

export function useScanner() {
  const scanning = ref(false)
  const scanResult = ref('')

  // 扫描二维码
  async function scanQRCode(): Promise<string> {
    return new Promise((resolve, reject) => {
      // 检查是否支持原生扫码
      if (window.webkit?.messageHandlers?.scanQRCode) {
        // iOS原生扫码
        window.webkit.messageHandlers.scanQRCode.postMessage({})
        window.onScanResult = (result: string) => {
          scanResult.value = result
          resolve(result)
        }
      } else if (window.Android?.scanQRCode) {
        // Android原生扫码
        window.Android.scanQRCode()
        window.onScanResult = (result: string) => {
          scanResult.value = result
          resolve(result)
        }
      } else {
        // H5扫码（使用输入框模拟）
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = 'image/*'
        input.onchange = async (e: any) => {
          const file = e.target.files[0]
          if (file) {
            try {
              // 使用qrcode-decoder库解析
              const result = await decodeQRCode(file)
              scanResult.value = result
              resolve(result)
            } catch (error) {
              reject(error)
            }
          }
        }
        input.click()
      }
    })
  }

  // 处理扫码结果
  async function handleScanResult(result: string) {
    try {
      const data = JSON.parse(result)
      
      // 根据扫码类型处理
      switch (data.type) {
        case 'node_confirm':
          // 教师扫码确认节点
          await confirmNodeByScan(data)
          break
        case 'certificate':
          // 扫码验证证书
          await verifyCertificate(data)
          break
        default:
          showToast('无效的二维码')
      }
    } catch (error) {
      showToast('二维码解析失败')
    }
  }

  return {
    scanning,
    scanResult,
    scanQRCode,
    handleScanResult
  }
}
```

### 3. 消息推送

```typescript
// src/composables/useNotification.ts
import { ref, onMounted, onUnmounted } from 'vue'
import { showNotify } from 'vant'

export function useNotification() {
  const ws = ref<WebSocket | null>(null)
  const connected = ref(false)

  // 连接WebSocket
  function connect(userId: number) {
    const wsUrl = `${import.meta.env.VITE_WS_URL}/ws/notifications?userId=${userId}`
    ws.value = new WebSocket(wsUrl)
    
    ws.value.onopen = () => {
      connected.value = true
      console.log('WebSocket connected')
    }
    
    ws.value.onmessage = (event) => {
      const data = JSON.parse(event.data)
      handleNotification(data)
    }
    
    ws.value.onclose = () => {
      connected.value = false
      // 断线重连
      setTimeout(() => connect(userId), 5000)
    }
    
    ws.value.onerror = (error) => {
      console.error('WebSocket error:', error)
    }
  }

  // 处理通知
  function handleNotification(data: any) {
    switch (data.type) {
      case 'process_reminder':
        showNotify({
          type: 'primary',
          message: `您有待办事项：${data.nodeName}`,
          duration: 5000
        })
        break
      case 'node_completed':
        showNotify({
          type: 'success',
          message: `${data.nodeName}已完成`,
          duration: 3000
        })
        break
      case 'system_notice':
        showNotify({
          type: 'warning',
          message: data.title,
          duration: 5000
        })
        break
    }
  }

  // 断开连接
  function disconnect() {
    ws.value?.close()
  }

  onUnmounted(() => {
    disconnect()
  })

  return {
    connected,
    connect,
    disconnect
  }
}
```

### 4. 离线缓存

```typescript
// src/utils/cache.ts

const CACHE_PREFIX = 'leaveschool_mobile_'
const CACHE_VERSION = '1.0'

// IndexedDB封装
class IndexedDBCache {
  private db: IDBDatabase | null = null
  private readonly dbName = 'LeaveSchoolCache'
  private readonly version = 1

  async init() {
    return new Promise<void>((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version)
      
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        
        // 创建对象存储
        if (!db.objectStoreNames.contains('processStatus')) {
          db.createObjectStore('processStatus', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('financeData')) {
          db.createObjectStore('financeData', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('notices')) {
          db.createObjectStore('notices', { keyPath: 'id' })
        }
      }
    })
  }

  async set(storeName: string, data: any) {
    if (!this.db) await this.init()
    
    return new Promise<void>((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite')
      const store = transaction.objectStore(storeName)
      
      const request = store.put({
        ...data,
        _cacheTime: Date.now()
      })
      
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async get(storeName: string, id: string) {
    if (!this.db) await this.init()
    
    return new Promise<any>((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly')
      const store = transaction.objectStore(storeName)
      
      const request = store.get(id)
      
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }
}

// localStorage封装
export const localCache = {
  set(key: string, data: any, expireMinutes = 60) {
    const item = {
      data,
      expire: Date.now() + expireMinutes * 60 * 1000,
      version: CACHE_VERSION
    }
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(item))
  },

  get(key: string) {
    const itemStr = localStorage.getItem(CACHE_PREFIX + key)
    if (!itemStr) return null
    
    try {
      const item = JSON.parse(itemStr)
      
      // 版本检查
      if (item.version !== CACHE_VERSION) {
        localCache.remove(key)
        return null
      }
      
      // 过期检查
      if (Date.now() > item.expire) {
        localCache.remove(key)
        return null
      }
      
      return item.data
    } catch {
      return null
    }
  },

  remove(key: string) {
    localStorage.removeItem(CACHE_PREFIX + key)
  },

  clear() {
    Object.keys(localStorage)
      .filter(key => key.startsWith(CACHE_PREFIX))
      .forEach(key => localStorage.removeItem(key))
  }
}

// 导出IndexedDB实例
export const indexedDBCache = new IndexedDBCache()
```

---

## 安全与性能

### 1. 安全措施

```typescript
// src/utils/security.ts

// 数据加密（敏感信息）
export function encryptData(data: string, key: string): string {
  // 使用CryptoJS进行AES加密
  // return CryptoJS.AES.encrypt(data, key).toString()
  return data // 实际项目中使用真实加密
}

export function decryptData(encrypted: string, key: string): string {
  // const bytes = CryptoJS.AES.decrypt(encrypted, key)
  // return bytes.toString(CryptoJS.enc.Utf8)
  return encrypted
}

// 防XSS
export function sanitizeHTML(html: string): string {
  const div = document.createElement('div')
  div.textContent = html
  return div.innerHTML
}

// 防CSRF
export function getCSRFToken(): string {
  return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
}

// 请求签名
export function signRequest(data: any, secret: string): string {
  // 按key排序后拼接
  const sortedKeys = Object.keys(data).sort()
  const signStr = sortedKeys.map(k => `${k}=${data[k]}`).join('&')
  // 使用HMAC-SHA256签名
  // return CryptoJS.HmacSHA256(signStr, secret).toString()
  return signStr
}
```

### 2. 性能优化

```typescript
// src/utils/performance.ts

// 图片懒加载
export function lazyLoadImages() {
  const images = document.querySelectorAll('img[data-src]')
  
  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target as HTMLImageElement
        img.src = img.dataset.src!
        img.removeAttribute('data-src')
        imageObserver.unobserve(img)
      }
    })
  })
  
  images.forEach(img => imageObserver.observe(img))
}

// 虚拟列表（大数据列表）
export function useVirtualList(itemHeight: number, containerHeight: number) {
  const visibleCount = Math.ceil(containerHeight / itemHeight)
  const bufferCount = 5
  
  return {
    getVisibleRange(scrollTop: number, totalCount: number) {
      const start = Math.floor(scrollTop / itemHeight)
      const end = Math.min(start + visibleCount + bufferCount, totalCount)
      return { start: Math.max(0, start - bufferCount), end }
    },
    getOffset(index: number) {
      return index * itemHeight
    }
  }
}

// 防抖
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

// 节流
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}
```

### 3. PWA配置

```javascript
// vite.config.ts
import { VitePWA } from 'vite-plugin-pwa'

export default {
  plugins: [
    VitePWA({
      manifest: {
        name: '离校管理系统',
        short_name: '离校系统',
        description: '学生离校办理移动端',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.example\.com\/api\/v1\//,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 // 1天
              }
            }
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'image-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 7 // 7天
              }
            }
          }
        ]
      }
    })
  ]
}
```

---

## 开发检查清单

### 功能完整性

- [ ] 登录/注册/找回密码
- [ ] 首页服务入口
- [ ] 流程办理（各类型节点）
- [ ] 财务清算
- [ ] 信息确认
- [ ] 办结单查看
- [ ] 小助手对话
- [ ] 消息通知
- [ ] 个人中心

### 兼容性

- [ ] iOS Safari
- [ ] Android Chrome
- [ ] 微信内置浏览器
- [ ] 不同屏幕尺寸适配

### 性能要求

- [ ] 首屏加载 < 2s
- [ ] 页面切换流畅
- [ ] 列表滑动不卡顿
- [ ] 图片懒加载
- [ ] 离线可访问

### 安全要求

- [ ] HTTPS传输
- [ ] Token过期处理
- [ ] 敏感数据加密存储
- [ ] XSS防护
- [ ] CSRF防护

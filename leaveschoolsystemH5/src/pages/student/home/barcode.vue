<template>
  <view class="barcode-page">
    <!-- 学生信息 -->
    <view class="student-info">
      <view class="user-info">
        <view class="info">
          <text class="name">{{ studentInfo.name }}</text>
          <text class="dept">{{ studentInfo.studentNo }}</text>
        </view>
      </view>
    </view>

    <!-- 码类型切换 -->
    <view class="type-tabs">
      <view
        class="tab-item"
        :class="{ active: currentType === 'GENERAL' }"
        @click="switchType('GENERAL')"
      >
        <text class="tab-icon">🎫</text>
        <text class="tab-text">通用码</text>
      </view>
      <view
        class="tab-item"
        :class="{ active: currentType === 'MODULE' }"
        @click="switchType('MODULE')"
      >
        <text class="tab-icon">📋</text>
        <text class="tab-text">环节码</text>
      </view>
      <view
        class="tab-item"
        :class="{ active: currentType === 'CHECKOUT' }"
        @click="switchType('CHECKOUT')"
      >
        <text class="tab-icon">🏠</text>
        <text class="tab-text">退寝码</text>
      </view>
    </view>

    <!-- 二维码卡片 -->
    <view class="qr-card">
      <view class="card-header">
        <text class="title">{{ getCardTitle() }}</text>
        <text class="subtitle">{{ getCardSubtitle() }}</text>
      </view>

      <!-- 二维码展示 -->
      <view class="qr-container">
        <view class="qr-wrapper" v-if="qrCodeData">
          <!-- 使用二维码组件或图片 -->
          <image
            class="qr-image"
            :src="qrCodeImage"
            mode="aspectFit"
            @longpress="saveQRCode"
          />
        </view>
        <view class="qr-placeholder" v-else>
          <text class="placeholder-icon">📷</text>
          <text class="placeholder-text">加载中...</text>
        </view>
      </view>

      <!-- 环节选择 (MODULE类型时显示) -->
      <view class="module-picker" v-if="currentType === 'MODULE'">
        <text class="picker-label">办理环节</text>
        <picker
          :range="moduleNames"
          :range-key="'label'"
          :value="selectedModuleIndex"
          @change="onModulePick"
        >
          <view class="picker-value">
            <text>{{ selectedModule ? selectedModule.name : '请选择环节' }}</text>
            <text class="picker-arrow">▼</text>
          </view>
        </picker>
      </view>

      <!-- 码信息 -->
      <view class="code-info">
        <text class="code-type">{{ getTypeLabel() }}</text>
        <text class="code-value" v-if="currentType === 'MODULE' && selectedModule">
          {{ selectedModule.name }}
        </text>
      </view>

      <!-- 有效期 -->
      <view class="validity">
        <text class="icon">⏱</text>
        <text>有效期至：{{ expireTime }}</text>
      </view>
    </view>

    <!-- 退寝码说明 (CHECKOUT类型时显示) -->
    <view class="checkout-info" v-if="currentType === 'CHECKOUT'">
      <view class="info-card">
        <text class="info-title">🏠 退寝办理专用码</text>
        <text class="info-desc">此码仅供宿管办理退寝使用，扫描后可直接进入退寝确认页面</text>
        <view class="info-item">
          <text class="label">当前寝室：</text>
          <text class="value">{{ studentInfo.dormitory || 'A区3号楼301室' }}</text>
        </view>
      </view>
    </view>

    <!-- 提示信息 -->
    <view class="tips">
      <view class="tip-item">
        <text class="tip-icon">💡</text>
        <view class="tip-content">
          <text class="tip-title">{{ getTipTitle() }}</text>
          <text class="tip-text">{{ getTipText() }}</text>
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <view class="action-bar">
      <button class="btn-primary" @click="refreshCode">刷新码</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, nextTick } from 'vue'
import { onShow } from '@dcloudio/uni-app'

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

interface StudentInfo {
  name: string
  studentNo: string
  dormitory: string
  batchId: number
}

interface ModuleItem {
  code: string
  name: string
  icon: string
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
  statusText: string
  nodeId: number
}

const studentInfo = ref<StudentInfo>({
  name: '张三',
  studentNo: '2022010001',
  dormitory: 'A区3号楼301室',
  batchId: 1
})

const currentType = ref<QRCodeType>('GENERAL')
const selectedModule = ref<ModuleItem | null>(null)
const selectedModuleIndex = ref(0)
const expireTime = ref('')
const qrCodeData = ref<QRCodeData | null>(null)
const qrCodeImage = ref('')

// 可用的环节列表 (模拟数据)
const availableModules = ref<ModuleItem[]>([
  { code: 'LIBRARY', name: '图书馆', icon: '📚', status: 'IN_PROGRESS', statusText: '进行中', nodeId: 4 },
  { code: 'FINANCE', name: '财务清算', icon: '💰', status: 'COMPLETED', statusText: '已完成', nodeId: 3 },
  { code: 'DORM_CHECKOUT', name: '宿舍退宿', icon: '🏠', status: 'PENDING', statusText: '未开始', nodeId: 5 },
  { code: 'HOUSEHOLD', name: '户口迁移', icon: '🏛️', status: 'PENDING', statusText: '未开始', nodeId: 7 },
  { code: 'PARTY', name: '团组织关系', icon: '👥', status: 'PENDING', statusText: '未开始', nodeId: 8 },
  { code: 'ARCHIVE', name: '档案转递', icon: '📁', status: 'PENDING', statusText: '未开始', nodeId: 10 },
  { code: 'CERTIFICATE', name: '证书领取', icon: '🎓', status: 'PENDING', statusText: '未开始', nodeId: 11 }
])

// 生成二维码数据
const generateQRCodeData = (): QRCodeData => {
  const now = Date.now()
  const exp = now + 30 * 60 * 1000 // 30分钟有效期

  const baseData: QRCodeData = {
    v: 1,
    t: currentType.value,
    s: studentInfo.value.studentNo,
    b: studentInfo.value.batchId,
    ts: now,
    exp: exp
  }

  if (currentType.value === 'MODULE' && selectedModule.value) {
    baseData.m = selectedModule.value.code
    baseData.n = selectedModule.value.nodeId
  }

  if (currentType.value === 'CHECKOUT') {
    baseData.a = 'checkout'
  }

  return baseData
}

// 生成二维码图片 (使用Canvas绘制)
const generateQRImage = () => {
  const data = generateQRCodeData()
  qrCodeData.value = data

  // 将数据转为Base64字符串
  const dataStr = JSON.stringify(data)
  const encodedData = btoa(encodeURIComponent(dataStr))

  // 生成二维码图片 (简化版 - 实际项目中使用 QRCode 库)
  // 这里使用 data URL 模拟
  generateQRCodeCanvas(encodedData)

  // 更新过期时间
  const exp = new Date(data.exp)
  expireTime.value = exp.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 生成二维码Canvas (简化实现)
const generateQRCodeCanvas = (data: string) => {
  // #ifdef H5
  const canvas = document.createElement('canvas')
  canvas.width = 200
  canvas.height = 200
  const ctx = canvas.getContext('2d')!

  // 白色背景
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, 200, 200)

  // 绘制简化二维码图案
  ctx.fillStyle = '#000'
  const cellSize = 10
  const cells = 20

  // 使用数据生成图案
  for (let i = 0; i < cells; i++) {
    for (let j = 0; j < cells; j++) {
      const charIndex = (i * cells + j) % data.length
      const shouldFill = data.charCodeAt(charIndex) % 2 === 0
      if (shouldFill) {
        ctx.fillRect(j * cellSize, i * cellSize, cellSize, cellSize)
      }
    }
  }

  // 添加定位图案
  drawPositionPattern(ctx, 20, 20)
  drawPositionPattern(ctx, 140, 20)
  drawPositionPattern(ctx, 20, 140)

  qrCodeImage.value = canvas.toDataURL('image/png')
  // #endif

  // #ifdef MP-WEIXIN
  // 微信小程序使用 wx.previewImage 或第三方二维码库
  qrCodeImage.value = '/static/qrcode-placeholder.png'
  // #endif
}

// 绘制定位图案
const drawPositionPattern = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  // 外框
  ctx.fillRect(x - 2, y - 2, 28, 28)
  // 白色间隔
  ctx.fillStyle = '#fff'
  ctx.fillRect(x, y, 24, 24)
  // 内部黑色
  ctx.fillStyle = '#000'
  ctx.fillRect(x + 4, y + 4, 16, 16)
}

// 切换码类型
const switchType = (type: QRCodeType) => {
  currentType.value = type

  // MODULE类型时默认选择第一个可办理的环节
  if (type === 'MODULE' && !selectedModule.value) {
    const processableIndex = availableModules.value.findIndex(
      m => m.status === 'IN_PROGRESS' || m.status === 'PENDING'
    )
    if (processableIndex !== -1) {
      selectedModuleIndex.value = processableIndex
      selectedModule.value = availableModules.value[processableIndex]
    }
  }

  generateQRImage()
}

// 环节 picker 数据
const moduleNames = computed(() =>
  availableModules.value.map(m => ({
    label: m.status === 'COMPLETED' ? `${m.name}（已办理）` : m.name,
    ...m
  }))
)

// picker 选择环节
const onModulePick = (e: any) => {
  const index = e.detail.value
  const module = availableModules.value[index]
  if (module.status === 'COMPLETED') {
    uni.showToast({ title: '该环节已办理', icon: 'none' })
    return
  }
  selectedModuleIndex.value = index
  selectedModule.value = module
  generateQRImage()
}

// 选择环节
const selectModule = (module: ModuleItem) => {
  if (module.status === 'COMPLETED') {
    uni.showToast({ title: '该环节已办理', icon: 'none' })
    return
  }
  selectedModule.value = module
  generateQRImage()
}

// 获取卡片标题
const getCardTitle = () => {
  const titles: Record<QRCodeType, string> = {
    GENERAL: '通用身份码',
    MODULE: '环节办理码',
    CHECKOUT: '退寝办理码'
  }
  return titles[currentType.value]
}

// 获取卡片副标题
const getCardSubtitle = () => {
  const subtitles: Record<QRCodeType, string> = {
    GENERAL: '供教师查询您的全量办理信息',
    MODULE: '供教师快速办理指定环节',
    CHECKOUT: '供宿管办理退寝使用'
  }
  return subtitles[currentType.value]
}

// 获取类型标签
const getTypeLabel = () => {
  const labels: Record<QRCodeType, string> = {
    GENERAL: '通用查询',
    MODULE: '环节专用',
    CHECKOUT: '退寝专用'
  }
  return labels[currentType.value]
}

// 获取提示标题
const getTipTitle = () => {
  const titles: Record<QRCodeType, string> = {
    GENERAL: '通用码使用说明',
    MODULE: '环节码使用说明',
    CHECKOUT: '退寝码使用说明'
  }
  return titles[currentType.value]
}

// 获取提示文本
const getTipText = () => {
  const texts: Record<QRCodeType, string> = {
    GENERAL: '通用码可查询您的全量办理信息，教师扫描后可查看所有环节状态。每分钟自动刷新，请勿截图。',
    MODULE: '环节码仅用于办理指定环节，生成后请立即向对应负责教师出示。切换环节后需重新生成。',
    CHECKOUT: '退寝码仅用于退寝办理，请在办理退宿时向宿管出示。如寝室信息有误请联系辅导员。'
  }
  return texts[currentType.value]
}

// 刷新二维码
const refreshCode = () => {
  uni.showLoading({ title: '刷新中...' })
  setTimeout(() => {
    generateQRImage()
    uni.hideLoading()
    uni.showToast({ title: '已刷新', icon: 'success' })
  }, 500)
}

// 定时刷新
let refreshTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  // 加载用户信息
  const userInfo = uni.getStorageSync('userInfo')
  if (userInfo) {
    studentInfo.value.name = userInfo.name || '张三'
    studentInfo.value.studentNo = userInfo.studentNo || '2022010001'
    studentInfo.value.dormitory = userInfo.dormitory || 'A区3号楼301室'
  }

  generateQRImage()

  // 每分钟自动刷新
  refreshTimer = setInterval(() => {
    generateQRImage()
  }, 60000)
})

onShow(() => {
  generateQRImage()
})

onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
})
</script>

<style lang="scss" scoped>
.barcode-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #07c160 0%, #f5f5f5 35%);
  padding-bottom: 180rpx;
}

.student-info {
  padding: 32rpx 24rpx;

  .user-info {
    display: flex;
    align-items: center;

    .info {
      .name {
        font-size: 36rpx;
        font-weight: 600;
        color: #fff;
        display: block;
      }

      .dept {
        font-size: 26rpx;
        color: rgba(255, 255, 255, 0.8);
        margin-top: 8rpx;
        display: block;
      }
    }
  }
}

// 码类型切换
.type-tabs {
  display: flex;
  justify-content: center;
  gap: 16rpx;
  margin: 0 32rpx 24rpx;

  .tab-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20rpx 32rpx;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 16rpx;
    border: 2rpx solid transparent;
    transition: all 0.3s;

    &.active {
      background: #fff;
      border-color: #07c160;

      .tab-icon, .tab-text {
        color: #07c160;
      }
    }

    .tab-icon {
      font-size: 40rpx;
      margin-bottom: 8rpx;
    }

    .tab-text {
      font-size: 24rpx;
      color: #fff;
      font-weight: 500;
    }
  }
}

// 二维码卡片
.qr-card {
  background: #fff;
  border-radius: 24rpx;
  margin: 0 32rpx 32rpx;
  padding: 40rpx 32rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);

  .card-header {
    text-align: center;
    margin-bottom: 32rpx;

    .title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
      display: block;
      margin-bottom: 8rpx;
    }

    .subtitle {
      font-size: 24rpx;
      color: #999;
    }
  }

  .qr-container {
    display: flex;
    justify-content: center;
    margin-bottom: 24rpx;

    .qr-wrapper {
      padding: 24rpx;
      background: #f8f8f8;
      border-radius: 16rpx;
      border: 2rpx solid #eee;

      .qr-image {
        width: 360rpx;
        height: 360rpx;
        display: block;
      }
    }

    .qr-placeholder {
      width: 360rpx;
      height: 360rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #f8f8f8;
      border-radius: 16rpx;

      .placeholder-icon {
        font-size: 80rpx;
        margin-bottom: 16rpx;
      }

      .placeholder-text {
        font-size: 28rpx;
        color: #999;
      }
    }
  }

  .code-info {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16rpx;
    margin-bottom: 24rpx;

    .code-type {
      font-size: 24rpx;
      color: #07c160;
      background: rgba(7, 193, 96, 0.1);
      padding: 8rpx 16rpx;
      border-radius: 8rpx;
      font-weight: 500;
    }

    .code-value {
      font-size: 26rpx;
      color: #666;
    }
  }

  .validity {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8rpx;
    font-size: 24rpx;
    color: #ff9900;
    background: rgba(255, 153, 0, 0.1);
    padding: 16rpx 24rpx;
    border-radius: 8rpx;

    .icon {
      font-size: 28rpx;
    }
  }
}

// 环节选择picker
.module-picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;

  .picker-label {
    font-size: 28rpx;
    color: #666;
    font-weight: 500;
  }

  .picker-value {
    display: flex;
    align-items: center;
    gap: 8rpx;
    font-size: 28rpx;
    color: #333;
    padding: 12rpx 24rpx;
    background: #f5f5f5;
    border-radius: 8rpx;

    .picker-arrow {
      font-size: 20rpx;
      color: #999;
    }
  }
}

// 退寝信息
.checkout-info {
  margin: 0 32rpx 32rpx;

  .info-card {
    background: linear-gradient(135deg, #e6f7ff 0%, #f6ffed 100%);
    border-radius: 16rpx;
    padding: 32rpx;

    .info-title {
      font-size: 30rpx;
      font-weight: 600;
      color: #1890ff;
      display: block;
      margin-bottom: 16rpx;
    }

    .info-desc {
      font-size: 26rpx;
      color: #666;
      line-height: 1.5;
      display: block;
      margin-bottom: 24rpx;
    }

    .info-item {
      display: flex;
      align-items: center;

      .label {
        font-size: 26rpx;
        color: #999;
        margin-right: 16rpx;
      }

      .value {
        font-size: 28rpx;
        color: #333;
        font-weight: 500;
      }
    }
  }
}

// 提示信息
.tips {
  margin: 0 32rpx;

  .tip-item {
    display: flex;
    gap: 16rpx;
    padding: 24rpx;
    background: #fff;
    border-radius: 16rpx;

    .tip-icon {
      font-size: 40rpx;
    }

    .tip-content {
      flex: 1;

      .tip-title {
        font-size: 28rpx;
        font-weight: 600;
        color: #333;
        display: block;
        margin-bottom: 8rpx;
      }

      .tip-text {
        font-size: 24rpx;
        color: #666;
        line-height: 1.5;
      }
    }
  }
}

// 底部按钮
.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 16rpx;
  padding: 24rpx 32rpx;
  background: #fff;
  border-top: 1rpx solid #f0f0f0;

  button {
    flex: 1;
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    font-size: 30rpx;
    border: none;
    font-weight: 500;

    &.btn-primary {
      background: #07c160;
      color: #fff;
    }

    &.btn-secondary {
      background: #f5f5f5;
      color: #666;
    }
  }
}
</style>

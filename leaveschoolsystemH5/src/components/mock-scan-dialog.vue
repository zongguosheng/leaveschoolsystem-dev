<template>
  <view class="mock-scan-overlay" v-if="visible" @click.self="close">
    <view class="mock-scan-dialog">
      <view class="dialog-header">
        <text class="dialog-title">模拟扫码 (开发模式)</text>
        <view class="close-btn" @click="close">
          <text class="close-icon">✕</text>
        </view>
      </view>

      <view class="dialog-desc">
        <text class="desc-text">选择模拟的二维码类型，测试扫码办理流程</text>
      </view>

      <view class="scan-type-section">
        <text class="section-label">通用码</text>
        <view
          class="scan-type-item general"
          @click="selectScan('GENERAL')"
        >
          <view class="type-left">
            <text class="type-icon">📱</text>
            <view class="type-info">
              <text class="type-name">学生通用码</text>
              <text class="type-desc">扫码查看学生全部办理进度</text>
            </view>
          </view>
          <text class="arrow">›</text>
        </view>
      </view>

      <view class="scan-type-section">
        <text class="section-label">环节专用码</text>
        <view
          v-for="item in moduleQRCodes"
          :key="item.code"
          class="scan-type-item"
          @click="selectScan('MODULE', item)"
        >
          <view class="type-left">
            <text class="type-icon">{{ item.icon }}</text>
            <view class="type-info">
              <text class="type-name">{{ item.name }}</text>
              <text class="type-desc">{{ item.desc }}</text>
            </view>
          </view>
          <text class="arrow">›</text>
        </view>
      </view>

      <view class="scan-type-section">
        <text class="section-label">退寝码</text>
        <view
          class="scan-type-item checkout"
          @click="selectScan('CHECKOUT')"
        >
          <view class="type-left">
            <text class="type-icon">🏠</text>
            <view class="type-info">
              <text class="type-name">退寝办理码</text>
              <text class="type-desc">扫码直接办理退寝手续</text>
            </view>
          </view>
          <text class="arrow">›</text>
        </view>
      </view>

      <view class="dev-tip">
        <text class="tip-text">仅开发环境显示，生产环境将使用真实扫码</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface ModuleQRItem {
  code: string
  name: string
  desc: string
  icon: string
}

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'select', qrData: Record<string, any>): void
}>()

const moduleQRCodes: ModuleQRItem[] = [
  { code: 'FINANCE', name: '财务清算码', desc: '模拟财务清算环节', icon: '💰' },
  { code: 'LIBRARY', name: '图书归还码', desc: '模拟图书归还环节', icon: '📚' },
  { code: 'DORM_CHECKOUT', name: '退寝办理码', desc: '模拟退寝办理环节', icon: '🏠' },
  { code: 'PARTY', name: '团组织转接码', desc: '模拟团组织转接环节', icon: '🏛️' },
  { code: 'ARCHIVE', name: '档案转接码', desc: '模拟档案转接环节', icon: '📋' },
  { code: 'CERTIFICATE', name: '证书领取码', desc: '模拟证书领取环节', icon: '🎓' },
  { code: 'COMPLETION', name: '离校办结码', desc: '模拟离校办结环节', icon: '✅' }
]

const mockStudentNo = '2022010001'
const mockBatchId = 1

const close = () => {
  emit('close')
}

const selectScan = (type: string, moduleItem?: ModuleQRItem) => {
  const now = Date.now()
  const expire = now + 30 * 60 * 1000 // 30分钟后过期

  const baseData = {
    v: 1,
    t: type,
    s: mockStudentNo,
    b: mockBatchId,
    ts: now,
    exp: expire
  }

  let qrData: Record<string, any> = baseData

  if (type === 'MODULE' && moduleItem) {
    const nodeMap: Record<string, number> = {
      'FINANCE': 3,
      'LIBRARY': 4,
      'DORM_CHECKOUT': 5,
      'PARTY': 6,
      'ARCHIVE': 7,
      'CERTIFICATE': 8,
      'COMPLETION': 9
    }
    qrData = {
      ...baseData,
      m: moduleItem.code,
      n: nodeMap[moduleItem.code] || 10
    }
  }

  if (type === 'CHECKOUT') {
    qrData = {
      ...baseData,
      a: 'checkout'
    }
  }

  emit('select', qrData)
  close()
}
</script>

<style lang="scss" scoped>
.mock-scan-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9999;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.mock-scan-dialog {
  width: 100%;
  max-height: 85vh;
  background: #fff;
  border-radius: 32rpx 32rpx 0 0;
  overflow-y: auto;
  padding-bottom: env(safe-area-inset-bottom);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx 32rpx 16rpx;
  border-bottom: 1rpx solid #f0f0f0;

  .dialog-title {
    font-size: 34rpx;
    font-weight: 600;
    color: #333;
  }

  .close-btn {
    width: 56rpx;
    height: 56rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .close-icon {
      font-size: 36rpx;
      color: #999;
    }
  }
}

.dialog-desc {
  padding: 20rpx 32rpx 8rpx;

  .desc-text {
    font-size: 26rpx;
    color: #999;
  }
}

.scan-type-section {
  padding: 8rpx 32rpx 0;

  .section-label {
    font-size: 24rpx;
    color: #999;
    margin: 16rpx 0 8rpx;
    display: block;
  }
}

.scan-type-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 20rpx;
  background: #f9f9f9;
  border-radius: 12rpx;
  margin-bottom: 12rpx;

  &:active {
    background: #f0f0f0;
  }

  &.general {
    background: rgba(7, 193, 96, 0.06);
  }

  &.checkout {
    background: rgba(24, 144, 255, 0.06);
  }

  .type-left {
    display: flex;
    align-items: center;
    gap: 20rpx;

    .type-icon {
      font-size: 40rpx;
    }

    .type-info {
      .type-name {
        font-size: 30rpx;
        font-weight: 500;
        color: #333;
        display: block;
        margin-bottom: 4rpx;
      }

      .type-desc {
        font-size: 24rpx;
        color: #999;
      }
    }
  }

  .arrow {
    font-size: 36rpx;
    color: #ccc;
  }
}

.dev-tip {
  padding: 24rpx 32rpx 32rpx;
  text-align: center;

  .tip-text {
    font-size: 22rpx;
    color: #ccc;
  }
}
</style>

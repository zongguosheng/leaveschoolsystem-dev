<template>
  <view class="completion-page">
    <!-- 头部 -->
    <view class="header">
      <text class="title">办结单</text>
    </view>

    <!-- 状态卡片 -->
    <view class="status-card card" v-if="completionData">
      <view class="status-icon">
        <text class="icon">🎓</text>
      </view>
      <view class="status-info">
        <text class="status-title">{{ completionData.statusText }}</text>
        <text class="status-desc">{{ completionData.completionNo }}</text>
      </view>
    </view>

    <!-- 办理信息 -->
    <view class="info-card card" v-if="completionData">
      <view class="card-title">办理信息</view>
      <view class="info-list">
        <view class="info-item">
          <text class="label">姓名</text>
          <text class="value">{{ completionData.studentName }}</text>
        </view>
        <view class="info-item">
          <text class="label">学号</text>
          <text class="value">{{ completionData.studentNo }}</text>
        </view>
        <view class="info-item">
          <text class="label">院系</text>
          <text class="value">{{ completionData.department }}</text>
        </view>
        <view class="info-item">
          <text class="label">专业</text>
          <text class="value">{{ completionData.major }}</text>
        </view>
        <view class="info-item">
          <text class="label">办结时间</text>
          <text class="value">{{ completionData.completedAt }}</text>
        </view>
      </view>
    </view>

    <!-- 办理进度 -->
    <view class="progress-card card">
      <view class="card-title">办理进度</view>
      <view class="progress-list">
        <view class="progress-item" :class="{ completed: completionData?.infoConfirmStatus === '已完成' }">
          <view class="item-icon">✓</view>
          <view class="item-content">
            <text class="item-name">信息确认</text>
            <text class="item-status">{{ completionData?.infoConfirmStatus || '已完成' }}</text>
          </view>
        </view>
        <view class="progress-item" :class="{ completed: completionData?.financeStatus === '已完成' }">
          <view class="item-icon">✓</view>
          <view class="item-content">
            <text class="item-name">财务清算</text>
            <text class="item-status">{{ completionData?.financeStatus || '已完成' }}</text>
          </view>
        </view>
        <view class="progress-item" :class="{ completed: completionData?.libraryStatus === '已完成' }">
          <view class="item-icon">✓</view>
          <view class="item-content">
            <text class="item-name">图书馆</text>
            <text class="item-status">{{ completionData?.libraryStatus || '已完成' }}</text>
          </view>
        </view>
        <view class="progress-item" :class="{ completed: completionData?.dormitoryStatus === '已完成' }">
          <view class="item-icon">✓</view>
          <view class="item-content">
            <text class="item-name">退寝办理</text>
            <text class="item-status">{{ completionData?.dormitoryStatus || '已完成' }}</text>
          </view>
        </view>
        <view class="progress-item" :class="{ completed: completionData?.certificateStatus === '已完成' }">
          <view class="item-icon">✓</view>
          <view class="item-content">
            <text class="item-name">证书领取</text>
            <text class="item-status">{{ completionData?.certificateStatus || '已完成' }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 操作按钮 -->
    <view class="action-section" v-if="completionData">
      <button
        class="btn-primary"
        v-if="completionData.status === 'generated'"
        @click="confirmCompletion"
      >
        确认办结单
      </button>
      <button
        class="btn-secondary"
        v-if="completionData.status === 'confirmed' || completionData.status === 'printed'"
        @click="viewPDF"
      >
        查看PDF
      </button>
    </view>

    <!-- 空状态 -->
    <view class="empty-state" v-else>
      <text class="empty-icon">📋</text>
      <text class="empty-text">暂无办结单</text>
      <text class="empty-desc">请先完成所有离校流程</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { studentApi } from '@/api/student'

interface CompletionData {
  id: number
  completionNo: string
  status: string
  statusText: string
  studentName: string
  studentNo: string
  department: string
  major: string
  completedAt: string
  infoConfirmStatus: string
  financeStatus: string
  libraryStatus: string
  dormitoryStatus: string
  certificateStatus: string
  pdfUrl?: string
}

const completionData = ref<CompletionData | null>(null)

onMounted(() => {
  fetchCompletionData()
})

const fetchCompletionData = async () => {
  try {
    const data = await studentApi.getCompletion()
    completionData.value = data as CompletionData
  } catch (error) {
    console.error('获取办结单失败:', error)
    // 使用模拟数据
    completionData.value = {
      id: 1,
      completionNo: '2024060001',
      status: 'confirmed',
      statusText: '已确认',
      studentName: '张三',
      studentNo: '2022010001',
      department: '计算机学院',
      major: '软件工程',
      completedAt: '2024-06-15 14:30:00',
      infoConfirmStatus: '已完成',
      financeStatus: '已完成',
      libraryStatus: '已完成',
      dormitoryStatus: '已完成',
      certificateStatus: '已完成',
      pdfUrl: '/pdf/completion-2024060001.pdf'
    }
  }
}

const confirmCompletion = () => {
  uni.showModal({
    title: '确认办结单',
    content: '请确认所有信息无误，确认后将生成正式办结单。',
    success: (res) => {
      if (res.confirm) {
        uni.showToast({ title: '确认成功', icon: 'success' })
        if (completionData.value) {
          completionData.value.status = 'confirmed'
          completionData.value.statusText = '已确认'
        }
      }
    }
  })
}

const viewPDF = () => {
  if (completionData.value?.pdfUrl) {
    uni.showToast({ title: 'PDF功能开发中', icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.completion-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
}

.header {
  background: linear-gradient(180deg, #07c160 0%, #05b057 100%);
  padding: 40rpx 32rpx 60rpx;

  .title {
    font-size: 36rpx;
    font-weight: 600;
    color: #fff;
  }
}

.status-card {
  display: flex;
  align-items: center;
  padding: 40rpx;
  margin-top: -40rpx;

  .status-icon {
    width: 100rpx;
    height: 100rpx;
    background: linear-gradient(135deg, #07c160 0%, #05b057 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 24rpx;

    .icon {
      font-size: 48rpx;
    }
  }

  .status-info {
    flex: 1;

    .status-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
      margin-bottom: 8rpx;
      display: block;
    }

    .status-desc {
      font-size: 26rpx;
      color: #999;
    }
  }
}

.info-card {
  .card-title {
    font-size: 30rpx;
    font-weight: 600;
    color: #333;
    margin-bottom: 24rpx;
  }

  .info-list {
    .info-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20rpx 0;

      &:not(:last-child) {
        border-bottom: 1rpx solid #f0f0f0;
      }

      .label {
        font-size: 28rpx;
        color: #666;
      }

      .value {
        font-size: 28rpx;
        color: #333;
        font-weight: 500;
      }
    }
  }
}

.progress-card {
  .card-title {
    font-size: 30rpx;
    font-weight: 600;
    color: #333;
    margin-bottom: 24rpx;
  }

  .progress-list {
    .progress-item {
      display: flex;
      align-items: center;
      padding: 24rpx 0;

      &:not(:last-child) {
        border-bottom: 1rpx solid #f0f0f0;
      }

      &.completed {
        .item-icon {
          background: #07c160;
          color: #fff;
        }

        .item-name {
          color: #07c160;
        }
      }

      .item-icon {
        width: 40rpx;
        height: 40rpx;
        background: #e8e8e8;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24rpx;
        color: #999;
        margin-right: 20rpx;
      }

      .item-content {
        flex: 1;
        display: flex;
        justify-content: space-between;
        align-items: center;

        .item-name {
          font-size: 28rpx;
          color: #333;
        }

        .item-status {
          font-size: 24rpx;
          color: #999;
        }
      }
    }
  }
}

.action-section {
  padding: 40rpx 32rpx;

  .btn-primary {
    width: 100%;
    height: 88rpx;
    background: linear-gradient(135deg, #07c160 0%, #05b057 100%);
    color: #fff;
    border-radius: 44rpx;
    font-size: 32rpx;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;

    &:active {
      opacity: 0.9;
    }
  }

  .btn-secondary {
    width: 100%;
    height: 88rpx;
    background: #fff;
    color: #07c160;
    border: 2rpx solid #07c160;
    border-radius: 44rpx;
    font-size: 32rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    &:active {
      background: #f0f0f0;
    }
  }
}

.empty-state {
  padding: 120rpx 32rpx;
  text-align: center;

  .empty-icon {
    font-size: 80rpx;
    margin-bottom: 24rpx;
    display: block;
  }

  .empty-text {
    font-size: 32rpx;
    color: #333;
    margin-bottom: 16rpx;
    display: block;
  }

  .empty-desc {
    font-size: 26rpx;
    color: #999;
  }
}

.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}
</style>

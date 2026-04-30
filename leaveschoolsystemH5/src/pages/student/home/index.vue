<template>
  <view class="student-home">
    <!-- Banner -->
    <view class="banner">
      <view class="banner-content">
        <text class="banner-title">青春不说再见</text>
        <text class="banner-subtitle">愿此去前程似锦，再相逢依旧如故</text>
        <view class="banner-decoration">
          <text class="deco-item">🎓</text>
          <text class="deco-item">✨</text>
          <text class="deco-item">🌸</text>
        </view>
      </view>
      <view class="banner-wave">
        <view class="wave wave1"></view>
        <view class="wave wave2"></view>
      </view>
    </view>

    <!-- 头部 -->
    <view class="header">
      <view class="user-info">
        <image class="avatar" :src="userInfo?.avatar || '/static/avatar-default.png'" />
        <view class="info">
          <text class="name">{{ userInfo?.name || '同学' }}</text>
          <text class="dept">{{ userInfo?.department || '计算机学院' }}</text>
        </view>
      </view>
      <view class="barcode-btn" @click="showQRCode">
        <van-icon name="coupon-o" size="36rpx" color="#07c160" />
      </view>
    </view>

    <!-- 离校办理卡片 -->
    <view class="process-card card" v-if="processData">
      <view class="card-header">
        <view class="title-section">
          <text class="title">离校办理</text>
          <text class="subtitle">{{ processData.processName }}</text>
        </view>
        <view class="status-tag" :class="getStatusClass(processData.overallStatus)">
          {{ processData.overallStatusText }}
        </view>
      </view>

      <view class="progress-section">
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: processData.progress + '%' }"></view>
        </view>
        <view class="progress-text">
          <text>已完成 {{ processData.completedNodes }}/{{ processData.totalNodes }} 项</text>
          <text class="percent">{{ processData.progress }}%</text>
        </view>
      </view>

      <view class="current-group" v-if="processData.currentGroup">
        <text class="group-title">当前阶段：{{ processData.currentGroup.name }}</text>
        <view class="nodes-list">
          <view
            v-for="node in processData.currentGroup.nodes"
            :key="node.nodeId"
            class="node-item"
            :class="node.status"
            @click="handleNodeClick(node)"
          >
            <view class="node-icon-wrap">
              <text class="node-icon">{{ getNodeIcon(node.name) }}</text>
            </view>
            <text class="node-name">{{ node.name }}</text>
            <text class="node-status" :class="node.status">{{ node.statusText }}</text>
          </view>
        </view>
      </view>

      <view class="action-section">
        <button class="btn-primary" @click="goToProcess">
          {{ processData.progress === 100 ? '查看详情' : '继续办理' }}
        </button>
      </view>
    </view>

    <!-- 服务网格 -->
    <view class="service-grid card">
      <view class="grid-title">快捷服务</view>
      <view class="grid-content">
        <view class="service-item" @click="goToChatbot">
          <view class="service-icon" style="background: #e6f7ff;">
            <text class="icon">🤖</text>
          </view>
          <text class="service-name">离校小助手</text>
        </view>
        <view class="service-item" @click="goToCheckout">
          <view class="service-icon" style="background: #f6ffed;">
            <text class="icon">🏠</text>
          </view>
          <text class="service-name">退寝服务</text>
        </view>
        <view class="service-item" @click="goToCompletion">
          <view class="service-icon" style="background: #fff7e6;">
            <text class="icon">📋</text>
          </view>
          <text class="service-name">办结单</text>
        </view>
        <view class="service-item" @click="showQRCode">
          <view class="service-icon" style="background: #f9f0ff;">
            <text class="icon">📱</text>
          </view>
          <text class="service-name">身份码</text>
        </view>
      </view>
    </view>

    <!-- 通知公告 -->
    <view class="notice-card card">
      <view class="card-header">
        <text class="title">📢 通知公告</text>
        <text class="more" @click="showMoreNotice">更多 ></text>
      </view>
      <view class="notice-list">
        <view class="notice-item" v-for="(notice, index) in notices" :key="index">
          <text class="notice-dot"></text>
          <text class="notice-text">{{ notice.title }}</text>
          <text class="notice-time">{{ notice.time }}</text>
        </view>
      </view>
    </view>

    <StudentTabBar current="home" />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { useProcessStore } from '@/stores/process'
import StudentTabBar from '@/components/student-tabbar.vue'

const userStore = useUserStore()
const processStore = useProcessStore()

const userInfo = ref(userStore.userInfo)
const processData = ref(processStore.processData)

const notices = ref([
  { title: '2024届毕业生离校办理通知', time: '04-20' },
  { title: '图书馆图书归还截止日期提醒', time: '04-18' },
  { title: '财务处欠费清缴通知', time: '04-15' }
])

onMounted(() => {
  userStore.loadFromStorage()
  userInfo.value = userStore.userInfo
  processStore.fetchProcessData().then(() => {
    processData.value = processStore.processData
  })
})

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    'not_started': 'info',
    'in_progress': 'warning',
    'completed': 'success'
  }
  return map[status] || 'info'
}

const getNodeIcon = (name: string) => {
  const icons: Record<string, string> = {
    '信息确认': '✏️',
    '财务清算': '💰',
    '图书归还': '📚',
    '宿舍退宿': '🏠',
    '离校办结': '🎓'
  }
  return icons[name] || '📋'
}

const handleNodeClick = (node: any) => {
  uni.navigateTo({
    url: `/pages/student/process/index?nodeId=${node.nodeId}`
  })
}

const goToProcess = () => {
  uni.navigateTo({
    url: '/pages/student/process/index'
  })
}

const goToChatbot = () => {
  uni.navigateTo({
    url: '/pages/student/chatbot/index'
  })
}

const goToCheckout = () => {
  uni.navigateTo({
    url: '/pages/student/checkout/index'
  })
}

const goToCompletion = () => {
  uni.navigateTo({
    url: '/pages/student/process/index?tab=completion'
  })
}

const showMoreNotice = () => {
  uni.showToast({ title: '更多公告', icon: 'none' })
}

const showQRCode = () => {
  uni.navigateTo({
    url: '/pages/student/home/barcode'
  })
}
</script>

<style lang="scss" scoped>
.student-home {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
}

.header {
  background: #fff;
  border-radius: 16rpx;
  margin: 24rpx;
  padding: 32rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .user-info {
    display: flex;
    align-items: center;

    .avatar {
      width: 96rpx;
      height: 96rpx;
      border-radius: 50%;
      border: 4rpx solid #f0f0f0;
    }

    .info {
      margin-left: 24rpx;

      .name {
        font-size: 36rpx;
        font-weight: 600;
        color: #333;
      }

      .dept {
        font-size: 26rpx;
        color: #999;
        margin-top: 8rpx;
      }
    }
  }

  .barcode-btn {
    width: 72rpx;
    height: 72rpx;
    background: #f0f0f0;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;

    .icon {
      font-size: 36rpx;
    }
  }
}

.banner {
  margin: 24rpx;
  height: 260rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
  border-radius: 24rpx;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;

  .banner-content {
    text-align: center;
    z-index: 2;
    padding: 32rpx;

    .banner-title {
      font-size: 44rpx;
      font-weight: 700;
      color: #fff;
      display: block;
      margin-bottom: 12rpx;
      text-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.2);
      letter-spacing: 4rpx;
    }

    .banner-subtitle {
      font-size: 24rpx;
      color: rgba(255, 255, 255, 0.9);
      display: block;
      margin-bottom: 20rpx;
    }

    .banner-decoration {
      display: flex;
      justify-content: center;
      gap: 24rpx;

      .deco-item {
        font-size: 32rpx;
        animation: float 3s ease-in-out infinite;

        &:nth-child(2) {
          animation-delay: 0.5s;
        }

        &:nth-child(3) {
          animation-delay: 1s;
        }
      }
    }
  }

  .banner-wave {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 60rpx;

    .wave {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 200%;
      height: 60rpx;
      background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 120' preserveAspectRatio='none'%3E%3Cpath d='M0,60 C150,120 350,0 600,60 C850,120 1050,0 1200,60 L1200,120 L0,120 Z' fill='rgba(255,255,255,0.1)'/%3E%3C/svg%3E") repeat-x;
      background-size: 50% 100%;
      animation: wave 8s linear infinite;

      &.wave2 {
        bottom: 10rpx;
        opacity: 0.5;
        animation: wave 10s linear infinite reverse;
      }
    }
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10rpx);
  }
}

@keyframes wave {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-50%);
  }
}

.process-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 32rpx;

    .title-section {
      .title {
        font-size: 32rpx;
        font-weight: 600;
        color: #333;
      }

      .subtitle {
        font-size: 24rpx;
        color: #999;
        margin-top: 8rpx;
      }
    }

    .status-tag {
      padding: 8rpx 20rpx;
      border-radius: 8rpx;
      font-size: 24rpx;

      &.success {
        background: rgba(7, 193, 96, 0.1);
        color: #07c160;
      }

      &.warning {
        background: rgba(255, 153, 0, 0.1);
        color: #ff9900;
      }

      &.info {
        background: rgba(0, 0, 0, 0.05);
        color: #666;
      }
    }
  }

  .progress-section {
    margin-bottom: 32rpx;

    .progress-bar {
      height: 12rpx;
      background: #e8e8e8;
      border-radius: 6rpx;
      overflow: hidden;

      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #07c160 0%, #05b057 100%);
        border-radius: 6rpx;
        transition: width 0.3s ease;
      }
    }

    .progress-text {
      display: flex;
      justify-content: space-between;
      margin-top: 16rpx;
      font-size: 24rpx;
      color: #666;

      .percent {
        color: #07c160;
        font-weight: 600;
      }
    }
  }

  .current-group {
    background: #f8f8f8;
    border-radius: 16rpx;
    padding: 24rpx;
    margin-bottom: 32rpx;

    .group-title {
      font-size: 26rpx;
      color: #666;
      margin-bottom: 20rpx;
    }

    .nodes-list {
      display: flex;
      gap: 24rpx;

      .node-item {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 20rpx;
        background: #fff;
        border-radius: 12rpx;

        &.completed {
          .node-status {
            color: #07c160;
          }
        }

        &.processing {
          border: 2rpx solid #07c160;

          .node-status {
            color: #ff9900;
          }
        }

        &.pending {
          opacity: 0.7;

          .node-status {
            color: #999;
          }
        }

        .node-icon-wrap {
          width: 72rpx;
          height: 72rpx;
          background: #f0f0f0;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 12rpx;

          .node-icon {
            font-size: 36rpx;
          }
        }

        .node-name {
          font-size: 24rpx;
          color: #333;
          margin-bottom: 8rpx;
        }

        .node-status {
          font-size: 20rpx;
        }
      }
    }
  }

  .action-section {
    .btn-primary {
      width: 100%;
    }
  }
}

.service-grid {
  .grid-title {
    font-size: 30rpx;
    font-weight: 600;
    color: #333;
    margin-bottom: 24rpx;
  }

  .grid-content {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 24rpx;

    .service-item {
      display: flex;
      flex-direction: column;
      align-items: center;

      .service-icon {
        width: 100rpx;
        height: 100rpx;
        border-radius: 24rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 16rpx;

        .icon {
          font-size: 48rpx;
        }
      }

      .service-name {
        font-size: 24rpx;
        color: #333;
      }
    }
  }
}

.notice-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20rpx;

    .title {
      font-size: 30rpx;
      font-weight: 600;
      color: #333;
    }

    .more {
      font-size: 24rpx;
      color: #999;
    }
  }

  .notice-list {
    .notice-item {
      display: flex;
      align-items: center;
      padding: 16rpx 0;

      &:not(:last-child) {
        border-bottom: 1rpx solid #f0f0f0;
      }

      .notice-dot {
        width: 16rpx;
        height: 16rpx;
        background: #ff4d4f;
        border-radius: 50%;
        margin-right: 16rpx;
      }

      .notice-text {
        flex: 1;
        font-size: 28rpx;
        color: #333;
      }

      .notice-time {
        font-size: 24rpx;
        color: #999;
      }
    }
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

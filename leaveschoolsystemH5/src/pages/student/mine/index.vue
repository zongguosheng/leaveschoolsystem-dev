<template>
  <view class="student-mine">
    <!-- 头部 -->
    <view class="header">
      <view class="user-card">
        <image class="avatar" :src="userInfo?.avatar || '/static/avatar-default.png'" />
        <view class="user-info">
          <text class="name">{{ userInfo?.name || '同学' }}</text>
          <text class="student-no">学号：{{ userInfo?.username || '2022010001' }}</text>
          <text class="dept">{{ userInfo?.department || '计算机学院·软件工程' }}</text>
        </view>
        <view class="edit-btn" @click="editProfile">
          <text class="icon">✏️</text>
        </view>
      </view>
    </view>

    <!-- 办理状态 -->
    <view class="status-card card">
      <view class="status-header">
        <text class="title">离校办理状态</text>
        <text class="status-tag" :class="getStatusClass">{{ statusText }}</text>
      </view>
      <view class="progress-section">
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: progress + '%' }"></view>
        </view>
        <text class="progress-text">已完成 {{ completed }}/{{ total }} 项</text>
      </view>
    </view>

    <!-- 功能列表 -->
    <view class="menu-card card">
      <view class="menu-group">
        <view class="menu-item" @click="goToProcess">
          <view class="menu-icon" style="background: #e6f7ff;">📋</view>
          <text class="menu-name">离校办理</text>
          <text class="menu-arrow">></text>
        </view>
        <view class="menu-item" @click="goToCheckout">
          <view class="menu-icon" style="background: #f6ffed;">🏠</view>
          <text class="menu-name">退寝服务</text>
          <text class="menu-arrow">></text>
        </view>
        <view class="menu-item" @click="goToCompletion">
          <view class="menu-icon" style="background: #fff7e6;">🎓</view>
          <text class="menu-name">办结单</text>
          <text class="menu-arrow">></text>
        </view>
      </view>
    </view>

    <!-- 设置 -->
    <view class="menu-card card">
      <view class="menu-group">
        <view class="menu-item" @click="showQRCode">
          <view class="menu-icon" style="background: #f9f0ff;">📱</view>
          <text class="menu-name">我的身份码</text>
          <text class="menu-arrow">></text>
        </view>
        <view class="menu-item" @click="goToSettings">
          <view class="menu-icon" style="background: #f0f0f0;">⚙️</view>
          <text class="menu-name">设置</text>
          <text class="menu-arrow">></text>
        </view>
        <view class="menu-item" @click="goToHelp">
          <view class="menu-icon" style="background: #e6f7ff;">❓</view>
          <text class="menu-name">帮助与反馈</text>
          <text class="menu-arrow">></text>
        </view>
        <view class="menu-item" @click="goToAbout">
          <view class="menu-icon" style="background: #fff7e6;">ℹ️</view>
          <text class="menu-name">关于</text>
          <text class="menu-arrow">></text>
        </view>
      </view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-section">
      <button class="btn-logout" @click="handleLogout">退出登录</button>
    </view>

    <StudentTabBar current="mine" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import StudentTabBar from '@/components/student-tabbar.vue'

const userStore = useUserStore()
const userInfo = ref(userStore.userInfo)

const progress = ref(60)
const completed = ref(6)
const total = ref(10)
const status = ref('in_progress')

const getStatusClass = computed(() => {
  const map: Record<string, string> = {
    'not_started': 'info',
    'in_progress': 'warning',
    'completed': 'success'
  }
  return map[status.value] || 'info'
})

const statusText = computed(() => {
  const map: Record<string, string> = {
    'not_started': '未开始',
    'in_progress': '办理中',
    'completed': '已完成'
  }
  return map[status.value] || '办理中'
})

onMounted(() => {
  userStore.loadFromStorage()
  userInfo.value = userStore.userInfo
})

const editProfile = () => {
  uni.showToast({ title: '编辑资料', icon: 'none' })
}

const goToProcess = () => {
  uni.navigateTo({ url: '/pages/student/process/index' })
}

const goToCheckout = () => {
  uni.navigateTo({ url: '/pages/student/checkout/index' })
}

const goToCompletion = () => {
  uni.navigateTo({ url: '/pages/student/completion/index' })
}

const showQRCode = () => {
  uni.showToast({ title: '身份码功能开发中', icon: 'none' })
}

const goToSettings = () => {
  uni.showToast({ title: '设置页面开发中', icon: 'none' })
}

const goToHelp = () => {
  uni.navigateTo({ url: '/pages/student/chatbot/index' })
}

const goToAbout = () => {
  uni.showModal({
    title: '关于',
    content: '离校管理系统 v1.0.0\n智慧离校，一站式服务',
    showCancel: false
  })
}

const handleLogout = () => {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.student-mine {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
}

.header {
  background: linear-gradient(180deg, #07c160 0%, #05b057 100%);
  padding: 60rpx 32rpx;

  .user-card {
    display: flex;
    align-items: center;
    position: relative;

    .avatar {
      width: 120rpx;
      height: 120rpx;
      border-radius: 50%;
      border: 4rpx solid rgba(255, 255, 255, 0.3);
    }

    .user-info {
      flex: 1;
      margin-left: 24rpx;

      .name {
        font-size: 40rpx;
        font-weight: 600;
        color: #fff;
        margin-bottom: 8rpx;
      }

      .student-no {
        font-size: 26rpx;
        color: rgba(255, 255, 255, 0.9);
        margin-bottom: 4rpx;
      }

      .dept {
        font-size: 24rpx;
        color: rgba(255, 255, 255, 0.7);
      }
    }

    .edit-btn {
      width: 64rpx;
      height: 64rpx;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      .icon {
        font-size: 28rpx;
      }
    }
  }
}

.status-card {
  .status-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24rpx;

    .title {
      font-size: 30rpx;
      font-weight: 600;
      color: #333;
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
    .progress-bar {
      height: 12rpx;
      background: #e8e8e8;
      border-radius: 6rpx;
      overflow: hidden;
      margin-bottom: 16rpx;

      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #07c160 0%, #05b057 100%);
        border-radius: 6rpx;
        transition: width 0.3s ease;
      }
    }

    .progress-text {
      font-size: 26rpx;
      color: #666;
    }
  }
}

.menu-card {
  .menu-group {
    .menu-item {
      display: flex;
      align-items: center;
      padding: 24rpx 0;

      &:not(:last-child) {
        border-bottom: 1rpx solid #f0f0f0;
      }

      .menu-icon {
        width: 56rpx;
        height: 56rpx;
        border-radius: 12rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32rpx;
        margin-right: 24rpx;
      }

      .menu-name {
        flex: 1;
        font-size: 30rpx;
        color: #333;
      }

      .menu-arrow {
        font-size: 28rpx;
        color: #ccc;
      }
    }
  }
}

.logout-section {
  margin: 48rpx 32rpx;

  .btn-logout {
    width: 100%;
    height: 88rpx;
    background: #fff;
    color: #ff4d4f;
    border-radius: 44rpx;
    font-size: 32rpx;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;

    &:active {
      background: #f5f5f5;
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

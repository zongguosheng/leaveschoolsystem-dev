<template>
  <view class="teacher-mine">
    <!-- 头部 -->
    <view class="header">
      <view class="user-card">
        <image class="avatar" :src="userInfo?.avatar || '/static/avatar-default.png'" />
        <view class="user-info">
          <text class="name">{{ userInfo?.name || '老师' }}</text>
          <text class="teacher-no">工号：{{ userInfo?.username || '' }}</text>
          <text class="dept">{{ userInfo?.department || '' }} · {{ roleText }}</text>
        </view>
      </view>
    </view>

    <!-- 设置菜单 -->
    <view class="menu-card card">
      <view class="menu-item" @click="goToSettings">
        <view class="menu-icon">⚙️</view>
        <text class="menu-name">设置</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToHelp">
        <view class="menu-icon">❓</view>
        <text class="menu-name">帮助</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToAbout">
        <view class="menu-icon">ℹ️</view>
        <text class="menu-name">关于</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-section">
      <button class="btn-logout" @click="handleLogout">退出登录</button>
    </view>

    <TeacherTabBar current="mine" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import TeacherTabBar from '@/components/teacher-tabbar.vue'

const userStore = useUserStore()
const userInfo = ref(userStore.userInfo)

const roleText = computed(() => {
  const role = userInfo.value?.role
  if (role === 'admin') return '管理员'
  return '教师'
})

onMounted(() => {
  userStore.loadFromStorage()
  userInfo.value = userStore.userInfo
})

const goToSettings = () => {
  uni.showToast({ title: '设置页面开发中', icon: 'none' })
}

const goToHelp = () => {
  uni.showToast({ title: '帮助页面开发中', icon: 'none' })
}

const goToAbout = () => {
  uni.showModal({
    title: '关于',
    content: '离校管理系统教师端 v1.0.0',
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
.teacher-mine {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

.header {
  background: linear-gradient(180deg, #07c160 0%, #05b057 100%);
  padding: 80rpx 32rpx 48rpx;

  .user-card {
    display: flex;
    align-items: center;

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

      .teacher-no {
        font-size: 26rpx;
        color: rgba(255, 255, 255, 0.9);
        margin-bottom: 4rpx;
        display: block;
      }

      .dept {
        font-size: 24rpx;
        color: rgba(255, 255, 255, 0.7);
      }
    }
  }
}

.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 0 32rpx;
  margin: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.menu-card {
  .menu-item {
    display: flex;
    align-items: center;
    padding: 28rpx 0;
    border-bottom: 1rpx solid #f5f5f5;

    &:last-child { border-bottom: none; }

    .menu-icon {
      font-size: 36rpx;
      margin-right: 20rpx;
    }

    .menu-name {
      flex: 1;
      font-size: 30rpx;
      color: #333;
    }

    .menu-arrow {
      font-size: 32rpx;
      color: #ccc;
    }
  }
}

.logout-section {
  margin: 48rpx 32rpx;

  .btn-logout {
    width: 100%;
    height: 88rpx;
    background: #fff;
    color: #ee0a24;
    border-radius: 44rpx;
    font-size: 32rpx;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;

    &:active { background: #f5f5f5; }
  }
}
</style>

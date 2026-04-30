<template>
  <view class="role-select-page">
    <view class="header">
      <text class="title">选择角色</text>
      <text class="subtitle">请选择您的身份进入系统</text>
    </view>

    <view class="role-list">
      <view class="role-card" @click="selectRole('student')">
        <text class="role-icon">👨‍🎓</text>
        <view class="role-info">
          <text class="role-name">学生</text>
          <text class="role-desc">办理离校手续、查看办理进度</text>
        </view>
        <text class="arrow">›</text>
      </view>

      <view class="role-card" @click="selectRole('teacher')">
        <text class="role-icon">👨‍🏫</text>
        <view class="role-info">
          <text class="role-name">教师</text>
          <text class="role-desc">审核离校申请、管理学生信息</text>
        </view>
        <text class="arrow">›</text>
      </view>
    </view>

    <view class="footer">
      <text class="tip">离校管理系统</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const selectRole = (role: 'student' | 'teacher') => {
  // 存储角色到本地存储
  uni.setStorageSync('selectedRole', role)

  // 根据角色跳转
  if (role === 'student') {
    uni.switchTab({ url: '/pages/student/home/index' })
  } else if (role === 'teacher') {
    uni.switchTab({ url: '/pages/teacher/home/index' })
  }
}
</script>

<style lang="scss" scoped>
.role-select-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 60rpx 40rpx;
}

.header {
  text-align: center;
  margin-bottom: 60rpx;

  .title {
    display: block;
    font-size: 48rpx;
    font-weight: 600;
    color: #333;
    margin-bottom: 16rpx;
  }

  .subtitle {
    font-size: 28rpx;
    color: #999;
  }
}

.role-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.role-card {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 24rpx;
  padding: 48rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);

  &:active {
    background: #f9f9f9;
  }

  .role-icon {
    font-size: 64rpx;
    margin-right: 32rpx;
  }

  .role-info {
    flex: 1;

    .role-name {
      display: block;
      font-size: 36rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 8rpx;
    }

    .role-desc {
      display: block;
      font-size: 26rpx;
      color: #999;
    }
  }

  .arrow {
    font-size: 48rpx;
    color: #ccc;
  }
}

.footer {
  margin-top: 80rpx;
  text-align: center;

  .tip {
    font-size: 24rpx;
    color: #ccc;
  }
}
</style>

<template>
  <view class="student-checkout">
    <view class="page-header">
      <text class="title">退寝服务</text>
    </view>

    <!-- 寝室信息卡片 -->
    <view class="room-card card">
      <view class="card-header">
        <text class="title">我的寝室</text>
        <text class="status-tag success">正常</text>
      </view>
      <view class="room-info">
        <view class="info-row">
          <text class="label">楼栋</text>
          <text class="value">A区3号楼</text>
        </view>
        <view class="info-row">
          <text class="label">房间</text>
          <text class="value">301室</text>
        </view>
        <view class="info-row">
          <text class="label">床位</text>
          <text class="value">1号床</text>
        </view>
        <view class="info-row">
          <text class="label">宿管</text>
          <text class="value">王阿姨 138****8888</text>
        </view>
      </view>
    </view>

    <!-- 退寝状态 -->
    <view class="status-card card">
      <view class="card-header">
        <text class="title">退寝状态</text>
      </view>
      <view class="status-timeline">
        <view class="timeline-item completed">
          <view class="dot"></view>
          <view class="content">
            <text class="text">申请退寝</text>
            <text class="time">2024-06-15 10:30</text>
          </view>
        </view>
        <view class="timeline-item completed">
          <view class="dot"></view>
          <view class="content">
            <text class="text">物品清点</text>
            <text class="time">2024-06-15 11:00</text>
          </view>
        </view>
        <view class="timeline-item active">
          <view class="dot"></view>
          <view class="content">
            <text class="text">等待宿管确认</text>
            <text class="time">进行中</text>
          </view>
        </view>
        <view class="timeline-item">
          <view class="dot"></view>
          <view class="content">
            <text class="text">退寝完成</text>
            <text class="time">待完成</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 室友进度 -->
    <view class="roommates-card card">
      <view class="card-header">
        <text class="title">室友退寝进度</text>
      </view>
      <view class="roommate-list">
        <view class="roommate-item">
          <view class="avatar-wrap">
            <text class="avatar">👤</text>
          </view>
          <view class="info">
            <text class="name">张三</text>
            <text class="bed">1号床</text>
          </view>
          <text class="status completed">已退寝</text>
        </view>
        <view class="roommate-item">
          <view class="avatar-wrap">
            <text class="avatar">👤</text>
          </view>
          <view class="info">
            <text class="name">李四</text>
            <text class="bed">2号床</text>
          </view>
          <text class="status processing">办理中</text>
        </view>
        <view class="roommate-item">
          <view class="avatar-wrap">
            <text class="avatar">👤</text>
          </view>
          <view class="info">
            <text class="name">王五</text>
            <text class="bed">3号床</text>
          </view>
          <text class="status pending">未办理</text>
        </view>
      </view>
    </view>

    <!-- 关联服务 -->
    <view class="services-card card">
      <view class="card-header">
        <text class="title">关联服务</text>
      </view>
      <view class="service-list">
        <view class="service-item" @click="goToRepair">
          <text class="icon">🔧</text>
          <text class="name">后勤报修</text>
          <text class="arrow">></text>
        </view>
        <view class="service-item" @click="contactManager">
          <text class="icon">📞</text>
          <text class="name">联系宿管</text>
          <text class="arrow">></text>
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <view class="action-bar">
      <button class="btn-primary" @click="applyCheckout">
        申请退寝
      </button>
    </view>

    <StudentTabBar current="checkout" />
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import StudentTabBar from '@/components/student-tabbar.vue'

let isFromProcess = false

onShow(() => {
  // 检查是否从流程页面来
  isFromProcess = uni.getStorageSync('fromProcess') || false
  if (isFromProcess) {
    uni.removeStorageSync('fromProcess')
  }
})

const goToRepair = () => {
  uni.showToast({ title: '跳转后勤报修', icon: 'none' })
}

const contactManager = () => {
  uni.makePhoneCall({
    phoneNumber: '13888888888'
  })
}

const applyCheckout = () => {
  uni.showModal({
    title: '申请退寝',
    content: '确定申请退寝吗？申请后请联系宿管进行确认。',
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '提交中...' })
        setTimeout(() => {
          uni.hideLoading()
          uni.showToast({ title: '申请已提交', icon: 'success' })
          // 如果是从流程页面来的，设置完成标记并跳回流程页面
          if (isFromProcess) {
            uni.setStorageSync('checkoutCompleted', true)
            setTimeout(() => {
              uni.switchTab({ url: '/pages/student/process/index' })
            }, 1500)
          }
        }, 800)
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.student-checkout {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 140rpx;
}

.page-header {
  padding: 32rpx;
  background: #fff;

  .title {
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
  }
}

.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);

  .card-header {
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
    }
  }
}

.room-card {
  .room-info {
    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16rpx 0;
      border-bottom: 1rpx solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .label {
        font-size: 28rpx;
        color: #999;
      }

      .value {
        font-size: 28rpx;
        color: #333;
      }
    }
  }
}

.status-card {
  .status-timeline {
    padding-left: 20rpx;

    .timeline-item {
      position: relative;
      padding-left: 40rpx;
      padding-bottom: 40rpx;

      &:last-child {
        padding-bottom: 0;
      }

      &::before {
        content: '';
        position: absolute;
        left: 8rpx;
        top: 16rpx;
        bottom: -16rpx;
        width: 2rpx;
        background: #e8e8e8;
      }

      &.completed::before,
      &.active::before {
        background: #07c160;
      }

      &:last-child::before {
        display: none;
      }

      .dot {
        position: absolute;
        left: 0;
        top: 8rpx;
        width: 16rpx;
        height: 16rpx;
        border-radius: 50%;
        background: #e8e8e8;
        border: 4rpx solid #fff;
        box-shadow: 0 0 0 2rpx #e8e8e8;
      }

      &.completed .dot {
        background: #07c160;
        box-shadow: 0 0 0 2rpx #07c160;
      }

      &.active .dot {
        background: #ff9900;
        box-shadow: 0 0 0 2rpx #ff9900;
      }

      .content {
        .text {
          font-size: 30rpx;
          color: #333;
        }

        .time {
          font-size: 24rpx;
          color: #999;
          margin-top: 8rpx;
        }
      }
    }
  }
}

.roommates-card {
  .roommate-list {
    .roommate-item {
      display: flex;
      align-items: center;
      padding: 20rpx 0;
      border-bottom: 1rpx solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .avatar-wrap {
        width: 72rpx;
        height: 72rpx;
        background: #f0f0f0;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;

        .avatar {
          font-size: 40rpx;
        }
      }

      .info {
        flex: 1;
        margin-left: 20rpx;

        .name {
          font-size: 30rpx;
          color: #333;
        }

        .bed {
          font-size: 24rpx;
          color: #999;
          margin-top: 4rpx;
        }
      }

      .status {
        font-size: 24rpx;
        padding: 8rpx 16rpx;
        border-radius: 8rpx;

        &.completed {
          background: rgba(7, 193, 96, 0.1);
          color: #07c160;
        }

        &.processing {
          background: rgba(255, 153, 0, 0.1);
          color: #ff9900;
        }

        &.pending {
          background: rgba(0, 0, 0, 0.05);
          color: #999;
        }
      }
    }
  }
}

.services-card {
  .service-list {
    .service-item {
      display: flex;
      align-items: center;
      padding: 24rpx 0;
      border-bottom: 1rpx solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .icon {
        font-size: 40rpx;
        margin-right: 20rpx;
      }

      .name {
        flex: 1;
        font-size: 30rpx;
        color: #333;
      }

      .arrow {
        font-size: 28rpx;
        color: #ccc;
      }
    }
  }
}

.action-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 100rpx;
  padding: 24rpx 32rpx;
  background: #fff;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.05);

  .btn-primary {
    width: 100%;
  }
}
</style>

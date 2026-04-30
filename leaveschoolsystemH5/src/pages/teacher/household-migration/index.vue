<template>
  <view class="household-migration">
    <!-- 页面标题 -->
    <view class="page-header">
      <view class="nav-back" @click="goBack">
        <text class="icon">‹</text>
      </view>
      <text class="title">户口迁移</text>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 学生信息卡片 -->
    <view class="student-card">
      <view class="student-header">
        <text class="name">张同学</text>
        <view class="more-info" @click="showMoreInfo">
          <text>更多信息</text>
          <text class="arrow">›</text>
        </view>
      </view>
      <view class="info-list">
        <view class="info-item">
          <text class="label">学号：</text>
          <text class="value">2021318</text>
        </view>
        <view class="info-item">
          <text class="label">性别：</text>
          <text class="value">女</text>
        </view>
        <view class="info-item">
          <text class="label">身份证号：</text>
          <text class="value">510522******68</text>
        </view>
        <view class="info-item">
          <text class="label">班级：</text>
          <text class="value">2021级大数据分析专业01班</text>
        </view>
      </view>
    </view>

    <!-- 办理流程 -->
    <view class="process-card">
      <view class="process-row">
        <view class="process-node completed">
          <view class="node-circle">✓</view>
          <text class="node-name">学分达标</text>
        </view>
        <view class="process-node completed">
          <view class="node-circle">✓</view>
          <text class="node-name">图书归还</text>
        </view>
        <view class="process-node completed">
          <view class="node-circle">✓</view>
          <text class="node-name">财务结清</text>
        </view>
        <view class="process-node completed">
          <view class="node-circle">✓</view>
          <text class="node-name">退寝办理</text>
        </view>
      </view>
      <view class="process-dash"></view>
      <view class="process-row">
        <view class="process-node">
          <view class="node-circle"></view>
          <text class="node-name">离校办结单</text>
        </view>
        <view class="process-node active">
          <view class="node-circle"></view>
          <text class="node-name active">户口迁移</text>
        </view>
        <view class="process-node completed">
          <view class="node-circle">✓</view>
          <text class="node-name">团组织关系</text>
        </view>
        <view class="process-node completed">
          <view class="node-circle">✓</view>
          <text class="node-name">后勤报修</text>
        </view>
      </view>
      <view class="process-row">
        <view class="process-node">
          <view class="node-circle"></view>
          <text class="node-name">领取毕业照</text>
        </view>
      </view>
    </view>

    <!-- 当前步骤卡片 -->
    <view class="step-card">
      <view class="step-header">
        <text class="step-name">户口迁移</text>
      </view>
      <view class="step-number">STEP7</view>
      <view class="step-tip">
        <text>底部提示语，与学生用户端一致</text>
      </view>
    </view>

    <!-- 确认按钮 -->
    <view class="action-section">
      <button class="btn-confirm" @click="confirmComplete">确认完成</button>
    </view>
  </view>
</template>

<script setup lang="ts">
const goBack = () => {
  uni.navigateBack()
}

const showMoreInfo = () => {
  uni.showToast({ title: '更多信息', icon: 'none' })
}

const confirmComplete = () => {
  uni.showModal({
    title: '确认完成',
    content: '确定户口迁移已完成吗？',
    success: (res) => {
      if (res.confirm) {
        uni.showToast({ title: '已确认完成', icon: 'success' })
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.household-migration {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
}

.page-header {
  background: #fff;
  padding: 32rpx 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .nav-back,
  .nav-placeholder {
    width: 80rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .icon {
      font-size: 60rpx;
      color: #333;
      font-weight: 300;
      line-height: 1;
    }
  }

  .title {
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
  }
}

.student-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 24rpx;

  .student-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32rpx;

    .name {
      font-size: 36rpx;
      font-weight: 600;
      color: #333;
    }

    .more-info {
      display: flex;
      align-items: center;
      gap: 8rpx;

      text {
        font-size: 28rpx;
        color: #007aff;
      }

      .arrow {
        font-size: 24rpx;
        color: #007aff;
      }
    }
  }

  .info-list {
    .info-item {
      display: flex;
      align-items: center;
      padding: 16rpx 0;

      .label {
        font-size: 32rpx;
        color: #666;
      }

      .value {
        font-size: 32rpx;
        color: #333;
      }
    }
  }
}

.process-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 48rpx 24rpx;
  margin: 24rpx;
  position: relative;

  .process-dash {
    position: absolute;
    left: 50%;
    top: 120rpx;
    bottom: 120rpx;
    width: 2rpx;
    border-left: 2rpx dashed #ddd;
    transform: translateX(-50%);
  }

  .process-row {
    display: flex;
    justify-content: space-around;
    margin-bottom: 32rpx;

    &:last-child {
      margin-bottom: 0;
      justify-content: flex-start;
      padding-left: 10%;
    }
  }

  .process-node {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex: 1;
    max-width: 150rpx;

    .node-circle {
      width: 56rpx;
      height: 56rpx;
      border-radius: 50%;
      background: #e8e8e8;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28rpx;
      color: #fff;
      margin-bottom: 16rpx;
    }

    &.completed .node-circle {
      background: #10ac84;
    }

    &.active .node-circle {
      background: #007aff;
      box-shadow: 0 0 0 8rpx rgba(0, 122, 255, 0.15);
    }

    .node-name {
      font-size: 24rpx;
      color: #666;
      text-align: center;

      &.active {
        color: #007aff;
        font-weight: 500;
      }
    }

    &.completed .node-name {
      color: #10ac84;
    }
  }
}

.step-card {
  background: #fff;
  border-radius: 16rpx;
  margin: 24rpx;
  overflow: hidden;

  .step-header {
    background: #007aff;
    padding: 32rpx;

    .step-name {
      font-size: 36rpx;
      font-weight: 600;
      color: #fff;
    }
  }

  .step-number {
    background: #eee;
    color: #007aff;
    font-size: 32rpx;
    font-weight: 600;
    padding: 20rpx 32rpx;
  }

  .step-tip {
    padding: 32rpx;

    text {
      font-size: 28rpx;
      color: #666;
    }
  }
}

.action-section {
  padding: 24rpx;

  .btn-confirm {
    width: 100%;
    height: 88rpx;
    line-height: 88rpx;
    background: #007aff;
    color: #fff;
    border-radius: 44rpx;
    font-size: 32rpx;
    font-weight: 600;
    border: none;
  }
}
</style>

<template>
  <view class="info-confirm">
    <!-- 学生信息卡片 -->
    <view class="info-card card">
      <view class="card-header">
        <text class="title">基本信息</text>
      </view>
      <view class="info-list">
        <view class="info-item">
          <text class="label">姓名</text>
          <text class="value">{{ studentInfo.name }}</text>
        </view>
        <view class="info-item">
          <text class="label">学号</text>
          <text class="value">{{ studentInfo.studentNo }}</text>
        </view>
        <view class="info-item">
          <text class="label">性别</text>
          <text class="value">{{ studentInfo.gender }}</text>
        </view>
        <view class="info-item">
          <text class="label">身份证号</text>
          <text class="value">{{ studentInfo.idCard }}</text>
        </view>
        <view class="info-item">
          <text class="label">学院</text>
          <text class="value">{{ studentInfo.department }}</text>
        </view>
        <view class="info-item">
          <text class="label">专业</text>
          <text class="value">{{ studentInfo.major }}</text>
        </view>
        <view class="info-item">
          <text class="label">班级</text>
          <text class="value">{{ studentInfo.class }}</text>
        </view>
        <view class="info-item">
          <text class="label">入学日期</text>
          <text class="value">{{ studentInfo.enrollmentDate }}</text>
        </view>
      </view>
    </view>

    <!-- 联系方式 -->
    <view class="contact-card card">
      <view class="card-header">
        <text class="title">联系方式</text>
      </view>
      <view class="info-list">
        <view class="info-item">
          <text class="label">手机号码</text>
          <text class="value">{{ studentInfo.phone }}</text>
        </view>
        <view class="info-item">
          <text class="label">电子邮箱</text>
          <text class="value">{{ studentInfo.email }}</text>
        </view>
        <view class="info-item">
          <text class="label">家庭地址</text>
          <text class="value">{{ studentInfo.address }}</text>
        </view>
      </view>
    </view>

    <!-- 确认提示 -->
    <view class="tip-section">
      <text class="tip-text">请仔细核对以上信息，确认无误后点击"确认提交"</text>
      <text class="tip-warn">信息确认后将用于离校办理，请确保准确</text>
    </view>

    <!-- 操作按钮 -->
    <view class="action-bar">
      <button class="btn-secondary" @click="goBack">返回修改</button>
      <button class="btn-primary" @click="confirmInfo">确认提交</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface StudentInfo {
  name: string
  studentNo: string
  gender: string
  idCard: string
  department: string
  major: string
  class: string
  enrollmentDate: string
  phone: string
  email: string
  address: string
}

const studentInfo = ref<StudentInfo>({
  name: '张三',
  studentNo: '2022010001',
  gender: '男',
  idCard: '320***********1234',
  department: '计算机学院',
  major: '软件工程',
  class: '软件2201班',
  enrollmentDate: '2022-09-01',
  phone: '138****8888',
  email: 'zhangsan@example.com',
  address: '江苏省南京市XX区XX路XX号'
})

const goBack = () => {
  uni.navigateBack()
}

const confirmInfo = () => {
  uni.showModal({
    title: '确认信息',
    content: '请确认您的个人信息准确无误，提交后将进入下一步办理流程',
    confirmText: '确认提交',
    cancelText: '再检查',
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '提交中...' })
        setTimeout(() => {
          uni.hideLoading()
          uni.showToast({ title: '信息确认成功', icon: 'success' })
          // 返回流程页面
          setTimeout(() => {
            uni.navigateBack({
              success: () => {
                // 通过事件通知上一页完成第一步
                uni.$emit('process:completeStep1')
              }
            })
          }, 1500)
        }, 1000)
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.info-confirm {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 140rpx;
}

.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 24rpx;

  .card-header {
    margin-bottom: 24rpx;
    padding-bottom: 20rpx;
    border-bottom: 1rpx solid #f0f0f0;

    .title {
      font-size: 30rpx;
      font-weight: 600;
      color: #333;
    }
  }
}

.info-card,
.contact-card {
  .info-list {
    .info-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24rpx 0;
      border-bottom: 1rpx solid #f5f5f5;

      &:last-child {
        border-bottom: none;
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

.tip-section {
  margin: 32rpx 24rpx;
  padding: 24rpx;
  background: rgba(7, 193, 96, 0.05);
  border-radius: 12rpx;
  border: 1rpx solid rgba(7, 193, 96, 0.2);

  .tip-text {
    font-size: 28rpx;
    color: #333;
    display: block;
    margin-bottom: 12rpx;
  }

  .tip-warn {
    font-size: 24rpx;
    color: #ff9900;
  }
}

.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 24rpx;
  padding: 24rpx 32rpx;
  background: #fff;
  border-top: 1rpx solid #f0f0f0;

  button {
    flex: 1;
    height: 88rpx;
    line-height: 1;
    border-radius: 44rpx;
    font-size: 30rpx;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;

    &.btn-secondary {
      background: #fff;
      color: #07c160;
      border: 2rpx solid #07c160;
    }

    &.btn-primary {
      background: #07c160;
      color: #fff;
    }
  }
}
</style>

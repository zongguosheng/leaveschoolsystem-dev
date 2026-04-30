<template>
  <view class="login-page">
    <view class="login-header">
      <image class="logo" src="/static/logo.svg" mode="aspectFit" />
      <text class="title">离校管理系统</text>
      <text class="subtitle">智慧离校，一站式服务</text>
    </view>

    <view class="login-form">
      <view class="input-group">
        <text class="label">账号</text>
        <input
          class="input"
          v-model="form.username"
          placeholder="请输入学号/工号"
          maxlength="20"
        />
      </view>

      <view class="input-group">
        <text class="label">密码</text>
        <input
          class="input"
          v-model="form.password"
          type="password"
          placeholder="请输入密码"
          maxlength="20"
        />
      </view>

      <view class="role-selector" v-if="showRoleSelect">
        <text class="label">角色</text>
        <view class="role-options">
          <view
            class="role-item"
            :class="{ active: form.role === 'student' }"
            @click="form.role = 'student'"
          >
            <text class="role-icon">👨‍🎓</text>
            <text class="role-text">学生</text>
          </view>
          <view
            class="role-item"
            :class="{ active: form.role === 'teacher' }"
            @click="form.role = 'teacher'"
          >
            <text class="role-icon">👨‍🏫</text>
            <text class="role-text">教师</text>
          </view>
        </view>
      </view>

      <button
        class="btn-primary login-btn"
        :loading="loading"
        @click="handleLogin"
      >
        登录
      </button>

      <view class="tips">
        <text class="tip-text">测试账号：admin / 123456</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useUserStore, type UserRole } from '@/stores/user'
import { authApi } from '@/api/auth'

const userStore = useUserStore()
const loading = ref(false)
const showRoleSelect = ref(false)

const form = reactive({
  username: '',
  password: '',
  role: null as UserRole
})

const handleLogin = async () => {
  if (!form.username.trim()) {
    uni.showToast({ title: '请输入账号', icon: 'none' })
    return
  }

  if (!form.password.trim()) {
    uni.showToast({ title: '请输入密码', icon: 'none' })
    return
  }

  loading.value = true
  try {
    const res = await authApi.login({
      username: form.username,
      password: form.password,
      role: form.role || undefined
    })

    userStore.setToken(res.token)
    userStore.setUserInfo(res.userInfo)

    uni.showToast({ title: '登录成功', icon: 'success' })

    // 根据角色跳转
    setTimeout(() => {
      userStore.redirectByRole()
    }, 500)
  } catch (error: any) {
    uni.showToast({ title: error.message || '登录失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #07c160 0%, #059e4d 100%);
  padding: 80rpx 40rpx;
}

.login-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 80rpx;

  .logo {
    width: 200rpx;
    height: 200rpx;
    background: #fff;
    border-radius: 40rpx;
    margin-bottom: 32rpx;
  }

  .title {
    font-size: 48rpx;
    font-weight: 600;
    color: #fff;
    margin-bottom: 16rpx;
  }

  .subtitle {
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.8);
  }
}

.login-form {
  background: #fff;
  border-radius: 24rpx;
  padding: 48rpx;

  .input-group {
    margin-bottom: 32rpx;

    .label {
      display: block;
      font-size: 28rpx;
      color: #333;
      margin-bottom: 16rpx;
    }

    .input {
      height: 88rpx;
      background: #f5f5f5;
      border-radius: 12rpx;
      padding: 0 24rpx;
      font-size: 30rpx;
    }
  }

  .role-selector {
    margin-bottom: 48rpx;

    .label {
      display: block;
      font-size: 28rpx;
      color: #333;
      margin-bottom: 16rpx;
    }

    .role-options {
      display: flex;
      gap: 24rpx;

      .role-item {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 32rpx;
        background: #f5f5f5;
        border-radius: 16rpx;
        border: 2rpx solid transparent;

        &.active {
          background: rgba(7, 193, 96, 0.1);
          border-color: #07c160;
        }

        .role-icon {
          font-size: 48rpx;
          margin-bottom: 12rpx;
        }

        .role-text {
          font-size: 28rpx;
          color: #333;
        }
      }
    }
  }

  .login-btn {
    margin-top: 16rpx;
  }

  .tips {
    margin-top: 32rpx;
    text-align: center;

    .tip-text {
      font-size: 24rpx;
      color: #999;
    }
  }
}
</style>

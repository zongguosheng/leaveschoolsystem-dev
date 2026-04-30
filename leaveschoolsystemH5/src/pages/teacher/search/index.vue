<template>
  <view class="teacher-search">
    <view class="search-section">
      <view class="search-input-wrap">
        <input
          class="search-input"
          v-model="searchCode"
          placeholder="请输入学号/姓名/身份证号"
          @confirm="handleSearch"
        />
        <view class="scan-btn" @click="handleScan">
          <text class="icon">📷</text>
          <text class="text">扫码</text>
        </view>
      </view>
      <button class="btn-primary search-btn" @click="handleSearch">搜索</button>
    </view>

    <!-- 搜索结果 -->
    <view class="result-section" v-if="studentInfo">
      <view class="student-card card">
        <view class="student-header">
          <image class="avatar" src="/static/avatar-default.png" />
          <view class="student-info">
            <text class="name">{{ studentInfo.name }}</text>
            <text class="student-no">{{ studentInfo.studentNo }}</text>
          </view>
          <view class="status-tag" :class="studentInfo.status">{{ getStatusText(studentInfo.status) }}</view>
        </view>

        <view class="info-grid">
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
            <text class="label">寝室</text>
            <text class="value">{{ studentInfo.dormitory }}</text>
          </view>
        </view>
      </view>

      <!-- 办理进度 -->
      <view class="process-card card">
        <view class="card-header">
          <text class="title">离校办理进度</text>
        </view>
        <view class="process-list">
          <view class="process-item" v-for="(item, index) in studentInfo.processList" :key="index">
            <view class="process-icon" :class="item.status">
              <text class="icon">{{ getProcessIcon(item.name) }}</text>
            </view>
            <view class="process-content">
              <view class="process-header">
                <text class="name">{{ item.name }}</text>
                <text class="status" :class="item.status">{{ item.statusText }}</text>
              </view>
              <text class="time" v-if="item.time">{{ item.time }}</text>
            </view>
            <view class="process-action" v-if="item.canProcess">
              <button class="btn-process" @click="processItem(item)">办理</button>
            </view>
          </view>
        </view>
      </view>

      <!-- 快捷操作 -->
      <view class="action-card card">
        <view class="action-grid">
          <view class="action-item" @click="goToCheckout">
            <text class="icon">🏠</text>
            <text class="name">退寝办理</text>
          </view>
          <view class="action-item" @click="viewDetail">
            <text class="icon">📋</text>
            <text class="name">查看详情</text>
          </view>
          <view class="action-item" @click="showQRCode">
            <text class="icon">📱</text>
            <text class="name">出示身份码</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty-section" v-else-if="hasSearched">
      <view class="empty-icon">🔍</view>
      <text class="empty-text">未找到该学生</text>
      <text class="empty-tip">请检查输入的学号或姓名是否正确</text>
    </view>

    <!-- 搜索提示 -->
    <view class="tip-section" v-else>
      <view class="tip-card card">
        <text class="tip-title">搜索提示</text>
        <view class="tip-list">
          <text class="tip-item">• 支持学号、姓名、身份证号搜索</text>
          <text class="tip-item">• 可以点击右上角扫码快速查询</text>
          <text class="tip-item">• 办理完成后请确认状态更新</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useScan } from '@/composables/use-scan'

const searchCode = ref('')
const hasSearched = ref(false)
const studentInfo = ref<any>(null)
const { startScan } = useScan()

onLoad((options) => {
  if (options?.code) {
    searchCode.value = options.code
    handleSearch()
  }
})

const handleScan = () => {
  const { scanAndRoute } = useScan()

  scanAndRoute({
    onRoute: (route) => {
      // 根据路由结果跳转
      const queryStr = Object.entries(route.params)
        .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
        .join('&')
      uni.navigateTo({
        url: `${route.path}?${queryStr}`
      })
    },
    onError: (error) => {
      uni.showToast({ title: error, icon: 'none' })
    },
    onBeforeRoute: (qrData) => {
      // 可以在这里添加额外的校验逻辑
      // 返回false阻止自动跳转
      return true
    }
  })
}

const handleSearch = () => {
  if (!searchCode.value.trim()) {
    uni.showToast({ title: '请输入搜索内容', icon: 'none' })
    return
  }

  hasSearched.value = true

  // 模拟搜索结果
  setTimeout(() => {
    studentInfo.value = {
      name: '张三',
      studentNo: '2022010001',
      status: 'in_progress',
      department: '计算机学院',
      major: '软件工程',
      class: '软件2201班',
      dormitory: 'A区3号楼301室',
      processList: [
        { name: '信息确认', status: 'completed', statusText: '已完成', time: '2024-06-15 10:30', canProcess: false },
        { name: '财务清算', status: 'completed', statusText: '已完成', time: '2024-06-15 11:00', canProcess: false },
        { name: '图书归还', status: 'processing', statusText: '进行中', canProcess: true },
        { name: '宿舍退宿', status: 'pending', statusText: '待办理', canProcess: true }
      ]
    }
  }, 500)
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    'not_started': '未开始',
    'in_progress': '办理中',
    'completed': '已完成'
  }
  return map[status] || '办理中'
}

const getProcessIcon = (name: string) => {
  const icons: Record<string, string> = {
    '信息确认': '✏️',
    '财务清算': '💰',
    '图书归还': '📚',
    '宿舍退宿': '🏠',
    '离校办结': '🎓'
  }
  return icons[name] || '📋'
}

const processItem = (item: any) => {
  uni.showModal({
    title: `确认${item.name}`,
    content: `确定为学生办理"${item.name}"吗？`,
    success: (res) => {
      if (res.confirm) {
        uni.showToast({ title: '办理成功', icon: 'success' })
        item.status = 'completed'
        item.statusText = '已完成'
        item.time = new Date().toLocaleString()
        item.canProcess = false
      }
    }
  })
}

const goToCheckout = () => {
  uni.showToast({ title: '跳转退寝办理', icon: 'none' })
}

const viewDetail = () => {
  uni.showToast({ title: '查看详情', icon: 'none' })
}

const showQRCode = () => {
  uni.showToast({ title: '出示身份码', icon: 'none' })
}
</script>

<style lang="scss" scoped>
.teacher-search {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
}

.search-section {
  background: #fff;
  padding: 32rpx;

  .search-input-wrap {
    display: flex;
    align-items: center;
    gap: 16rpx;
    margin-bottom: 24rpx;

    .search-input {
      flex: 1;
      height: 88rpx;
      background: #f5f5f5;
      border-radius: 44rpx;
      padding: 0 32rpx;
      font-size: 30rpx;
    }

    .scan-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 88rpx;
      height: 88rpx;
      background: #07c160;
      border-radius: 50%;

      .icon {
        font-size: 36rpx;
      }

      .text {
        font-size: 20rpx;
        color: #fff;
      }
    }
  }

  .search-btn {
    width: 100%;
  }
}

.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);

  .card-header {
    margin-bottom: 24rpx;

    .title {
      font-size: 30rpx;
      font-weight: 600;
      color: #333;
    }
  }
}

.student-card {
  .student-header {
    display: flex;
    align-items: center;
    margin-bottom: 32rpx;

    .avatar {
      width: 100rpx;
      height: 100rpx;
      border-radius: 50%;
      background: #f0f0f0;
    }

    .student-info {
      flex: 1;
      margin-left: 24rpx;

      .name {
        font-size: 36rpx;
        font-weight: 600;
        color: #333;
        margin-bottom: 8rpx;
      }

      .student-no {
        font-size: 26rpx;
        color: #999;
      }
    }

    .status-tag {
      padding: 8rpx 20rpx;
      border-radius: 8rpx;
      font-size: 24rpx;

      &.in_progress {
        background: rgba(255, 153, 0, 0.1);
        color: #ff9900;
      }

      &.completed {
        background: rgba(7, 193, 96, 0.1);
        color: #07c160;
      }
    }
  }

  .info-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24rpx;

    .info-item {
      display: flex;
      flex-direction: column;

      .label {
        font-size: 24rpx;
        color: #999;
        margin-bottom: 8rpx;
      }

      .value {
        font-size: 28rpx;
        color: #333;
      }
    }
  }
}

.process-card {
  .process-list {
    .process-item {
      display: flex;
      align-items: center;
      padding: 20rpx 0;
      border-bottom: 1rpx solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .process-icon {
        width: 72rpx;
        height: 72rpx;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 20rpx;
        background: #f0f0f0;
        font-size: 36rpx;

        &.completed {
          background: rgba(7, 193, 96, 0.1);
        }

        &.processing {
          background: rgba(255, 153, 0, 0.1);
        }
      }

      .process-content {
        flex: 1;

        .process-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8rpx;

          .name {
            font-size: 30rpx;
            color: #333;
          }

          .status {
            font-size: 24rpx;
            padding: 4rpx 12rpx;
            border-radius: 8rpx;

            &.completed {
              color: #07c160;
            }

            &.processing {
              color: #ff9900;
            }

            &.pending {
              color: #999;
            }
          }
        }

        .time {
          font-size: 24rpx;
          color: #999;
        }
      }

      .process-action {
        margin-left: 16rpx;

        .btn-process {
          padding: 12rpx 24rpx;
          background: #07c160;
          color: #fff;
          border-radius: 8rpx;
          font-size: 26rpx;
          border: none;
        }
      }
    }
  }
}

.action-card {
  .action-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24rpx;

    .action-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24rpx;
      background: #f8f8f8;
      border-radius: 12rpx;

      .icon {
        font-size: 48rpx;
        margin-bottom: 12rpx;
      }

      .name {
        font-size: 26rpx;
        color: #333;
      }
    }
  }
}

.empty-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 32rpx;

  .empty-icon {
    font-size: 120rpx;
    margin-bottom: 32rpx;
  }

  .empty-text {
    font-size: 32rpx;
    color: #333;
    margin-bottom: 16rpx;
  }

  .empty-tip {
    font-size: 26rpx;
    color: #999;
  }
}

.tip-section {
  .tip-card {
    .tip-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
      margin-bottom: 24rpx;
    }

    .tip-list {
      .tip-item {
        font-size: 28rpx;
        color: #666;
        line-height: 1.8;
      }
    }
  }
}
</style>

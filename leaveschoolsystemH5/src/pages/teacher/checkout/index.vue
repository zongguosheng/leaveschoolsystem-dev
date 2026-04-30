<template>
  <view class="teacher-checkout">
    <!-- 顶部搜索区 -->
    <view class="checkout-header">
      <view class="search-bar">
        <input
          class="search-input"
          v-model="searchCode"
          placeholder="搜索学号/姓名"
          @confirm="handleSearch"
          confirm-type="search"
        />
        <view class="scan-btn" @click="handleScan">
          <text class="scan-icon">📷</text>
        </view>
      </view>
    </view>

    <!-- 统计 -->
    <view class="stats-card card">
      <view class="stats-grid">
        <view class="stat-item">
          <text class="stat-value">{{ stats.totalRooms }}</text>
          <text class="stat-label">负责寝室</text>
        </view>
        <view class="stat-item">
          <text class="stat-value completed">{{ stats.checkedOut }}</text>
          <text class="stat-label">已退寝</text>
        </view>
        <view class="stat-item">
          <text class="stat-value pending">{{ stats.pending }}</text>
          <text class="stat-label">待退寝</text>
        </view>
      </view>
    </view>

    <!-- 扫码退寝大按钮 -->
    <view class="scan-checkout-btn" @click="handleScan">
      <text class="btn-icon">📷</text>
      <text class="btn-text">扫码退寝</text>
    </view>

    <!-- 更多操作 -->
    <view class="more-actions card">
      <view class="action-item" @click="goToBatchCheckout">
        <text class="action-icon">👥</text>
        <text class="action-name">统一退寝</text>
        <text class="action-desc">按楼栋批量办理</text>
        <text class="arrow">›</text>
      </view>
      <view class="action-item" @click="goToDelay">
        <text class="action-icon">⏰</text>
        <text class="action-name">延迟登记</text>
        <text class="action-desc">标记延迟离校学生</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <!-- 待退寝学生 -->
    <view class="pending-card card">
      <view class="card-header">
        <text class="title">待退寝学生</text>
      </view>
      <view class="pending-list" v-if="pendingStudents.length">
        <view
          class="pending-item"
          v-for="(item, index) in pendingStudents"
          :key="index"
          @click="goToCheckoutDetail(item)"
        >
          <view class="student-info">
            <text class="name">{{ item.name }}</text>
            <text class="student-no">{{ item.studentNo }}</text>
          </view>
          <text class="dormitory">{{ item.dormitory }}</text>
          <text class="arrow">›</text>
        </view>
      </view>
      <view class="empty-pending" v-else>
        <text class="empty-text">暂无待退寝学生</text>
      </view>
    </view>

    <!-- H5开发模式模拟扫码弹窗 -->
    <MockScanDialog
      :visible="showMockScan"
      @close="showMockScan = false"
      @select="handleMockScanResult"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { teacherApi } from '@/api/teacher'
import type { CheckoutStats, PendingCheckoutStudent } from '@/api/teacher'
import { useMockScan } from '@/composables/use-mock-scan'
import MockScanDialog from '@/components/mock-scan-dialog.vue'

const searchCode = ref('')
const { showMockScan, handleScan, handleMockScanResult } = useMockScan()

const stats = ref<CheckoutStats>({
  totalRooms: 0,
  checkedOut: 0,
  pending: 0,
  delayed: 0,
  buildings: []
})

const pendingStudents = ref<PendingCheckoutStudent[]>([])

onMounted(() => {
  fetchData()
})

onShow(() => {
  fetchData()
})

const fetchData = async () => {
  try {
    const [statsData, studentsData] = await Promise.all([
      teacherApi.getCheckoutStats(),
      teacherApi.getPendingCheckoutStudents()
    ])
    stats.value = statsData
    pendingStudents.value = studentsData
  } catch {
    // Keep defaults
  }
}

const handleSearch = () => {
  if (!searchCode.value.trim()) {
    uni.showToast({ title: '请输入搜索内容', icon: 'none' })
    return
  }
  uni.navigateTo({
    url: `/pages/teacher/checkout/detail?studentNo=${searchCode.value.trim()}`
  })
}

const goToCheckoutDetail = (item: PendingCheckoutStudent) => {
  uni.navigateTo({
    url: `/pages/teacher/checkout/detail?studentNo=${item.studentNo}`
  })
}

const goToBatchCheckout = () => {
  uni.navigateTo({
    url: '/pages/teacher/checkout/batch'
  })
}

const goToDelay = () => {
  uni.navigateTo({
    url: '/pages/teacher/checkout/delay'
  })
}
</script>

<style lang="scss" scoped>
.teacher-checkout {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

.checkout-header {
  background: linear-gradient(135deg, #07c160 0%, #05b057 100%);
  padding: 80rpx 32rpx 32rpx;

  .search-bar {
    display: flex;
    align-items: center;
    gap: 16rpx;

    .search-input {
      flex: 1;
      height: 80rpx;
      background: rgba(255, 255, 255, 0.95);
      border-radius: 40rpx;
      padding: 0 32rpx;
      font-size: 28rpx;
    }

    .scan-btn {
      width: 80rpx;
      height: 80rpx;
      background: rgba(255, 255, 255, 0.25);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      .scan-icon { font-size: 40rpx; }
    }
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
    .title { font-size: 30rpx; font-weight: 600; color: #333; }
  }
}

.stats-card {
  margin-top: -24rpx;

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16rpx;

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16rpx 0;

      .stat-value {
        font-size: 40rpx;
        font-weight: 700;
        color: #333;
        margin-bottom: 8rpx;

        &.completed { color: #07c160; }
        &.pending { color: #ff976a; }
      }

      .stat-label { font-size: 22rpx; color: #999; }
    }
  }
}

.scan-checkout-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  margin: 0 24rpx;
  height: 120rpx;
  background: #07c160;
  border-radius: 16rpx;

  .btn-icon { font-size: 48rpx; }
  .btn-text { font-size: 36rpx; font-weight: 600; color: #fff; }

  &:active { opacity: 0.85; }
}

.more-actions {
  .action-item {
    display: flex;
    align-items: center;
    padding: 28rpx 0;
    border-bottom: 1rpx solid #f5f5f5;

    &:last-child { border-bottom: none; }

    .action-icon {
      font-size: 40rpx;
      margin-right: 20rpx;
    }

    .action-name {
      font-size: 30rpx;
      color: #333;
      font-weight: 500;
    }

    .action-desc {
      flex: 1;
      font-size: 24rpx;
      color: #999;
      margin-left: 16rpx;
    }

    .arrow {
      font-size: 32rpx;
      color: #ccc;
    }
  }
}

.pending-card {
  .pending-list {
    .pending-item {
      display: flex;
      align-items: center;
      padding: 24rpx 0;
      border-bottom: 1rpx solid #f5f5f5;

      &:last-child { border-bottom: none; }

      .student-info {
        flex: 1;

        .name {
          font-size: 30rpx;
          color: #333;
          margin-bottom: 4rpx;
        }

        .student-no {
          font-size: 24rpx;
          color: #999;
        }
      }

      .dormitory {
        font-size: 26rpx;
        color: #666;
        margin-right: 16rpx;
      }

      .arrow {
        font-size: 28rpx;
        color: #ccc;
      }
    }
  }

  .empty-pending {
    padding: 48rpx 0;
    text-align: center;

    .empty-text { font-size: 28rpx; color: #999; }
  }
}
</style>

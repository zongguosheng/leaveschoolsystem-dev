<template>
  <view class="teacher-home">
    <!-- 顶部问候 -->
    <view class="home-header">
      <view class="greeting">
        <text class="greeting-text">{{ greetingText }}，{{ userInfo?.name || '老师' }}</text>
        <text class="greeting-sub">{{ userInfo?.department || '' }} · {{ roleText }}</text>
      </view>
    </view>

    <!-- 核心数字 -->
    <view class="stats-card card">
      <view class="stats-grid">
        <view class="stat-item">
          <text class="stat-value">{{ overview.totalStudents }}</text>
          <text class="stat-label">总学生</text>
        </view>
        <view class="stat-item">
          <text class="stat-value completed">{{ overview.completedStudents }}</text>
          <text class="stat-label">已完成</text>
        </view>
        <view class="stat-item">
          <text class="stat-value in-progress">{{ overview.inProgressStudents }}</text>
          <text class="stat-label">办理中</text>
        </view>
        <view class="stat-item">
          <text class="stat-value rate">{{ overview.completionRate }}%</text>
          <text class="stat-label">完成率</text>
        </view>
      </view>
    </view>

    <!-- 待办提醒 -->
    <view class="pending-card card" v-if="overview.pendingModules?.length">
      <view class="card-header">
        <text class="title">待办提醒</text>
      </view>
      <view class="pending-list">
        <view
          class="pending-item"
          v-for="(item, index) in overview.pendingModules"
          :key="index"
          @click="goToPendingModule(item)"
        >
          <view class="pending-indicator" :class="getUrgencyClass(index)"></view>
          <view class="pending-info">
            <text class="module-name">{{ item.moduleName }}</text>
          </view>
          <text class="pending-count">{{ item.count }}人待处理</text>
          <text class="arrow">›</text>
        </view>
      </view>
    </view>
    <view class="no-pending card" v-else>
      <text class="no-pending-text">暂无待办</text>
    </view>

    <!-- 两个大操作按钮 -->
    <view class="action-buttons">
      <view class="action-btn scan-btn" @click="handleScan">
        <van-icon name="scan" class="action-icon" size="48rpx" />
        <text class="action-label">扫码办理</text>
      </view>
      <view class="action-btn search-btn" @click="goToSearch">
        <van-icon name="search" class="action-icon" size="48rpx" />
        <text class="action-label">查找学生</text>
      </view>
    </view>

    <!-- 最近处理 -->
    <view class="recent-card card">
      <view class="card-header">
        <text class="title">最近处理</text>
      </view>
      <view class="recent-list" v-if="recentList.length">
        <view
          class="recent-item"
          v-for="(item, index) in recentList"
          :key="index"
          @click="goToStudentDetail(item)"
        >
          <view class="recent-student">
            <text class="student-name">{{ item.studentName }}</text>
            <text class="student-no">{{ item.studentNo }}</text>
          </view>
          <view class="recent-process">
            <text class="process-name">{{ item.nodeName }}</text>
            <text class="process-time">{{ formatTime(item.processTime) }}</text>
          </view>
        </view>
      </view>
      <view class="empty-state" v-else>
        <text class="empty-text">暂无记录</text>
      </view>
    </view>

    <TeacherTabBar current="home" />

    <!-- H5开发模式模拟扫码弹窗 -->
    <MockScanDialog
      :visible="showMockScan"
      @close="showMockScan = false"
      @select="handleMockScanResult"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { teacherApi } from '@/api/teacher'
import type { TeacherOverview, RecentRecord } from '@/api/teacher'
import { useMockScan } from '@/composables/use-mock-scan'
import TeacherTabBar from '@/components/teacher-tabbar.vue'
import MockScanDialog from '@/components/mock-scan-dialog.vue'

const userStore = useUserStore()
const userInfo = ref(userStore.userInfo)
const { showMockScan, handleScan, handleMockScanResult } = useMockScan()

const overview = ref<TeacherOverview>({
  totalStudents: 0,
  completedStudents: 0,
  inProgressStudents: 0,
  completionRate: 0,
  pendingModules: []
})

const recentList = ref<RecentRecord[]>([])

const greetingText = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '凌晨好'
  if (hour < 12) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const roleText = computed(() => {
  const role = userInfo.value?.role
  if (role === 'admin') return '管理员'
  return '教师'
})

onMounted(() => {
  userStore.loadFromStorage()
  userInfo.value = userStore.userInfo
  fetchOverview()
  fetchRecentRecords()
})

const fetchOverview = async () => {
  try {
    const data = await teacherApi.getOverview()
    overview.value = data
  } catch {
    // API unavailable, keep defaults
  }
}

const fetchRecentRecords = async () => {
  try {
    const data = await teacherApi.getRecentRecords()
    recentList.value = data
  } catch {
    // API unavailable, keep empty
  }
}

const goToSearch = () => {
  uni.navigateTo({
    url: '/pages/teacher/process/index'
  })
}

const goToPendingModule = (item: { moduleCode: string; moduleName: string }) => {
  uni.navigateTo({
    url: '/pages/teacher/process/index'
  })
}

const goToStudentDetail = (item: RecentRecord) => {
  uni.navigateTo({
    url: `/pages/teacher/student-detail/index?code=${item.studentNo}`
  })
}

const getUrgencyClass = (index: number) => {
  // First item = most urgent (red), second = warning (orange), rest = normal
  if (index === 0) return 'urgent'
  if (index === 1) return 'warning'
  return 'normal'
}

const formatTime = (time: string) => {
  if (!time) return ''
  const date = new Date(time)
  const h = String(date.getHours()).padStart(2, '0')
  const m = String(date.getMinutes()).padStart(2, '0')
  return `${h}:${m}`
}
</script>

<style lang="scss" scoped>
.teacher-home {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

.home-header {
  background: linear-gradient(135deg, #07c160 0%, #05b057 100%);
  padding: 80rpx 32rpx 48rpx;

  .greeting {
    .greeting-text {
      font-size: 40rpx;
      font-weight: 700;
      color: #fff;
      display: block;
      margin-bottom: 8rpx;
    }

    .greeting-sub {
      font-size: 26rpx;
      color: rgba(255, 255, 255, 0.85);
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

    .title {
      font-size: 30rpx;
      font-weight: 600;
      color: #333;
    }
  }
}

.stats-card {
  margin-top: -24rpx;

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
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
        &.in-progress { color: #1890ff; }
        &.rate { color: #ff976a; }
      }

      .stat-label {
        font-size: 22rpx;
        color: #999;
      }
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

      .pending-indicator {
        width: 12rpx;
        height: 12rpx;
        border-radius: 50%;
        margin-right: 20rpx;

        &.urgent { background: #ee0a24; }
        &.warning { background: #ff976a; }
        &.normal { background: #07c160; }
      }

      .pending-info {
        flex: 1;

        .module-name {
          font-size: 28rpx;
          color: #333;
        }
      }

      .pending-count {
        font-size: 26rpx;
        color: #999;
        margin-right: 12rpx;
      }

      .arrow {
        font-size: 32rpx;
        color: #ccc;
      }
    }
  }
}

.no-pending {
  text-align: center;
  padding: 40rpx;

  .no-pending-text {
    font-size: 28rpx;
    color: #999;
  }
}

.action-buttons {
  display: flex;
  gap: 24rpx;
  padding: 0 24rpx;

  .action-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16rpx;
    height: 120rpx;
    border-radius: 16rpx;

    .action-icon {
      font-size: 48rpx;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .action-label {
      font-size: 32rpx;
      font-weight: 600;
    }
  }

  .scan-btn {
    background: linear-gradient(135deg, #07c160 0%, #05b057 100%);
    color: #fff;
  }

  .search-btn {
    background: #fff;
    color: #333;
    border: 2rpx solid #e8e8e8;
  }
}

.recent-card {
  .recent-list {
    .recent-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24rpx 0;
      border-bottom: 1rpx solid #f5f5f5;

      &:last-child { border-bottom: none; }

      .recent-student {
        .student-name {
          font-size: 30rpx;
          color: #333;
          font-weight: 500;
          margin-right: 16rpx;
        }

        .student-no {
          font-size: 24rpx;
          color: #999;
        }
      }

      .recent-process {
        text-align: right;

        .process-name {
          font-size: 26rpx;
          color: #07c160;
          display: block;
          margin-bottom: 4rpx;
        }

        .process-time {
          font-size: 22rpx;
          color: #999;
        }
      }
    }
  }

  .empty-state {
    padding: 48rpx 0;
    text-align: center;

    .empty-text {
      font-size: 28rpx;
      color: #999;
    }
  }
}
</style>

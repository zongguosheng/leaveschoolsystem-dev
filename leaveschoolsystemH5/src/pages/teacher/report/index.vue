<template>
  <view class="teacher-report">
    <view class="page-header">
      <view class="header-tabs">
        <view
          class="tab-item"
          :class="{ active: currentTab === 'leave' }"
          @click="currentTab = 'leave'"
        >
          <text class="tab-text">离校报表</text>
        </view>
        <view
          class="tab-item"
          :class="{ active: currentTab === 'checkout' }"
          @click="currentTab = 'checkout'"
        >
          <text class="tab-text">退寝报表</text>
        </view>
      </view>
    </view>

    <!-- 离校报表 -->
    <view class="report-content" v-if="currentTab === 'leave'">
      <view class="overview-card card">
        <view class="overview-header">
          <view class="overview-item">
            <text class="value">{{ leaveStats.total }}</text>
            <text class="label">总人数</text>
          </view>
          <view class="overview-item">
            <text class="value completed">{{ leaveStats.completed }}</text>
            <text class="label">已完成</text>
          </view>
          <view class="overview-item">
            <text class="value in-progress">{{ leaveStats.inProgress }}</text>
            <text class="label">办理中</text>
          </view>
        </view>
        <view class="progress-section">
          <view class="progress-bar">
            <view class="progress-fill" :style="{ width: leaveStats.rate + '%' }"></view>
          </view>
          <text class="progress-text">完成率 {{ leaveStats.rate }}%</text>
        </view>
      </view>

      <!-- 环节统计 -->
      <view class="module-card card">
        <view class="card-header">
          <text class="title">各环节完成情况</text>
        </view>
        <view class="module-list">
          <view class="module-item" v-for="(item, index) in moduleStats" :key="index">
            <view class="module-info">
              <text class="name">{{ item.name }}</text>
              <view class="progress-wrap">
                <view class="mini-progress">
                  <view class="mini-fill" :style="{ width: item.rate + '%' }"></view>
                </view>
                <text class="rate">{{ item.rate }}%</text>
              </view>
            </view>
            <view class="module-count">
              <text class="completed">{{ item.completed }}</text>
              <text class="total">/{{ item.total }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 未完成学生 -->
      <view class="pending-card card">
        <view class="card-header">
          <text class="title">未完成学生</text>
        </view>
        <view class="student-list">
          <view
            class="student-item"
            v-for="(item, index) in pendingStudents"
            :key="index"
            @click="goToStudentDetail(item)"
          >
            <view class="student-info">
              <text class="name">{{ item.name }}</text>
              <text class="student-no">{{ item.studentNo }}</text>
            </view>
            <view class="student-progress">
              <text class="rate">{{ item.rate }}%</text>
              <text class="status">办理中</text>
            </view>
            <text class="arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 退寝报表 -->
    <view class="report-content" v-else>
      <view class="overview-card card">
        <view class="overview-header">
          <view class="overview-item">
            <text class="value">{{ checkoutStats.totalRooms }}</text>
            <text class="label">负责寝室</text>
          </view>
          <view class="overview-item">
            <text class="value completed">{{ checkoutStats.checkedOut }}</text>
            <text class="label">已退寝</text>
          </view>
          <view class="overview-item">
            <text class="value in-progress">{{ checkoutStats.pending }}</text>
            <text class="label">待退寝</text>
          </view>
        </view>
        <view class="progress-section">
          <view class="progress-bar">
            <view class="progress-fill" :style="{ width: checkoutRate + '%' }"></view>
          </view>
          <text class="progress-text">退寝率 {{ checkoutRate }}%</text>
        </view>
      </view>

      <!-- 楼栋统计 -->
      <view class="module-card card">
        <view class="card-header">
          <text class="title">楼栋统计</text>
        </view>
        <view class="module-list">
          <view class="module-item" v-for="(item, index) in checkoutStats.buildings" :key="index">
            <view class="module-info">
              <text class="name">{{ item.buildingName }}</text>
              <view class="progress-wrap">
                <view class="mini-progress">
                  <view class="mini-fill" :style="{ width: getBuildingRate(item) + '%' }"></view>
                </view>
                <text class="rate">{{ getBuildingRate(item) }}%</text>
              </view>
            </view>
            <view class="module-count">
              <text class="completed">{{ item.checkedOut }}</text>
              <text class="total">/{{ item.total }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { teacherApi } from '@/api/teacher'
import type { CheckoutStats } from '@/api/teacher'

const currentTab = ref<'leave' | 'checkout'>('leave')

const leaveStats = ref({
  total: 128,
  completed: 42,
  inProgress: 86,
  rate: 33
})

const moduleStats = ref([
  { name: '信息确认', completed: 125, total: 128, rate: 98 },
  { name: '财务清算', completed: 105, total: 128, rate: 82 },
  { name: '图书归还', completed: 82, total: 128, rate: 64 },
  { name: '退寝办理', completed: 54, total: 128, rate: 42 },
  { name: '证书领取', completed: 26, total: 128, rate: 20 }
])

const pendingStudents = ref([
  { name: '张三', studentNo: '2022010001', rate: 67 },
  { name: '李四', studentNo: '2022010002', rate: 33 },
  { name: '王五', studentNo: '2022010003', rate: 0 }
])

const checkoutStats = ref<CheckoutStats>({
  totalRooms: 45,
  checkedOut: 38,
  pending: 7,
  delayed: 2,
  buildings: [
    { buildingName: 'A区3号楼', total: 28, checkedOut: 25, pending: 3 },
    { buildingName: 'B区1号楼', total: 17, checkedOut: 13, pending: 4 }
  ]
})

const checkoutRate = computed(() => {
  if (!checkoutStats.value.totalRooms) return 0
  return Math.round((checkoutStats.value.checkedOut / checkoutStats.value.totalRooms) * 100)
})

const getBuildingRate = (building: { total: number; checkedOut: number }) => {
  if (!building.total) return 0
  return Math.round((building.checkedOut / building.total) * 100)
}

const goToStudentDetail = (item: { studentNo: string }) => {
  uni.navigateTo({
    url: `/pages/teacher/student-detail/index?code=${item.studentNo}`
  })
}

onMounted(async () => {
  try {
    const statsData = await teacherApi.getCheckoutStats()
    checkoutStats.value = statsData
  } catch {
    // Keep defaults
  }
})
</script>

<style lang="scss" scoped>
.teacher-report {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
}

.page-header {
  background: #fff;

  .header-tabs {
    display: flex;
    border-bottom: 1rpx solid #f0f0f0;

    .tab-item {
      flex: 1;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 32rpx;
      position: relative;

      &.active {
        .tab-text { color: #07c160; font-weight: 600; }

        &::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 60rpx;
          height: 4rpx;
          background: #07c160;
        }
      }

      .tab-text { font-size: 32rpx; color: #666; }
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

.overview-card {
  .overview-header {
    display: flex;
    justify-content: space-around;
    padding-bottom: 32rpx;
    border-bottom: 1rpx solid #f0f0f0;
    margin-bottom: 32rpx;

    .overview-item {
      display: flex;
      flex-direction: column;
      align-items: center;

      .value {
        font-size: 48rpx;
        font-weight: 700;
        color: #333;
        margin-bottom: 8rpx;

        &.completed { color: #07c160; }
        &.in-progress { color: #1890ff; }
      }

      .label { font-size: 26rpx; color: #999; }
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
        background: #07c160;
        border-radius: 6rpx;
      }
    }

    .progress-text {
      font-size: 28rpx;
      color: #07c160;
      text-align: center;
    }
  }
}

.module-card {
  .module-list {
    .module-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20rpx 0;
      border-bottom: 1rpx solid #f0f0f0;

      &:last-child { border-bottom: none; }

      .module-info {
        flex: 1;

        .name {
          font-size: 28rpx;
          color: #333;
          margin-bottom: 12rpx;
        }

        .progress-wrap {
          display: flex;
          align-items: center;
          gap: 16rpx;

          .mini-progress {
            flex: 1;
            height: 8rpx;
            background: #e8e8e8;
            border-radius: 4rpx;
            overflow: hidden;

            .mini-fill {
              height: 100%;
              background: #07c160;
              border-radius: 4rpx;
            }
          }

          .rate {
            font-size: 24rpx;
            color: #07c160;
            width: 80rpx;
          }
        }
      }

      .module-count {
        text-align: right;

        .completed { font-size: 36rpx; font-weight: 600; color: #07c160; }
        .total { font-size: 28rpx; color: #999; }
      }
    }
  }
}

.pending-card {
  .student-list {
    .student-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24rpx 0;
      border-bottom: 1rpx solid #f0f0f0;

      &:last-child { border-bottom: none; }

      .student-info {
        .name { font-size: 30rpx; color: #333; margin-bottom: 4rpx; display: block; }
        .student-no { font-size: 24rpx; color: #999; }
      }

      .student-progress {
        text-align: right;
        margin-right: 16rpx;

        .rate { font-size: 28rpx; font-weight: 600; color: #1890ff; display: block; }
        .status { font-size: 24rpx; color: #999; }
      }

      .arrow { font-size: 28rpx; color: #ccc; }
    }
  }
}
</style>

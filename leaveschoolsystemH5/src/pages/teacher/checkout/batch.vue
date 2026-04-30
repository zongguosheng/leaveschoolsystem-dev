<template>
  <view class="batch-checkout-page">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="nav-back" @click="goBack">
        <text class="icon">‹</text>
      </view>
      <text class="title">统一退寝</text>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 筛选栏 -->
    <view class="filter-section">
      <view class="filter-row">
        <view class="filter-item">
          <text class="filter-label">楼栋</text>
          <picker
            mode="selector"
            :range="buildingOptions"
            :value="selectedBuildingIndex"
            @change="onBuildingChange"
          >
            <view class="picker-value">
              <text>{{ selectedBuilding || '请选择' }}</text>
              <text class="arrow">▼</text>
            </view>
          </picker>
        </view>
        <view class="filter-item">
          <text class="filter-label">寝室类型</text>
          <picker
            mode="selector"
            :range="roomTypeOptions"
            :value="selectedRoomTypeIndex"
            @change="onRoomTypeChange"
          >
            <view class="picker-value">
              <text>{{ selectedRoomType || '全部' }}</text>
              <text class="arrow">▼</text>
            </view>
          </picker>
        </view>
      </view>
      <view class="search-box">
        <text class="search-icon">🔍</text>
        <input
          v-model="searchKeyword"
          placeholder="搜索姓名/学号/寝室"
          class="search-input"
          @confirm="handleSearch"
        />
        <text class="search-btn" @click="handleSearch">搜索</text>
      </view>
    </view>

    <!-- 统计栏 -->
    <view class="stats-bar">
      <text class="stats-text">共 {{ filteredStudents.length }} 人</text>
      <text class="stats-text" v-if="selectedStudents.length > 0">
        已选 {{ selectedStudents.length }} 人
      </text>
      <text class="select-all" @click="toggleSelectAll">
        {{ isAllSelected ? '取消全选' : '全选' }}
      </text>
    </view>

    <!-- 学生列表 -->
    <scroll-view class="student-list" scroll-y @scrolltolower="loadMore">
      <view
        v-for="student in filteredStudents"
        :key="student.studentNo"
        class="student-item"
        :class="{ selected: selectedStudents.includes(student.studentNo) }"
        @click="toggleSelect(student.studentNo)"
      >
        <view class="checkbox">
          <text v-if="selectedStudents.includes(student.studentNo)">✓</text>
        </view>
        <view class="student-info">
          <view class="info-row">
            <text class="student-name">{{ student.name }}</text>
            <text class="student-no">{{ student.studentNo }}</text>
          </view>
          <view class="info-row">
            <text class="dormitory">{{ student.dormitory }}</text>
            <text class="status" :class="student.status">{{ getStatusText(student.status) }}</text>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view class="empty-state" v-if="filteredStudents.length === 0">
        <text class="empty-icon">📭</text>
        <text class="empty-text">暂无符合条件的学生</text>
      </view>

      <!-- 加载更多 -->
      <view class="load-more" v-if="hasMore">
        <text @click="loadMore">加载更多</text>
      </view>
    </scroll-view>

    <!-- 底部操作栏 -->
    <view class="action-bar">
      <view class="selected-info">
        <text class="selected-count">已选 {{ selectedStudents.length }} 人</text>
        <text class="clear-btn" v-if="selectedStudents.length > 0" @click="clearSelection">清空</text>
      </view>
      <button
        class="btn-confirm"
        :disabled="selectedStudents.length === 0"
        :loading="isProcessing"
        @click="handleBatchCheckout"
      >
        {{ isProcessing ? '办理中...' : '确认批量退寝' }}
      </button>
    </view>

    <!-- 确认弹窗 -->
    <view class="confirm-modal" v-if="showConfirmModal">
      <view class="modal-mask" @click="closeConfirmModal"></view>
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">确认批量退寝</text>
          <text class="modal-close" @click="closeConfirmModal">×</text>
        </view>
        <view class="modal-body">
          <text class="confirm-text">
            确定为选中的 <text class="highlight">{{ selectedStudents.length }}</text> 位学生办理退寝吗？
          </text>
          <view class="student-preview">
            <text
              v-for="no in selectedStudents.slice(0, 5)"
              :key="no"
              class="preview-item"
            >
              {{ getStudentName(no) }}
            </text>
            <text v-if="selectedStudents.length > 5" class="preview-more">
              等 {{ selectedStudents.length }} 人
            </text>
          </view>
          <view class="remark-box">
            <text class="remark-label">备注 (可选)</text>
            <textarea
              v-model="checkoutRemark"
              placeholder="请输入备注信息"
              class="remark-input"
              rows="3"
            />
          </view>
        </view>
        <view class="modal-footer">
          <button class="btn-cancel" @click="closeConfirmModal">取消</button>
          <button class="btn-confirm" :loading="isProcessing" @click="confirmBatchCheckout">
            确认办理
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

interface Student {
  studentNo: string
  name: string
  dormitory: string
  building: string
  roomType: string
  status: 'not_started' | 'in_progress' | 'completed'
}

// 楼栋选项
const buildingOptions = ref(['全部', 'A区1号楼', 'A区2号楼', 'A区3号楼', 'B区1号楼', 'B区2号楼'])
const selectedBuildingIndex = ref(0)
const selectedBuilding = computed(() => buildingOptions.value[selectedBuildingIndex.value])

// 寝室类型选项
const roomTypeOptions = ref(['全部', '四人间', '六人间', '八人间'])
const selectedRoomTypeIndex = ref(0)
const selectedRoomType = computed(() => roomTypeOptions.value[selectedRoomTypeIndex.value])

// 搜索关键词
const searchKeyword = ref('')

// 学生列表
const allStudents = ref<Student[]>([])
const page = ref(1)
const pageSize = 20
const hasMore = ref(true)

// 选中的学生
const selectedStudents = ref<string[]>([])

// 弹窗状态
const showConfirmModal = ref(false)
const checkoutRemark = ref('')
const isProcessing = ref(false)

onMounted(() => {
  loadStudents()
})

// 加载学生列表
const loadStudents = async (reset = true) => {
  if (reset) {
    page.value = 1
    allStudents.value = []
  }

  // 模拟API调用
  await new Promise(resolve => setTimeout(resolve, 500))

  // 模拟数据
  const mockStudents: Student[] = []
  const buildings = ['A区1号楼', 'A区2号楼', 'A区3号楼']
  const roomTypes = ['四人间', '六人间']

  for (let i = 0; i < pageSize; i++) {
    const index = (page.value - 1) * pageSize + i
    if (index >= 50) {
      hasMore.value = false
      break
    }

    const building = buildings[Math.floor(Math.random() * buildings.length)]
    const roomNo = Math.floor(Math.random() * 500) + 101

    mockStudents.push({
      studentNo: `202201${String(index + 1).padStart(4, '0')}`,
      name: `学生${index + 1}`,
      dormitory: `${building}${roomNo}室`,
      building,
      roomType: roomTypes[Math.floor(Math.random() * roomTypes.length)],
      status: Math.random() > 0.7 ? 'completed' : (Math.random() > 0.5 ? 'in_progress' : 'not_started')
    })
  }

  allStudents.value.push(...mockStudents)
  page.value++
}

// 加载更多
const loadMore = () => {
  if (hasMore.value) {
    loadStudents(false)
  }
}

// 筛选后的学生
const filteredStudents = computed(() => {
  let result = allStudents.value

  // 按楼栋筛选
  if (selectedBuilding.value && selectedBuilding.value !== '全部') {
    result = result.filter(s => s.building === selectedBuilding.value)
  }

  // 按寝室类型筛选
  if (selectedRoomType.value && selectedRoomType.value !== '全部') {
    result = result.filter(s => s.roomType === selectedRoomType.value)
  }

  // 按关键词搜索
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(s =>
      s.name.includes(keyword) ||
      s.studentNo.includes(keyword) ||
      s.dormitory.includes(keyword)
    )
  }

  return result
})

// 全选状态
const isAllSelected = computed(() => {
  if (filteredStudents.value.length === 0) return false
  return filteredStudents.value.every(s => selectedStudents.value.includes(s.studentNo))
})

// 楼栋选择变化
const onBuildingChange = (e: any) => {
  selectedBuildingIndex.value = e.detail.value
}

// 寝室类型选择变化
const onRoomTypeChange = (e: any) => {
  selectedRoomTypeIndex.value = e.detail.value
}

// 搜索
const handleSearch = () => {
  // 搜索时重置页码
  loadStudents(true)
}

// 切换选中
const toggleSelect = (studentNo: string) => {
  const index = selectedStudents.value.indexOf(studentNo)
  if (index > -1) {
    selectedStudents.value.splice(index, 1)
  } else {
    selectedStudents.value.push(studentNo)
  }
}

// 全选/取消全选
const toggleSelectAll = () => {
  if (isAllSelected.value) {
    // 取消全选（只取消当前筛选结果中的）
    filteredStudents.value.forEach(s => {
      const index = selectedStudents.value.indexOf(s.studentNo)
      if (index > -1) {
        selectedStudents.value.splice(index, 1)
      }
    })
  } else {
    // 全选（只选中当前筛选结果中的）
    filteredStudents.value.forEach(s => {
      if (!selectedStudents.value.includes(s.studentNo)) {
        selectedStudents.value.push(s.studentNo)
      }
    })
  }
}

// 清空选择
const clearSelection = () => {
  selectedStudents.value = []
}

// 获取状态文本
const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    'not_started': '未开始',
    'in_progress': '办理中',
    'completed': '已退寝'
  }
  return map[status] || '未知'
}

// 获取学生姓名
const getStudentName = (studentNo: string) => {
  const student = allStudents.value.find(s => s.studentNo === studentNo)
  return student ? student.name : studentNo
}

// 处理批量退寝
const handleBatchCheckout = () => {
  if (selectedStudents.value.length === 0) return
  checkoutRemark.value = ''
  showConfirmModal.value = true
}

// 关闭确认弹窗
const closeConfirmModal = () => {
  showConfirmModal.value = false
  checkoutRemark.value = ''
}

// 确认批量退寝
const confirmBatchCheckout = async () => {
  isProcessing.value = true

  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 关闭弹窗
    closeConfirmModal()

    // 清空选择
    selectedStudents.value = []

    // 显示成功提示
    uni.showToast({
      title: '批量退寝成功',
      icon: 'success',
      duration: 2000
    })

    // 刷新列表
    loadStudents(true)

  } catch (error: any) {
    uni.showToast({
      title: error.message || '办理失败',
      icon: 'none'
    })
  } finally {
    isProcessing.value = false
  }
}

// 返回
const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.batch-checkout-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 140rpx;
}

// 页面头部
.page-header {
  background: #fff;
  padding: 32rpx 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1rpx solid #f0f0f0;

  .nav-back,
  .nav-placeholder {
    width: 80rpx;
    height: 60rpx;
    display: flex;
    align-items: center;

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

// 筛选栏
.filter-section {
  background: #fff;
  padding: 24rpx;
  margin-bottom: 16rpx;

  .filter-row {
    display: flex;
    gap: 24rpx;
    margin-bottom: 24rpx;

    .filter-item {
      flex: 1;

      .filter-label {
        font-size: 24rpx;
        color: #999;
        margin-bottom: 12rpx;
        display: block;
      }

      .picker-value {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 72rpx;
        background: #f8f8f8;
        border-radius: 8rpx;
        padding: 0 24rpx;
        font-size: 28rpx;
        color: #333;

        .arrow {
          font-size: 20rpx;
          color: #999;
        }
      }
    }
  }

  .search-box {
    display: flex;
    align-items: center;
    background: #f8f8f8;
    border-radius: 36rpx;
    padding: 0 24rpx;
    height: 72rpx;

    .search-icon {
      font-size: 28rpx;
      color: #999;
      margin-right: 16rpx;
    }

    .search-input {
      flex: 1;
      font-size: 28rpx;
      color: #333;
      border: none;
      background: transparent;
    }

    .search-btn {
      font-size: 28rpx;
      color: #07c160;
      padding: 8rpx 16rpx;
    }
  }
}

// 统计栏
.stats-bar {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  background: #fff;
  margin-bottom: 2rpx;

  .stats-text {
    font-size: 26rpx;
    color: #666;
    margin-right: 24rpx;
  }

  .select-all {
    margin-left: auto;
    font-size: 28rpx;
    color: #07c160;
    padding: 8rpx 16rpx;
  }
}

// 学生列表
.student-list {
  height: calc(100vh - 400rpx);
  background: #fff;

  .student-item {
    display: flex;
    align-items: center;
    padding: 24rpx;
    border-bottom: 1rpx solid #f5f5f5;

    &.selected {
      background: rgba(7, 193, 96, 0.05);
    }

    .checkbox {
      width: 48rpx;
      height: 48rpx;
      border: 2rpx solid #ddd;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 24rpx;
      font-size: 24rpx;
      color: #fff;

      &:has(text) {
        background: #07c160;
        border-color: #07c160;
      }
    }

    .student-info {
      flex: 1;

      .info-row {
        display: flex;
        align-items: center;
        margin-bottom: 8rpx;

        &:last-child {
          margin-bottom: 0;
        }

        .student-name {
          font-size: 32rpx;
          font-weight: 500;
          color: #333;
          margin-right: 16rpx;
        }

        .student-no {
          font-size: 26rpx;
          color: #999;
        }

        .dormitory {
          font-size: 26rpx;
          color: #666;
          flex: 1;
        }

        .status {
          font-size: 24rpx;
          padding: 4rpx 12rpx;
          border-radius: 8rpx;

          &.not_started {
            background: rgba(153, 153, 153, 0.1);
            color: #999;
          }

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
    }
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 200rpx 40rpx;

    .empty-icon {
      font-size: 120rpx;
      margin-bottom: 32rpx;
    }

    .empty-text {
      font-size: 30rpx;
      color: #999;
    }
  }

  .load-more {
    text-align: center;
    padding: 32rpx;
    font-size: 28rpx;
    color: #07c160;
  }
}

// 底部操作栏
.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  padding: 24rpx 32rpx;
  background: #fff;
  border-top: 1rpx solid #f0f0f0;

  .selected-info {
    flex: 1;
    display: flex;
    flex-direction: column;

    .selected-count {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
    }

    .clear-btn {
      font-size: 24rpx;
      color: #999;
      margin-top: 4rpx;
    }
  }

  .btn-confirm {
    width: 280rpx;
    height: 88rpx;
    line-height: 88rpx;
    background: #07c160;
    color: #fff;
    border-radius: 44rpx;
    font-size: 30rpx;
    font-weight: 500;
    border: none;

    &:disabled {
      background: #ccc;
    }
  }
}

// 确认弹窗
.confirm-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  justify-content: center;

  .modal-mask {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
  }

  .modal-content {
    position: relative;
    width: 100%;
    max-height: 80vh;
    background: #fff;
    border-radius: 32rpx 32rpx 0 0;
    animation: slideUp 0.3s ease;

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 32rpx;
      border-bottom: 1rpx solid #f0f0f0;

      .modal-title {
        font-size: 34rpx;
        font-weight: 600;
        color: #333;
      }

      .modal-close {
        font-size: 48rpx;
        color: #999;
        line-height: 1;
      }
    }

    .modal-body {
      padding: 32rpx;
      max-height: 60vh;
      overflow-y: auto;

      .confirm-text {
        font-size: 30rpx;
        color: #333;
        line-height: 1.6;

        .highlight {
          color: #07c160;
          font-weight: 600;
        }
      }

      .student-preview {
        display: flex;
        flex-wrap: wrap;
        gap: 16rpx;
        margin: 32rpx 0;
        padding: 24rpx;
        background: #f8f8f8;
        border-radius: 12rpx;

        .preview-item {
          font-size: 26rpx;
          color: #666;
          padding: 8rpx 16rpx;
          background: #fff;
          border-radius: 8rpx;
        }

        .preview-more {
          font-size: 26rpx;
          color: #999;
        }
      }

      .remark-box {
        .remark-label {
          font-size: 28rpx;
          color: #666;
          margin-bottom: 16rpx;
          display: block;
        }

        .remark-input {
          width: 100%;
          height: 160rpx;
          background: #f8f8f8;
          border-radius: 12rpx;
          padding: 24rpx;
          font-size: 28rpx;
          border: none;
        }
      }
    }

    .modal-footer {
      display: flex;
      gap: 24rpx;
      padding: 24rpx 32rpx 48rpx;

      button {
        flex: 1;
        height: 88rpx;
        line-height: 88rpx;
        border-radius: 44rpx;
        font-size: 30rpx;
        border: none;
        font-weight: 500;

        &.btn-cancel {
          background: #f5f5f5;
          color: #666;
        }

        &.btn-confirm {
          background: #07c160;
          color: #fff;
        }
      }
    }
  }
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}
</style>

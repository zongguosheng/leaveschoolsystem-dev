<template>
  <view class="finance-process-page">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="nav-back" @click="goBack">
        <text class="icon">‹</text>
      </view>
      <text class="title">财务清算</text>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 加载中 -->
    <view class="loading-state" v-if="isLoading">
      <view class="loading-spinner"></view>
      <text class="loading-text">加载中...</text>
    </view>

    <!-- 主内容 -->
    <template v-else-if="student">
      <!-- 学生信息卡片（简洁版） -->
      <view class="student-mini-card">
        <view class="student-basic">
          <text class="name">{{ student.name }}</text>
          <text class="student-no">{{ student.studentNo }}</text>
        </view>
        <view class="student-meta">
          <text class="dept">{{ student.department }}</text>
          <text class="class">{{ student.class }}</text>
        </view>
      </view>

      <!-- 当前环节状态 -->
      <view class="node-status-section" :class="nodeStatus">
        <view class="status-header">
          <view class="status-icon">{{ getStatusIcon(nodeStatus) }}</view>
          <view class="status-info">
            <text class="status-text">{{ getStatusText(nodeStatus) }}</text>
            <text class="status-desc">{{ getStatusDesc(nodeStatus) }}</text>
          </view>
        </view>
      </view>

      <!-- 可办理状态 - 显示办理区域 -->
      <template v-if="canProcess">
        <!-- 费用清单 -->
        <view class="fee-card card">
          <view class="card-header">
            <text class="title">费用清单</text>
            <text class="status" :class="feeInfo.totalAmount <= 0 ? 'clear' : 'owed'">
              {{ feeInfo.totalAmount <= 0 ? '无欠费' : '有欠费' }}
            </text>
          </view>

          <view class="fee-list">
            <view
              v-for="(item, index) in feeInfo.items"
              :key="index"
              class="fee-item"
            >
              <text class="fee-name">{{ item.name }}</text>
              <text class="fee-amount" :class="item.amount > 0 ? 'owed' : 'clear'">
                {{ item.amount > 0 ? '+' : '' }}{{ item.amount.toFixed(2) }} 元
              </text>
            </view>
          </view>

          <view class="fee-total">
            <text class="label">应缴金额</text>
            <text class="amount" :class="feeInfo.totalAmount > 0 ? 'owed' : 'clear'">
              {{ feeInfo.totalAmount.toFixed(2) }} 元
            </text>
          </view>

          <view class="fee-notice" v-if="feeInfo.totalAmount > 0">
            <text class="notice-icon">⚠️</text>
            <text class="notice-text">该学生有欠费，请先引导学生完成缴费</text>
          </view>

          <view class="fee-notice success" v-else>
            <text class="notice-icon">✓</text>
            <text class="notice-text">该学生无欠费，可直接办理</text>
          </view>
        </view>

        <!-- 办理确认 -->
        <view class="process-card card">
          <view class="card-header">
            <text class="title">财务清算确认</text>
          </view>

          <!-- 确认清单 -->
          <view class="check-section">
            <text class="section-title">请确认以下事项：</text>
            <view class="check-list">
              <view
                v-for="(item, index) in checkItems"
                :key="index"
                class="check-item"
                :class="{ checked: item.checked }"
                @click="toggleCheckItem(index)"
              >
                <view class="check-box">
                  <text v-if="item.checked">✓</text>
                </view>
                <text class="check-text">{{ item.text }}</text>
              </view>
            </view>
          </view>

          <!-- 缴费凭证上传 -->
          <view class="voucher-section" v-if="feeInfo.totalAmount > 0">
            <text class="section-title">
              缴费凭证
              <text class="optional">(可选)</text>
            </text>
            <view class="upload-area" @click="uploadVoucher">
              <view class="upload-placeholder" v-if="!voucherImage">
                <text class="upload-icon">📷</text>
                <text class="upload-text">点击上传缴费凭证</text>
              </view>
              <image
                v-else
                class="voucher-image"
                :src="voucherImage"
                mode="aspectFit"
                @click="previewVoucher"
              />
            </view>
          </view>

          <!-- 备注 -->
          <view class="remark-section">
            <text class="section-title">备注 (可选)</text>
            <textarea
              v-model="remark"
              placeholder="如有特殊情况请在此说明"
              class="remark-input"
              rows="3"
            />
          </view>

          <!-- 确认按钮 -->
          <view class="action-section">
            <button
              class="btn-confirm"
              @click="handleConfirm"
              :disabled="!canSubmit"
              :loading="isProcessing"
            >
              {{ isProcessing ? '办理中...' : '确认办理' }}
            </button>
            <text class="confirm-tip" v-if="!canSubmit">
              {{ getSubmitTip() }}
            </text>
          </view>
        </view>
      </template>

      <!-- 已办理状态 - 显示完成信息 -->
      <template v-else-if="nodeStatus === 'COMPLETED'">
        <view class="completed-card card">
          <view class="completed-header">
            <view class="completed-icon">✓</view>
            <text class="completed-title">财务清算已办理</text>
          </view>
          <view class="completed-info">
            <view class="info-row">
              <text class="label">清算金额</text>
              <text class="value clear">{{ completedInfo?.amount?.toFixed(2) }} 元</text>
            </view>
            <view class="info-row">
              <text class="label">办理时间</text>
              <text class="value">{{ formatTime(completedInfo?.time) }}</text>
            </view>
            <view class="info-row">
              <text class="label">办理人</text>
              <text class="value">{{ completedInfo?.operator }}</text>
            </view>
            <view class="info-row" v-if="completedInfo?.remark">
              <text class="label">备注</text>
              <text class="value">{{ completedInfo?.remark }}</text>
            </view>
          </view>
        </view>

        <view class="next-actions">
          <button class="btn-secondary" @click="goToStudentDetail">
            查看学生完整办理进度
          </button>
          <button class="btn-primary" @click="scanNext">
            继续办理下一个
          </button>
        </view>
      </template>

      <!-- 锁定状态 -->
      <template v-else-if="nodeStatus === 'LOCKED'">
        <view class="locked-card card">
          <view class="locked-icon">🔒</view>
          <text class="locked-title">该环节暂未解锁</text>
          <text class="locked-desc">学生需完成前置环节后方可办理财务清算</text>
          <button class="btn-secondary" @click="goToStudentDetail">
            查看学生办理进度
          </button>
        </view>
      </template>
    </template>

    <!-- 空状态 -->
    <view class="empty-state" v-else-if="!isLoading && errorMsg">
      <text class="empty-icon">⚠️</text>
      <text class="empty-text">{{ errorMsg }}</text>
      <button class="btn-retry" @click="loadStudentInfo">重新加载</button>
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
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useMockScan } from '@/composables/use-mock-scan'
import MockScanDialog from '@/components/mock-scan-dialog.vue'

interface Student {
  name: string
  studentNo: string
  department: string
  class: string
  batchId: number
  nodeId: number
}

interface FeeItem {
  name: string
  amount: number
}

interface FeeInfo {
  items: FeeItem[]
  totalAmount: number
}

interface CompletedInfo {
  amount: number
  time: string
  operator: string
  remark?: string
}

// 页面状态
const isLoading = ref(false)
const errorMsg = ref('')
const student = ref<Student | null>(null)
const nodeStatus = ref<'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'LOCKED'>('PENDING')
const canProcess = ref(false)

// 费用信息
const feeInfo = ref<FeeInfo>({
  items: [],
  totalAmount: 0
})

// 检查项
const checkItems = ref([
  { text: '该学生已确认无欠费或已缴清所有费用', checked: false },
  { text: '该学生无未缴的学费、住宿费', checked: false },
  { text: '该学生无未缴的图书、实验等费用', checked: false }
])

// 凭证图片
const voucherImage = ref('')

// 备注
const remark = ref('')
const isProcessing = ref(false)

// 完成信息
const completedInfo = ref<CompletedInfo | null>(null)

const { showMockScan, handleScan: mockHandleScan, handleMockScanResult } = useMockScan()

onLoad((options) => {
  const studentNo = options?.studentNo
  const batchId = Number(options?.batchId)
  const nodeId = Number(options?.nodeId)
  const fromQR = options?.fromQR === 'true'

  if (studentNo) {
    loadStudentInfo(studentNo, batchId, nodeId, fromQR)
  } else {
    errorMsg.value = '缺少学生信息参数'
  }
})

// 加载学生信息
const loadStudentInfo = async (
  studentNo: string,
  batchId: number,
  nodeId: number,
  fromQR: boolean
) => {
  isLoading.value = true
  errorMsg.value = ''

  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 600))

    // 模拟数据
    student.value = {
      name: '张三',
      studentNo: studentNo || '2022010001',
      department: '计算机学院',
      class: '软件2201班',
      batchId: batchId || 1,
      nodeId: nodeId || 3
    }

    // 模拟费用信息（有欠费情况）
    feeInfo.value = {
      items: [
        { name: '学费', amount: 0 },
        { name: '住宿费', amount: 1200.00 },
        { name: '教材费', amount: 0 },
        { name: '实验材料费', amount: 0 }
      ],
      totalAmount: 1200.00
    }

    // 根据来源不同设置不同状态
    if (fromQR) {
      nodeStatus.value = 'IN_PROGRESS'
      canProcess.value = true
    } else {
      nodeStatus.value = 'IN_PROGRESS'
      canProcess.value = true
    }

  } catch (error: any) {
    errorMsg.value = error.message || '加载失败，请重试'
  } finally {
    isLoading.value = false
  }
}

// 切换检查项
const toggleCheckItem = (index: number) => {
  checkItems.value[index].checked = !checkItems.value[index].checked
}

// 是否可以提交
const canSubmit = computed(() => {
  return checkItems.value.every(item => item.checked)
})

// 获取提交提示
const getSubmitTip = () => {
  const uncheckedCount = checkItems.value.filter(item => !item.checked).length
  if (uncheckedCount > 0) {
    return `请完成所有确认事项（还剩 ${uncheckedCount} 项）`
  }
  return ''
}

// 上传凭证
const uploadVoucher = () => {
  uni.chooseImage({
    count: 1,
    success: (res) => {
      voucherImage.value = res.tempFilePaths[0]
    }
  })
}

// 预览凭证
const previewVoucher = () => {
  if (voucherImage.value) {
    uni.previewImage({
      urls: [voucherImage.value]
    })
  }
}

// 确认办理
const handleConfirm = async () => {
  if (!canSubmit.value) return

  // 确认弹窗
  const { confirm } = await uni.showModal({
    title: '确认办理',
    content: `确定为 ${student.value?.name} 办理财务清算吗？\n\n清算金额：${feeInfo.value.totalAmount.toFixed(2)} 元`,
    confirmText: '确认办理',
    cancelText: '取消'
  })

  if (!confirm) return

  isProcessing.value = true

  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 800))

    // 更新状态
    nodeStatus.value = 'COMPLETED'
    canProcess.value = false
    completedInfo.value = {
      amount: feeInfo.value.totalAmount,
      time: new Date().toISOString(),
      operator: '当前教师',
      remark: remark.value || undefined
    }

    // 显示成功提示
    uni.showToast({
      title: '办理成功',
      icon: 'success',
      duration: 2000
    })

  } catch (error: any) {
    uni.showToast({
      title: error.message || '办理失败',
      icon: 'none'
    })
  } finally {
    isProcessing.value = false
  }
}

// 获取状态图标
const getStatusIcon = (status: string) => {
  const iconMap: Record<string, string> = {
    PENDING: '💰',
    IN_PROGRESS: '◐',
    COMPLETED: '✓',
    LOCKED: '🔒'
  }
  return iconMap[status] || '○'
}

// 获取状态文本
const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    PENDING: '未办理',
    IN_PROGRESS: '待办理',
    COMPLETED: '已办理',
    LOCKED: '未解锁'
  }
  return textMap[status] || '未知'
}

// 获取状态描述
const getStatusDesc = (status: string) => {
  const descMap: Record<string, string> = {
    PENDING: '该学生尚未开始办理财务清算',
    IN_PROGRESS: '请确认学生已完成费用清算',
    COMPLETED: '该学生财务清算已完成',
    LOCKED: '请先完成前置环节办理'
  }
  return descMap[status] || ''
}

// 格式化时间
const formatTime = (time?: string) => {
  if (!time) return ''
  const date = new Date(time)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 页面操作
const goBack = () => {
  uni.navigateBack()
}

const goToStudentDetail = () => {
  uni.navigateTo({
    url: `/pages/teacher/student-detail/index?code=${student.value?.studentNo}`
  })
}

const scanNext = () => {
  mockHandleScan()
}
</script>

<style lang="scss" scoped>
.finance-process-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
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

// 加载中
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 200rpx 40rpx;

  .loading-spinner {
    width: 80rpx;
    height: 80rpx;
    border: 6rpx solid #f3f3f3;
    border-top-color: #07c160;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  .loading-text {
    margin-top: 32rpx;
    font-size: 28rpx;
    color: #999;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

// 学生信息卡片（简洁版）
.student-mini-card {
  background: linear-gradient(135deg, #ff9900 0%, #ffba00 100%);
  margin: 24rpx 24rpx 0;
  padding: 32rpx;
  border-radius: 16rpx;

  .student-basic {
    display: flex;
    align-items: baseline;
    gap: 16rpx;
    margin-bottom: 16rpx;

    .name {
      font-size: 40rpx;
      font-weight: 600;
      color: #fff;
    }

    .student-no {
      font-size: 28rpx;
      color: rgba(255, 255, 255, 0.8);
    }
  }

  .student-meta {
    display: flex;
    gap: 24rpx;

    text {
      font-size: 26rpx;
      color: rgba(255, 255, 255, 0.9);
    }
  }
}

// 环节状态
.node-status-section {
  margin: 24rpx;
  padding: 32rpx;
  border-radius: 16rpx;
  background: #fff;

  &.PENDING {
    background: rgba(153, 153, 153, 0.05);
  }

  &.IN_PROGRESS {
    background: rgba(255, 153, 0, 0.05);
  }

  &.COMPLETED {
    background: rgba(7, 193, 96, 0.05);
  }

  &.LOCKED {
    background: rgba(153, 153, 153, 0.05);
  }

  .status-header {
    display: flex;
    align-items: center;
    gap: 24rpx;

    .status-icon {
      width: 100rpx;
      height: 100rpx;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 48rpx;
      background: rgba(255, 255, 255, 0.5);
    }

    .status-info {
      flex: 1;

      .status-text {
        font-size: 34rpx;
        font-weight: 600;
        color: #333;
        display: block;
        margin-bottom: 8rpx;
      }

      .status-desc {
        font-size: 26rpx;
        color: #666;
      }
    }
  }
}

// 卡片通用样式
.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 0 24rpx 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

// 费用卡片
.fee-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32rpx;

    .title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
    }

    .status {
      font-size: 24rpx;
      padding: 8rpx 20rpx;
      border-radius: 8rpx;
      font-weight: 500;

      &.clear {
        background: rgba(7, 193, 96, 0.1);
        color: #07c160;
      }

      &.owed {
        background: rgba(255, 77, 79, 0.1);
        color: #ff4d4f;
      }
    }
  }

  .fee-list {
    margin-bottom: 24rpx;

    .fee-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20rpx 0;
      border-bottom: 1rpx solid #f5f5f5;

      &:last-child {
        border-bottom: none;
      }

      .fee-name {
        font-size: 28rpx;
        color: #333;
      }

      .fee-amount {
        font-size: 28rpx;
        font-weight: 500;

        &.clear {
          color: #07c160;
        }

        &.owed {
          color: #ff4d4f;
        }
      }
    }
  }

  .fee-total {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 0;
    margin-top: 16rpx;
    border-top: 2rpx solid #f0f0f0;

    .label {
      font-size: 30rpx;
      font-weight: 600;
      color: #333;
    }

    .amount {
      font-size: 36rpx;
      font-weight: 600;

      &.clear {
        color: #07c160;
      }

      &.owed {
        color: #ff4d4f;
      }
    }
  }

  .fee-notice {
    display: flex;
    align-items: center;
    gap: 12rpx;
    padding: 20rpx;
    border-radius: 12rpx;
    margin-top: 24rpx;

    &.success {
      background: rgba(7, 193, 96, 0.1);
    }

    &:not(.success) {
      background: rgba(255, 77, 79, 0.1);
    }

    .notice-icon {
      font-size: 32rpx;
    }

    .notice-text {
      flex: 1;
      font-size: 26rpx;
      color: #333;
      line-height: 1.5;
    }
  }
}

// 办理卡片
.process-card {
  .card-header {
    margin-bottom: 32rpx;

    .title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
    }
  }

  .check-section {
    margin-bottom: 32rpx;

    .section-title {
      font-size: 30rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 24rpx;
      display: block;
    }

    .check-list {
      .check-item {
        display: flex;
        align-items: center;
        padding: 20rpx 0;
        border-bottom: 1rpx solid #f5f5f5;

        &:last-child {
          border-bottom: none;
        }

        &.checked {
          .check-text {
            color: #07c160;
          }
        }

        .check-box {
          width: 44rpx;
          height: 44rpx;
          border: 2rpx solid #ddd;
          border-radius: 8rpx;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 20rpx;
          font-size: 28rpx;
          color: #07c160;

          &:active {
            background: rgba(7, 193, 96, 0.1);
          }
        }

        .check-text {
          flex: 1;
          font-size: 28rpx;
          color: #333;
          line-height: 1.5;
        }
      }
    }
  }

  .voucher-section {
    margin-bottom: 32rpx;

    .section-title {
      font-size: 30rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 24rpx;
      display: block;

      .optional {
        font-size: 24rpx;
        color: #999;
        font-weight: normal;
      }
    }

    .upload-area {
      border: 2rpx dashed #ddd;
      border-radius: 12rpx;
      overflow: hidden;

      .upload-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 64rpx 32rpx;

        .upload-icon {
          font-size: 60rpx;
          margin-bottom: 16rpx;
        }

        .upload-text {
          font-size: 28rpx;
          color: #999;
        }
      }

      .voucher-image {
        width: 100%;
        height: 400rpx;
        display: block;
      }
    }
  }

  .remark-section {
    margin-bottom: 32rpx;

    .section-title {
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

  .action-section {
    .btn-confirm {
      width: 100%;
      height: 88rpx;
      line-height: 88rpx;
      background: #07c160;
      color: #fff;
      border-radius: 44rpx;
      font-size: 32rpx;
      font-weight: 500;
      border: none;

      &:disabled {
        background: #ccc;
      }
    }

    .confirm-tip {
      text-align: center;
      font-size: 26rpx;
      color: #999;
      margin-top: 16rpx;
      display: block;
    }
  }
}

// 已完成卡片
.completed-card {
  .completed-header {
    display: flex;
    align-items: center;
    gap: 24rpx;
    margin-bottom: 32rpx;
    padding-bottom: 32rpx;
    border-bottom: 1rpx solid #f5f5f5;

    .completed-icon {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      background: #07c160;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 40rpx;
      color: #fff;
    }

    .completed-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #07c160;
    }
  }

  .completed-info {
    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 16rpx 0;

      .label {
        font-size: 28rpx;
        color: #666;
      }

      .value {
        font-size: 28rpx;
        color: #333;

        &.clear {
          color: #07c160;
          font-weight: 500;
        }
      }
    }
  }
}

// 锁定卡片
.locked-card {
  text-align: center;
  padding: 64rpx 48rpx;

  .locked-icon {
    font-size: 120rpx;
    margin-bottom: 32rpx;
  }

  .locked-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #999;
    margin-bottom: 16rpx;
    display: block;
  }

  .locked-desc {
    font-size: 28rpx;
    color: #999;
    margin-bottom: 48rpx;
    display: block;
  }

  .btn-secondary {
    width: 80%;
    height: 88rpx;
    line-height: 88rpx;
    background: #f5f5f5;
    color: #666;
    border-radius: 44rpx;
    font-size: 30rpx;
    border: none;
  }
}

// 下一步操作
.next-actions {
  display: flex;
  gap: 24rpx;
  padding: 0 24rpx;
  margin-top: 32rpx;

  button {
    flex: 1;
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    font-size: 30rpx;
    border: none;

    &.btn-primary {
      background: #07c160;
      color: #fff;
    }

    &.btn-secondary {
      background: #f5f5f5;
      color: #666;
    }
  }
}

// 空状态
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
    color: #666;
    margin-bottom: 32rpx;
  }

  .btn-retry {
    padding: 24rpx 48rpx;
    background: #07c160;
    color: #fff;
    border-radius: 44rpx;
    font-size: 30rpx;
    border: none;
  }
}
</style>

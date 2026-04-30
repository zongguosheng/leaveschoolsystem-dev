<template>
  <view class="completion-process-page">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="nav-back" @click="goBack">
        <text class="icon">‹</text>
      </view>
      <text class="title">离校办结办理</text>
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
        <!-- 办结条件检查 -->
        <view class="condition-card card">
          <view class="card-header">
            <text class="title">办结条件检查</text>
            <text class="status" :class="allRequiredCompleted ? 'ready' : 'pending'">
              {{ allRequiredCompleted ? '满足条件' : '条件不足' }}
            </text>
          </view>

          <view class="progress-summary">
            <view class="progress-ring">
              <text class="progress-text">{{ completionProgress }}%</text>
            </view>
            <view class="progress-detail">
              <text class="detail-item">
                <text class="label">必需环节：</text>
                <text class="value completed">{{ completedRequired }}/{{ totalRequired }}</text>
              </text>
              <text class="detail-item">
                <text class="label">可选环节：</text>
                <text class="value">{{ completedOptional }}/{{ totalOptional }}</text>
              </text>
            </view>
          </view>
        </view>

        <!-- 必需环节状态 -->
        <view class="nodes-card card">
          <view class="card-header">
            <text class="title">必需环节</text>
            <text class="subtitle">{{ completedRequired }}/{{ totalRequired }} 已完成</text>
          </view>
          <view class="node-list">
            <view
              v-for="node in requiredNodes"
              :key="node.nodeId"
              class="node-item"
              :class="{ completed: node.status === 'COMPLETED' }"
            >
              <view class="node-icon" :class="node.status">
                <text>{{ node.status === 'COMPLETED' ? '✓' : '○' }}</text>
              </view>
              <view class="node-content">
                <text class="node-name">{{ node.name }}</text>
                <text class="node-status" :class="node.status">{{ node.statusText }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 可选环节状态 -->
        <view class="nodes-card card">
          <view class="card-header">
            <text class="title">可选环节</text>
            <text class="subtitle">{{ completedOptional }}/{{ totalOptional }} 已完成</text>
          </view>
          <view class="node-list">
            <view
              v-for="node in optionalNodes"
              :key="node.nodeId"
              class="node-item"
              :class="{ completed: node.status === 'COMPLETED' }"
            >
              <view class="node-icon" :class="node.status">
                <text>{{ node.status === 'COMPLETED' ? '✓' : '○' }}</text>
              </view>
              <view class="node-content">
                <text class="node-name">{{ node.name }}</text>
                <text class="node-status" :class="node.status">{{ node.statusText }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 办结确认 -->
        <view class="process-card card">
          <view class="card-header">
            <text class="title">办结单生成确认</text>
          </view>

          <!-- 确认清单 -->
          <view class="confirm-section">
            <text class="section-title">请确认以下事项：</text>
            <view class="confirm-list">
              <view
                v-for="(item, index) in confirmItems"
                :key="index"
                class="confirm-item"
                :class="{ checked: item.checked }"
                @click="toggleConfirmItem(index)"
              >
                <view class="check-box">
                  <text v-if="item.checked">✓</text>
                </view>
                <text class="confirm-text">{{ item.text }}</text>
              </view>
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

          <!-- 警告提示 -->
          <view class="warning-box" v-if="!allRequiredCompleted">
            <text class="warning-icon">⚠️</text>
            <text class="warning-text">该学生还有必需环节未完成，暂不能办理离校办结</text>
          </view>

          <!-- 确认按钮 -->
          <view class="action-section">
            <button
              class="btn-confirm"
              @click="handleConfirm"
              :disabled="!canSubmit"
              :loading="isProcessing"
            >
              {{ isProcessing ? '办理中...' : '生成办结单' }}
            </button>
            <text class="confirm-tip" v-if="!canSubmit">
              {{ getSubmitTip() }}
            </text>
          </view>
        </view>
      </template>

      <!-- 已办理状态 - 显示办结单信息 -->
      <template v-else-if="nodeStatus === 'COMPLETED'">
        <view class="completion-slip-card card">
          <view class="slip-header">
            <view class="slip-icon">📋</view>
            <text class="slip-title">离校办结单</text>
            <view class="slip-status">已完成</view>
          </view>
          <view class="slip-content">
            <view class="slip-row">
              <text class="label">办结单号</text>
              <text class="value">{{ completionSlip?.slipNo }}</text>
            </view>
            <view class="slip-row">
              <text class="label">学生姓名</text>
              <text class="value">{{ student?.name }}</text>
            </view>
            <view class="slip-row">
              <text class="label">学号</text>
              <text class="value">{{ student?.studentNo }}</text>
            </view>
            <view class="slip-row">
              <text class="label">办结时间</text>
              <text class="value">{{ formatTime(completionSlip?.time) }}</text>
            </view>
            <view class="slip-row">
              <text class="label">办理人</text>
              <text class="value">{{ completionSlip?.operator }}</text>
            </view>
            <view class="divider"></view>
            <view class="slip-row">
              <text class="label">办结状态</text>
              <text class="value success">已办结</text>
            </view>
          </view>
        </view>

        <view class="completed-card card">
          <view class="completed-header">
            <view class="completed-icon">✓</view>
            <text class="completed-title">离校办结已办理</text>
          </view>
          <view class="completed-info">
            <view class="info-row">
              <text class="label">办结单号</text>
              <text class="value">{{ completionSlip?.slipNo }}</text>
            </view>
            <view class="info-row" v-if="completionSlip?.remark">
              <text class="label">备注</text>
              <text class="value">{{ completionSlip?.remark }}</text>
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
          <text class="locked-desc">学生需完成前置环节后方可办理离校办结</text>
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

interface ProcessNode {
  nodeId: number
  name: string
  isRequired: boolean
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
  statusText: string
}

interface CompletionSlip {
  slipNo: string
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

// 环节数据
const allNodes = ref<ProcessNode[]>([])

// 确认清单
const confirmItems = ref([
  { text: '该学生所有必需环节已全部完成', checked: false },
  { text: '学生信息已核实无误', checked: false },
  { text: '已确认学生无欠费、无未归还物品', checked: false },
  { text: '同意为该学生生成离校办结单', checked: false }
])
const remark = ref('')
const isProcessing = ref(false)

// 办结单信息
const completionSlip = ref<CompletionSlip | null>(null)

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
      nodeId: nodeId || 8
    }

    // 模拟环节数据
    allNodes.value = [
      { nodeId: 1, name: '信息确认', isRequired: true, status: 'COMPLETED', statusText: '已完成' },
      { nodeId: 3, name: '财务清算', isRequired: true, status: 'COMPLETED', statusText: '已完成' },
      { nodeId: 4, name: '图书馆', isRequired: true, status: 'COMPLETED', statusText: '已完成' },
      { nodeId: 5, name: '宿舍退宿', isRequired: true, status: 'COMPLETED', statusText: '已完成' },
      { nodeId: 6, name: '档案转递', isRequired: true, status: 'COMPLETED', statusText: '已完成' },
      { nodeId: 7, name: '证书领取', isRequired: true, status: 'COMPLETED', statusText: '已完成' },
      { nodeId: 8, name: '团组织关系', isRequired: false, status: 'COMPLETED', statusText: '已完成' },
      { nodeId: 9, name: '户口迁移', isRequired: false, status: 'PENDING', statusText: '未办理' }
    ]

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

// 必需环节
const requiredNodes = computed(() => {
  return allNodes.value.filter(node => node.isRequired)
})

// 可选环节
const optionalNodes = computed(() => {
  return allNodes.value.filter(node => !node.isRequired)
})

// 已完成必需环节数
const completedRequired = computed(() => {
  return requiredNodes.value.filter(node => node.status === 'COMPLETED').length
})

// 总必需环节数
const totalRequired = computed(() => requiredNodes.value.length)

// 已完成可选环节数
const completedOptional = computed(() => {
  return optionalNodes.value.filter(node => node.status === 'COMPLETED').length
})

// 总可选环节数
const totalOptional = computed(() => optionalNodes.value.length)

// 所有必需环节是否完成
const allRequiredCompleted = computed(() => {
  return completedRequired.value === totalRequired.value && totalRequired.value > 0
})

// 办结进度
const completionProgress = computed(() => {
  const total = allNodes.value.length
  if (total === 0) return 0
  const completed = allNodes.value.filter(node => node.status === 'COMPLETED').length
  return Math.round((completed / total) * 100)
})

// 切换确认项
const toggleConfirmItem = (index: number) => {
  confirmItems.value[index].checked = !confirmItems.value[index].checked
}

// 是否可以提交
const canSubmit = computed(() => {
  if (!allRequiredCompleted.value) return false
  return confirmItems.value.every(item => item.checked)
})

// 获取提交提示
const getSubmitTip = () => {
  if (!allRequiredCompleted.value) {
    return `还有 ${totalRequired.value - completedRequired.value} 个必需环节未完成`
  }
  const uncheckedCount = confirmItems.value.filter(item => !item.checked).length
  if (uncheckedCount > 0) {
    return `请完成所有确认事项（还剩 ${uncheckedCount} 项）`
  }
  return ''
}

// 确认办理
const handleConfirm = async () => {
  if (!canSubmit.value) return

  // 确认弹窗
  const { confirm } = await uni.showModal({
    title: '确认办结',
    content: `确定为 ${student.value?.name} 办理离校办结吗？\n\n办结后将生成本办单，学生可凭此单离校。`,
    confirmText: '确认办结',
    cancelText: '取消'
  })

  if (!confirm) return

  isProcessing.value = true

  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 生成办结单号
    const slipNo = `BJ${Date.now().toString().slice(-10)}`

    // 更新状态
    nodeStatus.value = 'COMPLETED'
    canProcess.value = false
    completionSlip.value = {
      slipNo,
      time: new Date().toISOString(),
      operator: '当前教师',
      remark: remark.value || undefined
    }

    // 显示成功提示
    uni.showToast({
      title: '办结成功',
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
    PENDING: '📋',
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
    COMPLETED: '已办结',
    LOCKED: '未解锁'
  }
  return textMap[status] || '未知'
}

// 获取状态描述
const getStatusDesc = (status: string) => {
  const descMap: Record<string, string> = {
    PENDING: '该学生尚未办理离校办结',
    IN_PROGRESS: '请确认所有必需环节已完成',
    COMPLETED: '该学生离校办结已完成',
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
.completion-process-page {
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
  background: linear-gradient(135deg, #07c160 0%, #10ac84 100%);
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
    background: rgba(7, 193, 96, 0.05);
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

// 条件卡片
.condition-card {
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

      &.ready {
        background: rgba(7, 193, 96, 0.1);
        color: #07c160;
      }

      &.pending {
        background: rgba(255, 153, 0, 0.1);
        color: #ff9900;
      }
    }
  }

  .progress-summary {
    display: flex;
    align-items: center;
    gap: 32rpx;

    .progress-ring {
      width: 120rpx;
      height: 120rpx;
      border-radius: 50%;
      border: 8rpx solid #e8f5e9;
      display: flex;
      align-items: center;
      justify-content: center;

      .progress-text {
        font-size: 32rpx;
        font-weight: 600;
        color: #07c160;
      }
    }

    .progress-detail {
      flex: 1;

      .detail-item {
        display: flex;
        justify-content: space-between;
        padding: 12rpx 0;
        font-size: 28rpx;

        .label {
          color: #666;
        }

        .value {
          color: #333;
          font-weight: 500;

          &.completed {
            color: #07c160;
          }
        }
      }
    }
  }
}

// 环节卡片
.nodes-card {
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

    .subtitle {
      font-size: 24rpx;
      color: #999;
    }
  }

  .node-list {
    .node-item {
      display: flex;
      align-items: center;
      padding: 20rpx 0;
      border-bottom: 1rpx solid #f5f5f5;

      &:last-child {
        border-bottom: none;
      }

      &.completed {
        .node-name {
          color: #999;
          text-decoration: line-through;
        }
      }

      .node-icon {
        width: 48rpx;
        height: 48rpx;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 20rpx;
        font-size: 24rpx;

        &.COMPLETED {
          background: rgba(7, 193, 96, 0.1);
          color: #07c160;
        }

        &.PENDING, &.IN_PROGRESS {
          background: #f0f0f0;
          color: #999;
        }
      }

      .node-content {
        flex: 1;
        display: flex;
        justify-content: space-between;
        align-items: center;

        .node-name {
          font-size: 28rpx;
          color: #333;
        }

        .node-status {
          font-size: 24rpx;

          &.COMPLETED {
            color: #07c160;
          }

          &.PENDING, &.IN_PROGRESS {
            color: #999;
          }
        }
      }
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

  .confirm-section {
    margin-bottom: 32rpx;

    .section-title {
      font-size: 30rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 24rpx;
      display: block;
    }

    .confirm-list {
      .confirm-item {
        display: flex;
        align-items: center;
        padding: 20rpx 0;
        border-bottom: 1rpx solid #f5f5f5;

        &:last-child {
          border-bottom: none;
        }

        &.checked {
          .confirm-text {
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

        .confirm-text {
          flex: 1;
          font-size: 28rpx;
          color: #333;
        }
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

  .warning-box {
    display: flex;
    align-items: center;
    gap: 12rpx;
    padding: 20rpx;
    background: rgba(255, 153, 0, 0.1);
    border-radius: 12rpx;
    margin-bottom: 32rpx;

    .warning-icon {
      font-size: 32rpx;
    }

    .warning-text {
      flex: 1;
      font-size: 26rpx;
      color: #ff9900;
      line-height: 1.5;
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

// 办结单卡片
.completion-slip-card {
  background: linear-gradient(135deg, #fff 0%, #f0f9f4 100%);
  border: 2rpx solid rgba(7, 193, 96, 0.2);

  .slip-header {
    display: flex;
    align-items: center;
    gap: 16rpx;
    margin-bottom: 32rpx;
    padding-bottom: 32rpx;
    border-bottom: 2rpx dashed rgba(7, 193, 96, 0.2);

    .slip-icon {
      font-size: 48rpx;
    }

    .slip-title {
      flex: 1;
      font-size: 36rpx;
      font-weight: 600;
      color: #07c160;
    }

    .slip-status {
      padding: 8rpx 20rpx;
      background: rgba(7, 193, 96, 0.1);
      color: #07c160;
      border-radius: 8rpx;
      font-size: 24rpx;
      font-weight: 500;
    }
  }

  .slip-content {
    .slip-row {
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
        font-weight: 500;

        &.success {
          color: #07c160;
        }
      }
    }

    .divider {
      height: 2rpx;
      background: #f0f0f0;
      margin: 24rpx 0;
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

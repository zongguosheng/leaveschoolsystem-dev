<template>
  <view class="certificate-process-page">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="nav-back" @click="goBack">
        <text class="icon">‹</text>
      </view>
      <text class="title">证书领取办理</text>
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
        <view class="process-card card">
          <view class="card-header">
            <text class="title">证书领取办理</text>
          </view>

          <!-- 证书类型选择 -->
          <view class="certificate-section">
            <text class="section-title">领取证书 <text class="required">*</text></text>
            <view class="certificate-list">
              <view
                v-for="item in certificateOptions"
                :key="item.value"
                class="certificate-item"
                :class="{ checked: selectedCertificates.includes(item.value) }"
                @click="toggleCertificate(item.value)"
              >
                <view class="check-box">
                  <text v-if="selectedCertificates.includes(item.value)">✓</text>
                </view>
                <text class="certificate-name">{{ item.label }}</text>
              </view>
            </view>
          </view>

          <!-- 领取方式 -->
          <view class="pickup-section">
            <text class="section-title">领取方式 <text class="required">*</text></text>
            <view class="pickup-list">
              <view
                v-for="item in pickupOptions"
                :key="item.value"
                class="pickup-item"
                :class="{ active: pickupMethod === item.value }"
                @click="selectPickupMethod(item.value)"
              >
                <view class="radio">
                  <text v-if="pickupMethod === item.value">◉</text>
                  <text v-else>○</text>
                </view>
                <view class="pickup-content">
                  <text class="pickup-name">{{ item.label }}</text>
                  <text class="pickup-desc">{{ item.desc }}</text>
                </view>
              </view>
            </view>
          </view>

          <!-- 代领人信息 -->
          <view class="agent-section" v-if="pickupMethod === 'agent'">
            <text class="section-title">代领人信息 <text class="required">*</text></text>
            <view class="form-group">
              <text class="form-label">姓名</text>
              <input
                v-model="agentInfo.name"
                placeholder="请输入代领人姓名"
                class="form-input"
              />
            </view>
            <view class="form-group">
              <text class="form-label">身份证号</text>
              <input
                v-model="agentInfo.idCard"
                placeholder="请输入代领人身份证号"
                class="form-input"
                type="idcard"
              />
            </view>
            <view class="form-group">
              <text class="form-label">联系电话</text>
              <input
                v-model="agentInfo.phone"
                placeholder="请输入代领人联系电话"
                class="form-input"
                type="tel"
              />
            </view>
          </view>

          <!-- 确认清单 -->
          <view class="confirm-section">
            <text class="section-title">确认清单</text>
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
            <text class="completed-title">证书领取已办理</text>
          </view>
          <view class="completed-info">
            <view class="info-row">
              <text class="label">领取证书</text>
              <text class="value">{{ completedInfo?.certificates?.join('、') }}</text>
            </view>
            <view class="info-row">
              <text class="label">领取方式</text>
              <text class="value">{{ completedInfo?.pickupMethod }}</text>
            </view>
            <view class="info-row" v-if="completedInfo?.agentInfo">
              <text class="label">代领人</text>
              <text class="value">{{ completedInfo?.agentInfo?.name }}</text>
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
          <text class="locked-desc">学生需完成前置环节后方可办理证书领取</text>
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

interface CertificateOption {
  value: string
  label: string
}

interface PickupOption {
  value: string
  label: string
  desc: string
}

interface AgentInfo {
  name: string
  idCard: string
  phone: string
}

interface CompletedInfo {
  certificates: string[]
  pickupMethod: string
  agentInfo?: AgentInfo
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

// 证书选项
const certificateOptions: CertificateOption[] = [
  { value: 'graduation', label: '毕业证书' },
  { value: 'degree', label: '学位证书' },
  { value: 'honor', label: '荣誉证书' },
  { value: 'other', label: '其他证书' }
]

// 领取方式选项
const pickupOptions: PickupOption[] = [
  { value: 'self', label: '本人领取', desc: '学生本人凭有效证件领取' },
  { value: 'agent', label: '他人代领', desc: '委托他人代领，需代领人证件' }
]

// 表单数据
const selectedCertificates = ref<string[]>([])
const pickupMethod = ref('')
const agentInfo = ref<AgentInfo>({
  name: '',
  idCard: '',
  phone: ''
})
const confirmItems = ref([
  { text: '已核对领取人身份信息', checked: false },
  { text: '已核对证书名称和数量', checked: false },
  { text: '已请领取人签字确认', checked: false },
  { text: '证书外观完好无损', checked: false }
])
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
      nodeId: nodeId || 7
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

// 切换证书选择
const toggleCertificate = (value: string) => {
  const index = selectedCertificates.value.indexOf(value)
  if (index > -1) {
    selectedCertificates.value.splice(index, 1)
  } else {
    selectedCertificates.value.push(value)
  }
}

// 选择领取方式
const selectPickupMethod = (value: string) => {
  pickupMethod.value = value
  if (value !== 'agent') {
    agentInfo.value = { name: '', idCard: '', phone: '' }
  }
}

// 切换确认项
const toggleConfirmItem = (index: number) => {
  confirmItems.value[index].checked = !confirmItems.value[index].checked
}

// 是否可以提交
const canSubmit = computed(() => {
  // 至少选择一项证书
  if (selectedCertificates.value.length === 0) return false

  // 选择领取方式
  if (!pickupMethod.value) return false

  // 代领时填写代领人信息
  if (pickupMethod.value === 'agent') {
    if (!agentInfo.value.name.trim()) return false
    if (!agentInfo.value.idCard.trim()) return false
    if (!agentInfo.value.phone.trim()) return false
  }

  // 至少完成一项确认
  if (!confirmItems.value.some(item => item.checked)) return false

  return true
})

// 获取提交提示
const getSubmitTip = () => {
  if (selectedCertificates.value.length === 0) return '请选择至少一种领取证书'
  if (!pickupMethod.value) return '请选择领取方式'

  if (pickupMethod.value === 'agent') {
    if (!agentInfo.value.name.trim()) return '请输入代领人姓名'
    if (!agentInfo.value.idCard.trim()) return '请输入代领人身份证号'
    if (!agentInfo.value.phone.trim()) return '请输入代领人联系电话'
  }

  if (!confirmItems.value.some(item => item.checked)) return '请至少完成一项确认'

  return ''
}

// 确认办理
const handleConfirm = async () => {
  if (!canSubmit.value) return

  const certificateLabels = certificateOptions
    .filter(o => selectedCertificates.value.includes(o.value))
    .map(o => o.label)

  const pickupLabel = pickupOptions.find(o => o.value === pickupMethod.value)?.label || ''

  // 确认弹窗
  const { confirm } = await uni.showModal({
    title: '确认办理',
    content: `确定为 ${student.value?.name} 办理证书领取吗？\n\n证书：${certificateLabels.join('、')}\n方式：${pickupLabel}`,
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
      certificates: certificateLabels,
      pickupMethod: pickupLabel,
      agentInfo: pickupMethod.value === 'agent' ? { ...agentInfo.value } : undefined,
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
    PENDING: '📜',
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
    PENDING: '该学生尚未开始办理证书领取',
    IN_PROGRESS: '请确认证书类型和领取方式',
    COMPLETED: '该学生证书领取已办理',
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
.certificate-process-page {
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
    border-top-color: #1890ff;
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
  background: linear-gradient(135deg, #1890ff 0%, #69c0ff 100%);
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
    background: rgba(24, 144, 255, 0.05);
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

  .certificate-section {
    margin-bottom: 32rpx;

    .section-title {
      font-size: 30rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 24rpx;
      display: block;

      .required {
        color: #ff4d4f;
      }
    }

    .certificate-list {
      .certificate-item {
        display: flex;
        align-items: center;
        padding: 24rpx;
        background: #f8f8f8;
        border-radius: 12rpx;
        margin-bottom: 16rpx;
        border: 2rpx solid transparent;

        &.checked {
          background: rgba(24, 144, 255, 0.05);
          border-color: #1890ff;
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
          color: #1890ff;

          &:active {
            background: rgba(24, 144, 255, 0.1);
          }
        }

        .certificate-name {
          font-size: 30rpx;
          color: #333;
        }
      }
    }
  }

  .pickup-section {
    margin-bottom: 32rpx;

    .section-title {
      font-size: 30rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 24rpx;
      display: block;

      .required {
        color: #ff4d4f;
      }
    }

    .pickup-list {
      .pickup-item {
        display: flex;
        align-items: flex-start;
        padding: 24rpx;
        background: #f8f8f8;
        border-radius: 12rpx;
        margin-bottom: 16rpx;
        border: 2rpx solid transparent;

        &.active {
          background: rgba(24, 144, 255, 0.05);
          border-color: #1890ff;
        }

        .radio {
          font-size: 36rpx;
          color: #1890ff;
          margin-right: 20rpx;
          margin-top: 4rpx;
        }

        .pickup-content {
          flex: 1;

          .pickup-name {
            font-size: 30rpx;
            color: #333;
            font-weight: 500;
            display: block;
            margin-bottom: 8rpx;
          }

          .pickup-desc {
            font-size: 24rpx;
            color: #999;
          }
        }
      }
    }
  }

  .agent-section {
    margin-bottom: 32rpx;

    .section-title {
      font-size: 30rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 24rpx;
      display: block;

      .required {
        color: #ff4d4f;
      }
    }

    .form-group {
      margin-bottom: 24rpx;

      .form-label {
        font-size: 28rpx;
        color: #666;
        margin-bottom: 16rpx;
        display: block;
      }

      .form-input {
        width: 100%;
        height: 88rpx;
        background: #f8f8f8;
        border-radius: 12rpx;
        padding: 0 24rpx;
        font-size: 28rpx;
        border: none;
      }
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
            color: #1890ff;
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
          color: #1890ff;

          &:active {
            background: rgba(24, 144, 255, 0.1);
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

  .action-section {
    .btn-confirm {
      width: 100%;
      height: 88rpx;
      line-height: 88rpx;
      background: #1890ff;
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
      background: #1890ff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 40rpx;
      color: #fff;
    }

    .completed-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #1890ff;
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
        font-weight: 500;
        max-width: 60%;
        text-align: right;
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
      background: #1890ff;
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
    background: #1890ff;
    color: #fff;
    border-radius: 44rpx;
    font-size: 30rpx;
    border: none;
  }
}
</style>

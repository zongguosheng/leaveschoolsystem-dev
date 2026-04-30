<template>
  <view class="archive-process-page">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="nav-back" @click="goBack">
        <text class="icon">‹</text>
      </view>
      <text class="title">档案转接办理</text>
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
            <text class="title">档案转接办理</text>
          </view>

          <!-- 档案去向选择 -->
          <view class="direction-section">
            <text class="section-title">档案去向 <text class="required">*</text></text>
            <view class="direction-list">
              <view
                v-for="item in destinationOptions"
                :key="item.value"
                class="direction-item"
                :class="{ active: selectedDestination === item.value }"
                @click="selectDestination(item.value)"
              >
                <view class="radio">
                  <text v-if="selectedDestination === item.value">◉</text>
                  <text v-else>○</text>
                </view>
                <view class="direction-content">
                  <text class="direction-name">{{ item.label }}</text>
                  <text class="direction-desc">{{ item.desc }}</text>
                </view>
              </view>
            </view>
          </view>

          <!-- 邮寄信息 -->
          <view class="mail-section" v-if="showMailInfo">
            <text class="section-title">邮寄信息 <text class="required">*</text></text>
            <view class="form-group">
              <text class="form-label">收件人</text>
              <input
                v-model="mailInfo.recipient"
                placeholder="请输入收件人姓名"
                class="form-input"
              />
            </view>
            <view class="form-group">
              <text class="form-label">联系电话</text>
              <input
                v-model="mailInfo.phone"
                placeholder="请输入联系电话"
                class="form-input"
                type="tel"
              />
            </view>
            <view class="form-group">
              <text class="form-label">邮寄地址</text>
              <textarea
                v-model="mailInfo.address"
                placeholder="请输入详细邮寄地址"
                class="form-textarea"
                rows="3"
              />
            </view>
          </view>

          <!-- 接收单位信息（非邮寄方式） -->
          <view class="receiver-section" v-if="selectedDestination && !showMailInfo">
            <text class="section-title">接收单位信息 <text class="required">*</text></text>
            <view class="form-group">
              <text class="form-label">单位名称</text>
              <input
                v-model="receiverInfo.organization"
                :placeholder="getOrgPlaceholder()"
                class="form-input"
              />
            </view>
            <view class="form-group">
              <text class="form-label">单位地址</text>
              <textarea
                v-model="receiverInfo.address"
                placeholder="请输入单位详细地址"
                class="form-textarea"
                rows="3"
              />
            </view>
          </view>

          <!-- 材料核对 -->
          <view class="material-section">
            <text class="section-title">材料核对清单</text>
            <view class="material-list">
              <view
                v-for="(item, index) in materialItems"
                :key="index"
                class="material-item"
                :class="{ checked: item.checked }"
                @click="toggleMaterialItem(index)"
              >
                <view class="check-box">
                  <text v-if="item.checked">✓</text>
                </view>
                <text class="material-text">{{ item.text }}</text>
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
            <text class="completed-title">档案转接已办理</text>
          </view>
          <view class="completed-info">
            <view class="info-row">
              <text class="label">档案去向</text>
              <text class="value">{{ completedInfo?.destination }}</text>
            </view>
            <view class="info-row" v-if="completedInfo?.organization">
              <text class="label">接收单位</text>
              <text class="value">{{ completedInfo?.organization }}</text>
            </view>
            <view class="info-row" v-if="completedInfo?.mailInfo">
              <text class="label">邮寄信息</text>
              <text class="value">{{ completedInfo?.mailInfo?.recipient }} {{ completedInfo?.mailInfo?.phone }}</text>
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
          <text class="locked-desc">学生需完成前置环节后方可办理档案转接</text>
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

interface DestinationOption {
  value: string
  label: string
  desc: string
  needMail: boolean
  placeholder: string
}

interface MailInfo {
  recipient: string
  phone: string
  address: string
}

interface ReceiverInfo {
  organization: string
  address: string
}

interface CompletedInfo {
  destination: string
  organization?: string
  mailInfo?: MailInfo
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

// 去向选项
const destinationOptions: DestinationOption[] = [
  {
    value: 'employment',
    label: '就业单位',
    desc: '转到工作单位人事档案管理部门',
    needMail: true,
    placeholder: '请输入工作单位名称'
  },
  {
    value: 'talent_market',
    label: '人才市场',
    desc: '转到工作单位所在地人才服务中心',
    needMail: true,
    placeholder: '请输入人才市场名称'
  },
  {
    value: 'further_study',
    label: '升学学校',
    desc: '转到录取学校档案管理部门',
    needMail: true,
    placeholder: '请输入学校名称'
  },
  {
    value: 'hometown',
    label: '回原籍',
    desc: '转回生源地人社局或人才中心',
    needMail: false,
    placeholder: '请输入接收单位名称'
  },
  {
    value: 'other',
    label: '其他',
    desc: '其他档案接收单位',
    needMail: false,
    placeholder: '请输入接收单位名称'
  }
]

// 表单数据
const selectedDestination = ref('')
const mailInfo = ref<MailInfo>({
  recipient: '',
  phone: '',
  address: ''
})
const receiverInfo = ref<ReceiverInfo>({
  organization: '',
  address: ''
})
const materialItems = ref([
  { text: '学生档案材料完整，无缺件', checked: false },
  { text: '档案袋密封完好', checked: false },
  { text: '档案转递通知单已填写', checked: false },
  { text: '档案目录清单已核对', checked: false }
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
      nodeId: nodeId || 6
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

// 选择去向
const selectDestination = (value: string) => {
  selectedDestination.value = value
  // 重置表单
  mailInfo.value = { recipient: '', phone: '', address: '' }
  receiverInfo.value = { organization: '', address: '' }
}

// 是否显示邮寄信息
const showMailInfo = computed(() => {
  const option = destinationOptions.find(o => o.value === selectedDestination.value)
  return option?.needMail || false
})

// 获取组织占位符
const getOrgPlaceholder = () => {
  const option = destinationOptions.find(o => o.value === selectedDestination.value)
  return option?.placeholder || '请输入接收单位名称'
}

// 切换材料核对
const toggleMaterialItem = (index: number) => {
  materialItems.value[index].checked = !materialItems.value[index].checked
}

// 是否可以提交
const canSubmit = computed(() => {
  if (!selectedDestination.value) return false

  const option = destinationOptions.find(o => o.value === selectedDestination.value)
  if (!option) return false

  if (option.needMail) {
    if (!mailInfo.value.recipient.trim()) return false
    if (!mailInfo.value.phone.trim()) return false
    if (!mailInfo.value.address.trim()) return false
  } else {
    if (!receiverInfo.value.organization.trim()) return false
    if (!receiverInfo.value.address.trim()) return false
  }

  // 至少核对一项材料
  if (!materialItems.value.some(item => item.checked)) return false

  return true
})

// 获取提交提示
const getSubmitTip = () => {
  if (!selectedDestination.value) return '请选择档案去向'

  const option = destinationOptions.find(o => o.value === selectedDestination.value)
  if (!option) return ''

  if (option.needMail) {
    if (!mailInfo.value.recipient.trim()) return '请输入收件人姓名'
    if (!mailInfo.value.phone.trim()) return '请输入联系电话'
    if (!mailInfo.value.address.trim()) return '请输入邮寄地址'
  } else {
    if (!receiverInfo.value.organization.trim()) return '请输入接收单位名称'
    if (!receiverInfo.value.address.trim()) return '请输入单位地址'
  }

  if (!materialItems.value.some(item => item.checked)) return '请至少核对一项材料'

  return ''
}

// 确认办理
const handleConfirm = async () => {
  if (!canSubmit.value) return

  const option = destinationOptions.find(o => o.value === selectedDestination.value)

  // 确认弹窗
  const { confirm } = await uni.showModal({
    title: '确认办理',
    content: `确定为 ${student.value?.name} 办理档案转接吗？\n\n去向：${option?.label}`,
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
      destination: option?.label || '',
      organization: option?.needMail ? undefined : receiverInfo.value.organization,
      mailInfo: option?.needMail ? { ...mailInfo.value } : undefined,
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
    PENDING: '📁',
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
    PENDING: '该学生尚未开始办理档案转接',
    IN_PROGRESS: '请确认学生档案去向和邮寄信息',
    COMPLETED: '该学生档案转接已办理',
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
.archive-process-page {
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
    border-top-color: #722ed1;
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
  background: linear-gradient(135deg, #722ed1 0%, #b37feb 100%);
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
    background: rgba(114, 46, 209, 0.05);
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

  .direction-section {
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

    .direction-list {
      .direction-item {
        display: flex;
        align-items: flex-start;
        padding: 24rpx;
        background: #f8f8f8;
        border-radius: 12rpx;
        margin-bottom: 16rpx;
        border: 2rpx solid transparent;

        &.active {
          background: rgba(114, 46, 209, 0.05);
          border-color: #722ed1;
        }

        .radio {
          font-size: 36rpx;
          color: #722ed1;
          margin-right: 20rpx;
          margin-top: 4rpx;
        }

        .direction-content {
          flex: 1;

          .direction-name {
            font-size: 30rpx;
            color: #333;
            font-weight: 500;
            display: block;
            margin-bottom: 8rpx;
          }

          .direction-desc {
            font-size: 24rpx;
            color: #999;
          }
        }
      }
    }
  }

  .mail-section,
  .receiver-section {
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

      .form-textarea {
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

  .material-section {
    margin-bottom: 32rpx;

    .section-title {
      font-size: 30rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 24rpx;
      display: block;
    }

    .material-list {
      .material-item {
        display: flex;
        align-items: center;
        padding: 20rpx 0;
        border-bottom: 1rpx solid #f5f5f5;

        &:last-child {
          border-bottom: none;
        }

        &.checked {
          .material-text {
            color: #722ed1;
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
          color: #722ed1;

          &:active {
            background: rgba(114, 46, 209, 0.1);
          }
        }

        .material-text {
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
      background: #722ed1;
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
      background: #722ed1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 40rpx;
      color: #fff;
    }

    .completed-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #722ed1;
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
      background: #722ed1;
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
    background: #722ed1;
    color: #fff;
    border-radius: 44rpx;
    font-size: 30rpx;
    border: none;
  }
}
</style>

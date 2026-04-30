<template>
  <view class="party-process-page">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="nav-back" @click="goBack">
        <text class="icon">‹</text>
      </view>
      <text class="title">团组织关系转接</text>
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

      <!-- 团籍信息卡片 -->
      <view class="party-info-card card">
        <view class="card-header">
          <text class="title">团籍信息</text>
        </view>
        <view class="info-list">
          <view class="info-item">
            <text class="label">政治面貌</text>
            <text class="value">共青团员</text>
          </view>
          <view class="info-item">
            <text class="label">入团时间</text>
            <text class="value">2018年9月</text>
          </view>
          <view class="info-item">
            <text class="label">当前团支部</text>
            <text class="value">计算机学院2022级软件工程1班团支部</text>
          </view>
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
            <text class="title">团组织关系转接确认</text>
          </view>

          <!-- 去向选择 -->
          <view class="direction-section">
            <text class="section-title">转接去向 <text class="required">*</text></text>
            <view class="direction-list">
              <view
                v-for="item in directionOptions"
                :key="item.value"
                class="direction-item"
                :class="{ active: selectedDirection === item.value }"
                @click="selectDirection(item.value)"
              >
                <view class="radio">
                  <text v-if="selectedDirection === item.value">◉</text>
                  <text v-else>○</text>
                </view>
                <view class="direction-content">
                  <text class="direction-name">{{ item.label }}</text>
                  <text class="direction-desc">{{ item.desc }}</text>
                </view>
              </view>
            </view>
          </view>

          <!-- 目标组织输入 -->
          <view class="target-section" v-if="selectedDirection">
            <text class="section-title">
              目标团组织名称
              <text class="required">*</text>
              <text class="example" v-if="getExampleTarget()"> (例：{{ getExampleTarget() }})</text>
            </text>
            <input
              v-model="targetOrganization"
              :placeholder="getPlaceholder()"
              class="target-input"
            />
          </view>

          <!-- 材料核对 -->
          <view class="material-section">
            <text class="section-title">材料核对</text>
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
            <text class="completed-title">团组织关系转接已办理</text>
          </view>
          <view class="completed-info">
            <view class="info-row">
              <text class="label">转接去向</text>
              <text class="value">{{ completedInfo?.direction }}</text>
            </view>
            <view class="info-row">
              <text class="label">目标组织</text>
              <text class="value">{{ completedInfo?.targetOrganization }}</text>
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
          <text class="locked-desc">学生需完成前置环节后方可办理团组织关系转接</text>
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

interface DirectionOption {
  value: string
  label: string
  desc: string
  example: string
  placeholder: string
}

interface CompletedInfo {
  direction: string
  targetOrganization: string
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
const directionOptions: DirectionOption[] = [
  {
    value: 'employment',
    label: '已就业',
    desc: '转到工作单位团组织',
    example: 'XX公司团支部',
    placeholder: '请输入工作单位团组织名称'
  },
  {
    value: 'further_study',
    label: '继续升学',
    desc: '转到新学校团组织',
    example: 'XX大学XX学院2025级团支部',
    placeholder: '请输入新学校团组织名称'
  },
  {
    value: 'unemployed',
    label: '未就业',
    desc: '转到户籍所在地/常住地团组织',
    example: 'XX省XX市XX区团委',
    placeholder: '请输入接收地团组织名称'
  },
  {
    value: 'overseas',
    label: '出国留学',
    desc: '转到户籍所在地团组织',
    example: 'XX省XX市XX区团委',
    placeholder: '请输入户籍所在地团组织名称'
  },
  {
    value: 'military',
    label: '参军入伍',
    desc: '转到部队团组织',
    example: 'XX部队XX团支部',
    placeholder: '请输入部队团组织名称'
  }
]

// 表单数据
const selectedDirection = ref('')
const targetOrganization = ref('')
const materialItems = ref([
  { text: '《团员证》原件', checked: false },
  { text: '《入团志愿书》复印件', checked: false },
  { text: '《团组织关系介绍信》', checked: false },
  { text: '团费已缴至本年度', checked: false }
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
      nodeId: nodeId || 8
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
const selectDirection = (value: string) => {
  selectedDirection.value = value
  targetOrganization.value = ''
}

// 切换材料核对
const toggleMaterialItem = (index: number) => {
  materialItems.value[index].checked = !materialItems.value[index].checked
}

// 获取示例目标组织
const getExampleTarget = () => {
  const option = directionOptions.find(o => o.value === selectedDirection.value)
  return option?.example || ''
}

// 获取占位符文本
const getPlaceholder = () => {
  const option = directionOptions.find(o => o.value === selectedDirection.value)
  return option?.placeholder || '请输入目标团组织名称'
}

// 是否可以提交
const canSubmit = computed(() => {
  if (!selectedDirection.value) return false
  if (!targetOrganization.value.trim()) return false
  // 至少核对一项材料
  if (!materialItems.value.some(item => item.checked)) return false
  return true
})

// 获取提交提示
const getSubmitTip = () => {
  if (!selectedDirection.value) return '请选择转接去向'
  if (!targetOrganization.value.trim()) return '请输入目标团组织名称'
  if (!materialItems.value.some(item => item.checked)) return '请至少核对一项材料'
  return ''
}

// 确认办理
const handleConfirm = async () => {
  if (!canSubmit.value) return

  const directionLabel = directionOptions.find(
    o => o.value === selectedDirection.value
  )?.label || ''

  // 确认弹窗
  const { confirm } = await uni.showModal({
    title: '确认办理',
    content: `确定为 ${student.value?.name} 办理团组织关系转接吗？\n\n去向：${directionLabel}\n目标：${targetOrganization.value}`,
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
      direction: directionLabel,
      targetOrganization: targetOrganization.value,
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
    PENDING: '👥',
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
    PENDING: '该学生尚未开始办理团组织关系转接',
    IN_PROGRESS: '请确认学生团籍材料和转接去向',
    COMPLETED: '该学生团组织关系转接已完成',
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
.party-process-page {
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
  background: linear-gradient(135deg, #1890ff 0%, #36cfc9 100%);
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

// 团籍信息卡片
.party-info-card {
  margin-top: 24rpx;

  .card-header {
    margin-bottom: 24rpx;

    .title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
    }
  }

  .info-list {
    .info-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20rpx 0;
      border-bottom: 1rpx solid #f5f5f5;

      &:last-child {
        border-bottom: none;
      }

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
          background: rgba(24, 144, 255, 0.05);
          border-color: #1890ff;
        }

        .radio {
          font-size: 36rpx;
          color: #1890ff;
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

  .target-section {
    margin-bottom: 32rpx;

    .section-title {
      font-size: 30rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 16rpx;
      display: block;

      .required {
        color: #ff4d4f;
      }

      .example {
        font-size: 24rpx;
        color: #999;
        font-weight: normal;
      }
    }

    .target-input {
      width: 100%;
      height: 88rpx;
      background: #f8f8f8;
      border-radius: 12rpx;
      padding: 0 24rpx;
      font-size: 28rpx;
      border: none;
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

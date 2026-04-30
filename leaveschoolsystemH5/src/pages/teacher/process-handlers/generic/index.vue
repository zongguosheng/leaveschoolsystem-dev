<template>
  <view class="generic-process-page">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="nav-back" @click="goBack">
        <text class="icon">‹</text>
      </view>
      <text class="title">{{ moduleConfig.title }}</text>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 加载中 -->
    <view class="loading-state" v-if="isLoading">
      <view class="loading-spinner"></view>
      <text class="loading-text">加载中...</text>
    </view>

    <!-- 主内容 -->
    <template v-else-if="student">
      <!-- 学生信息条 -->
      <view class="student-mini-card" :style="{ background: moduleConfig.gradient }">
        <view class="student-basic">
          <text class="name">{{ student.name }}</text>
          <text class="student-no">{{ student.studentNo }}</text>
        </view>
        <view class="student-meta">
          <text class="dept">{{ student.department }}</text>
          <text class="class">{{ student.className }}</text>
        </view>
      </view>

      <!-- 环节状态 -->
      <view class="node-status-section" :class="nodeStatus">
        <view class="status-header">
          <view class="status-icon">{{ getStatusIcon(nodeStatus) }}</view>
          <view class="status-info">
            <text class="status-text">{{ getStatusText(nodeStatus) }}</text>
            <text class="status-desc">{{ getStatusDesc(nodeStatus) }}</text>
          </view>
        </view>
      </view>

      <!-- 可办理 - 显示表单 -->
      <template v-if="canProcess">
        <view class="process-card card">
          <view class="card-header">
            <text class="title">{{ moduleConfig.confirmTitle }}</text>
          </view>

          <!-- 动态表单内容 -->
          <template v-if="moduleCode === 'PARTY'">
            <!-- 团组织转接：去向选择 + 目标组织 + 材料核对 -->
            <view class="form-section">
              <text class="section-title">转接去向 <text class="required">*</text></text>
              <view class="direction-list">
                <view
                  v-for="item in partyDirections"
                  :key="item.value"
                  class="direction-item"
                  :class="{ active: formData.direction === item.value }"
                  @click="formData.direction = item.value"
                >
                  <view class="radio">
                    <text v-if="formData.direction === item.value">◉</text>
                    <text v-else>○</text>
                  </view>
                  <view class="direction-content">
                    <text class="direction-name">{{ item.label }}</text>
                    <text class="direction-desc">{{ item.desc }}</text>
                  </view>
                </view>
              </view>
            </view>
            <view class="form-section" v-if="formData.direction">
              <text class="section-title">目标团组织名称 <text class="required">*</text></text>
              <input
                v-model="formData.targetOrganization"
                :placeholder="getPartyPlaceholder()"
                class="form-input"
              />
            </view>
          </template>

          <template v-else-if="moduleCode === 'ARCHIVE'">
            <!-- 档案转接：转接方式 + 邮寄/单位表单 -->
            <view class="form-section">
              <text class="section-title">转接方式 <text class="required">*</text></text>
              <view class="direction-list">
                <view
                  v-for="item in archiveDestinations"
                  :key="item.value"
                  class="direction-item"
                  :class="{ active: formData.destination === item.value }"
                  @click="formData.destination = item.value"
                >
                  <view class="radio">
                    <text v-if="formData.destination === item.value">◉</text>
                    <text v-else>○</text>
                  </view>
                  <view class="direction-content">
                    <text class="direction-name">{{ item.label }}</text>
                  </view>
                </view>
              </view>
            </view>
            <view class="form-section" v-if="formData.destination">
              <text class="section-title">接收单位/组织名称 <text class="required">*</text></text>
              <input
                v-model="formData.receiverName"
                placeholder="请输入接收单位名称"
                class="form-input"
              />
              <text class="section-title" style="margin-top: 20rpx;">接收地址</text>
              <input
                v-model="formData.receiverAddress"
                placeholder="请输入接收地址"
                class="form-input"
              />
            </view>
          </template>

          <template v-else-if="moduleCode === 'CERTIFICATE'">
            <!-- 证书领取：证书类型 + 领取方式 -->
            <view class="form-section">
              <text class="section-title">证书类型 <text class="required">*</text></text>
              <view class="checkbox-list">
                <view
                  v-for="item in certificateTypes"
                  :key="item"
                  class="checkbox-item"
                  :class="{ checked: formData.certificates?.includes(item) }"
                  @click="toggleCertificate(item)"
                >
                  <view class="check-box">
                    <text v-if="formData.certificates?.includes(item)">✓</text>
                  </view>
                  <text class="check-text">{{ item }}</text>
                </view>
              </view>
            </view>
            <view class="form-section">
              <text class="section-title">领取方式 <text class="required">*</text></text>
              <view class="direction-list">
                <view
                  class="direction-item"
                  :class="{ active: formData.pickupMethod === 'self' }"
                  @click="formData.pickupMethod = 'self'"
                >
                  <view class="radio"><text v-if="formData.pickupMethod === 'self'">◉</text><text v-else>○</text></view>
                  <text class="direction-name">本人领取</text>
                </view>
                <view
                  class="direction-item"
                  :class="{ active: formData.pickupMethod === 'agent' }"
                  @click="formData.pickupMethod = 'agent'"
                >
                  <view class="radio"><text v-if="formData.pickupMethod === 'agent'">◉</text><text v-else>○</text></view>
                  <text class="direction-name">他人代领</text>
                </view>
              </view>
            </view>
            <view class="form-section" v-if="formData.pickupMethod === 'agent'">
              <text class="section-title">代领人姓名 <text class="required">*</text></text>
              <input v-model="formData.agentName" placeholder="请输入代领人姓名" class="form-input" />
              <text class="section-title" style="margin-top: 20rpx;">代领人电话 <text class="required">*</text></text>
              <input v-model="formData.agentPhone" placeholder="请输入代领人电话" class="form-input" />
            </view>
          </template>

          <template v-else>
            <!-- 通用/boolean 模块：简单确认 -->
            <view class="form-section" v-if="moduleConfig.description">
              <text class="module-desc">{{ moduleConfig.description }}</text>
            </view>
          </template>

          <!-- 检查项 -->
          <view class="check-section" v-if="checkItems.length">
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
              请完成所有确认事项
            </text>
          </view>
        </view>
      </template>

      <!-- 已办理 -->
      <template v-else-if="nodeStatus === 'COMPLETED'">
        <view class="completed-card card">
          <view class="completed-header">
            <view class="completed-icon">✓</view>
            <text class="completed-title">{{ moduleConfig.title }}已办理</text>
          </view>
          <view class="completed-info">
            <view class="info-row" v-if="completedInfo.time">
              <text class="label">办理时间</text>
              <text class="value">{{ formatTime(completedInfo.time) }}</text>
            </view>
            <view class="info-row" v-if="completedInfo.operator">
              <text class="label">办理人</text>
              <text class="value">{{ completedInfo.operator }}</text>
            </view>
            <view class="info-row" v-if="completedInfo.remark">
              <text class="label">备注</text>
              <text class="value">{{ completedInfo.remark }}</text>
            </view>
          </view>
        </view>

        <view class="next-actions">
          <button class="btn-secondary" @click="goToStudentDetail">
            查看学生进度
          </button>
          <button class="btn-primary" @click="scanNext">
            继续办理下一个
          </button>
        </view>
      </template>

      <!-- 锁定 -->
      <template v-else-if="nodeStatus === 'LOCKED'">
        <view class="locked-card card">
          <view class="locked-icon">🔒</view>
          <text class="locked-title">该环节暂未解锁</text>
          <text class="locked-desc">学生需完成前置环节后方可办理</text>
          <button class="btn-secondary" @click="goToStudentDetail">
            查看学生办理进度
          </button>
        </view>
      </template>

      <!-- 未开始 -->
      <template v-else>
        <view class="locked-card card">
          <view class="locked-icon">⬜</view>
          <text class="locked-title">该环节尚未开始</text>
          <text class="locked-desc">请等待前置环节完成后办理</text>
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
      <view class="btn-retry" @click="loadStudentInfo">重新加载</view>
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
import { ref, computed, reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useMockScan } from '@/composables/use-mock-scan'
import MockScanDialog from '@/components/mock-scan-dialog.vue'
import { teacherApi } from '@/api/teacher'

interface ModuleConfig {
  title: string
  confirmTitle: string
  gradient: string
  description?: string
  checkItems: string[]
}

const MODULE_CONFIGS: Record<string, ModuleConfig> = {
  PARTY: {
    title: '团组织关系转接',
    confirmTitle: '团组织关系转接确认',
    gradient: 'linear-gradient(135deg, #1890ff 0%, #36cfc9 100%)',
    checkItems: ['《团员证》原件', '《入团志愿书》复印件', '《团组织关系介绍信》', '团费已缴至本年度']
  },
  ARCHIVE: {
    title: '档案转接办理',
    confirmTitle: '档案转接确认',
    gradient: 'linear-gradient(135deg, #722ed1 0%, #b37feb 100%)',
    checkItems: ['档案材料完整', '档案袋密封完好', '档案转递通知单已填写', '档案目录清单已核对']
  },
  CERTIFICATE: {
    title: '证书领取办理',
    confirmTitle: '证书领取确认',
    gradient: 'linear-gradient(135deg, #1890ff 0%, #69c0ff 100%)',
    checkItems: ['已核对身份', '已核对名称数量', '已签字确认', '证书完好']
  },
  HOUSEHOLD: {
    title: '户口迁移办理',
    confirmTitle: '户口迁移确认',
    gradient: 'linear-gradient(135deg, #07c160 0%, #10ac84 100%)',
    description: '确认该学生户口迁移手续已完成',
    checkItems: ['户口迁移证已办理', '相关材料已确认']
  },
  INFO_CONFIRM: {
    title: '信息确认',
    confirmTitle: '信息确认',
    gradient: 'linear-gradient(135deg, #07c160 0%, #10ac84 100%)',
    checkItems: ['学生基本信息已核实', '联系方式已确认']
  }
}

// Party direction options
const partyDirections = [
  { value: 'employment', label: '已就业', desc: '转到工作单位团组织' },
  { value: 'further_study', label: '继续升学', desc: '转到新学校团组织' },
  { value: 'unemployed', label: '未就业', desc: '转到户籍所在地团组织' },
  { value: 'overseas', label: '出国留学', desc: '转到户籍所在地团组织' },
  { value: 'military', label: '参军入伍', desc: '转到部队团组织' }
]

const archiveDestinations = [
  { value: 'employment', label: '就业单位' },
  { value: 'talent_market', label: '人才市场' },
  { value: 'school', label: '升学学校' },
  { value: 'hometown', label: '回原籍' },
  { value: 'other', label: '其他' }
]

const certificateTypes = ['毕业证书', '学位证书', '荣誉证书', '其他证书']

// State
const isLoading = ref(false)
const errorMsg = ref('')
const moduleCode = ref('')
const batchId = ref(0)
const nodeId = ref(0)
const student = ref<{ name: string; studentNo: string; department: string; className: string } | null>(null)
const nodeStatus = ref<'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'LOCKED'>('PENDING')
const canProcess = ref(false)
const isProcessing = ref(false)
const remark = ref('')

const checkItems = ref<Array<{ text: string; checked: boolean }>>([])
const formData = reactive<Record<string, any>>({
  direction: '',
  targetOrganization: '',
  destination: '',
  receiverName: '',
  receiverAddress: '',
  certificates: [] as string[],
  pickupMethod: 'self',
  agentName: '',
  agentPhone: ''
})

const completedInfo = ref<{ time: string; operator: string; remark?: string }>({} as any)

const { showMockScan, handleScan: mockHandleScan, handleMockScanResult } = useMockScan()

const moduleConfig = computed(() => {
  return MODULE_CONFIGS[moduleCode.value] || {
    title: '环节办理',
    confirmTitle: '办理确认',
    gradient: 'linear-gradient(135deg, #07c160 0%, #10ac84 100%)',
    checkItems: ['已确认办理条件']
  }
})

const canSubmit = computed(() => {
  if (!checkItems.value.every(item => item.checked)) return false

  if (moduleCode.value === 'PARTY') {
    return !!(formData.direction && formData.targetOrganization?.trim())
  }
  if (moduleCode.value === 'ARCHIVE') {
    return !!(formData.destination && formData.receiverName?.trim())
  }
  if (moduleCode.value === 'CERTIFICATE') {
    if (!formData.certificates?.length) return false
    if (formData.pickupMethod === 'agent' && (!formData.agentName || !formData.agentPhone)) return false
    return true
  }

  return true
})

const { scanAndRoute } = useScan()

onLoad((options) => {
  const studentNo = options?.studentNo
  batchId.value = Number(options?.batchId) || 0
  nodeId.value = Number(options?.nodeId) || 0
  moduleCode.value = options?.moduleCode || ''
  const fromQR = options?.fromQR === 'true'

  if (studentNo) {
    loadStudentInfo(studentNo, fromQR)
  } else {
    errorMsg.value = '缺少学生信息参数'
  }
})

const loadStudentInfo = async (studentNo: string, fromQR: boolean = false) => {
  isLoading.value = true
  errorMsg.value = ''

  try {
    const data = await teacherApi.searchStudent(studentNo)
    student.value = {
      name: data.name,
      studentNo: data.studentNo,
      department: data.department,
      className: data.className
    }

    // Find the matching node
    const node = data.processNodes?.find(n => n.nodeCode === moduleCode.value)
    if (node) {
      nodeStatus.value = node.status
      canProcess.value = node.canProcess
    } else {
      // Default to processable for known module codes from QR
      nodeStatus.value = fromQR ? 'IN_PROGRESS' : 'PENDING'
      canProcess.value = fromQR
    }
  } catch {
    // Fallback mock data
    student.value = {
      name: '张三',
      studentNo: studentNo,
      department: '计算机学院',
      className: '软件2201班'
    }
    nodeStatus.value = 'IN_PROGRESS'
    canProcess.value = true
  } finally {
    // Initialize check items from config
    checkItems.value = (moduleConfig.value.checkItems || []).map(text => ({ text, checked: false }))
    isLoading.value = false
  }
}

const toggleCheckItem = (index: number) => {
  checkItems.value[index].checked = !checkItems.value[index].checked
}

const toggleCertificate = (type: string) => {
  if (!formData.certificates) formData.certificates = []
  const idx = formData.certificates.indexOf(type)
  if (idx >= 0) {
    formData.certificates.splice(idx, 1)
  } else {
    formData.certificates.push(type)
  }
}

const getPartyPlaceholder = () => {
  const dir = partyDirections.find(d => d.value === formData.direction)
  return dir ? `请输入${dir.label}团组织名称` : '请输入目标团组织名称'
}

const handleConfirm = async () => {
  if (!canSubmit.value) return

  const { confirm } = await uni.showModal({
    title: '确认办理',
    content: `确认完成 ${student.value?.name} 的 ${moduleConfig.value.title}？`,
    confirmText: '确认办理',
    cancelText: '取消'
  })

  if (!confirm) return

  isProcessing.value = true

  try {
    await new Promise(resolve => setTimeout(resolve, 800))

    nodeStatus.value = 'COMPLETED'
    canProcess.value = false
    completedInfo.value = {
      time: new Date().toISOString(),
      operator: '当前教师',
      remark: remark.value || undefined
    }

    uni.showToast({ title: '办理成功', icon: 'success', duration: 2000 })
  } catch (error: any) {
    uni.showToast({ title: error.message || '办理失败', icon: 'none' })
  } finally {
    isProcessing.value = false
  }
}

const getStatusIcon = (status: string) => {
  const map: Record<string, string> = { PENDING: '📋', IN_PROGRESS: '◐', COMPLETED: '✓', LOCKED: '🔒' }
  return map[status] || '○'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = { PENDING: '未办理', IN_PROGRESS: '待办理', COMPLETED: '已办理', LOCKED: '未解锁' }
  return map[status] || '未知'
}

const getStatusDesc = (status: string) => {
  const name = moduleConfig.value.title
  const map: Record<string, string> = {
    PENDING: `该学生尚未开始办理${name}`,
    IN_PROGRESS: `请确认学生已完成相关手续`,
    COMPLETED: `该学生${name}已完成`,
    LOCKED: '请先完成前置环节办理'
  }
  return map[status] || ''
}

const formatTime = (time: string) => {
  if (!time) return ''
  const date = new Date(time)
  return date.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

const goBack = () => uni.navigateBack()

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
.generic-process-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
}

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
    }
  }

  .title {
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
  }
}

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

@keyframes spin { to { transform: rotate(360deg); } }

.student-mini-card {
  margin: 24rpx 24rpx 0;
  padding: 32rpx;
  border-radius: 16rpx;

  .student-basic {
    display: flex;
    align-items: baseline;
    gap: 16rpx;
    margin-bottom: 16rpx;

    .name { font-size: 40rpx; font-weight: 600; color: #fff; }
    .student-no { font-size: 28rpx; color: rgba(255, 255, 255, 0.8); }
  }

  .student-meta {
    display: flex;
    gap: 24rpx;
    text { font-size: 26rpx; color: rgba(255, 255, 255, 0.9); }
  }
}

.node-status-section {
  margin: 24rpx;
  padding: 32rpx;
  border-radius: 16rpx;
  background: #fff;

  &.PENDING { background: rgba(153, 153, 153, 0.05); }
  &.IN_PROGRESS { background: rgba(24, 144, 255, 0.05); }
  &.COMPLETED { background: rgba(7, 193, 96, 0.05); }
  &.LOCKED { background: rgba(153, 153, 153, 0.05); }

  .status-header {
    display: flex;
    align-items: center;
    gap: 24rpx;

    .status-icon {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 40rpx;
      background: rgba(255, 255, 255, 0.5);
    }

    .status-info {
      flex: 1;
      .status-text { font-size: 34rpx; font-weight: 600; color: #333; display: block; margin-bottom: 8rpx; }
      .status-desc { font-size: 26rpx; color: #666; }
    }
  }
}

.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 0 24rpx 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);

  .card-header {
    margin-bottom: 32rpx;
    .title { font-size: 32rpx; font-weight: 600; color: #333; }
  }
}

.process-card {
  .form-section {
    margin-bottom: 32rpx;

    .section-title {
      font-size: 30rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 16rpx;
      display: block;

      .required { color: #ee0a24; }
    }

    .module-desc {
      font-size: 28rpx;
      color: #666;
      line-height: 1.6;
      background: #f8f8f8;
      padding: 24rpx;
      border-radius: 12rpx;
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
        .direction-name { font-size: 30rpx; color: #333; font-weight: 500; display: block; margin-bottom: 8rpx; }
        .direction-desc { font-size: 24rpx; color: #999; }
      }
    }
  }

  .checkbox-list {
    .checkbox-item {
      display: flex;
      align-items: center;
      padding: 20rpx 0;
      border-bottom: 1rpx solid #f5f5f5;

      &:last-child { border-bottom: none; }
      &.checked .check-text { color: #07c160; }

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
      }

      .check-text {
        flex: 1;
        font-size: 28rpx;
        color: #333;
      }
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

        &:last-child { border-bottom: none; }
        &.checked .check-text { color: #07c160; }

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

      &:disabled { background: #ccc; }
    }

    .confirm-tip {
      text-align: center;
      font-size: 26rpx;
      color: #999;
      margin-top: 16rpx;
    }
  }
}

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
      .label { font-size: 28rpx; color: #666; }
      .value { font-size: 28rpx; color: #333; }
    }
  }
}

.locked-card {
  text-align: center;
  padding: 64rpx 48rpx;

  .locked-icon { font-size: 120rpx; margin-bottom: 32rpx; }
  .locked-title { font-size: 32rpx; font-weight: 600; color: #999; margin-bottom: 16rpx; display: block; }
  .locked-desc { font-size: 28rpx; color: #999; margin-bottom: 48rpx; display: block; }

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

    &.btn-primary { background: #07c160; color: #fff; }
    &.btn-secondary { background: #f5f5f5; color: #666; }
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 200rpx 40rpx;

  .empty-icon { font-size: 120rpx; margin-bottom: 32rpx; }
  .empty-text { font-size: 30rpx; color: #666; margin-bottom: 32rpx; }

  .btn-retry {
    padding: 24rpx 48rpx;
    background: #07c160;
    color: #fff;
    border-radius: 44rpx;
    font-size: 30rpx;
  }
}
</style>

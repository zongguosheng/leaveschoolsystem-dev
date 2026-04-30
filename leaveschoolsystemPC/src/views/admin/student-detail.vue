<template>
  <div class="student-detail">
    <!-- 页面标题 -->
    <div class="page-header">
      <h3 class="page-title">{{ studentInfo.name }} - 学生详情</h3>
      <span class="back-link" @click="$router.back()">← 返回列表</span>
    </div>

    <!-- 详情卡片 -->
    <div class="detail-card">
      <!-- 基本信息 -->
      <div class="detail-group">
        <div class="group-title">
          <span class="group-title__bar"></span>
          <span class="group-title__text">基本信息</span>
        </div>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">学号</span>
            <span class="detail-value">{{ studentInfo.studentNo }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">姓名</span>
            <span class="detail-value">{{ studentInfo.name }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">性别</span>
            <span class="detail-value">{{ studentInfo.gender }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">联系电话</span>
            <span class="detail-value">{{ maskPhone(studentInfo.phone) }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">学院</span>
            <span class="detail-value">{{ studentInfo.college }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">专业</span>
            <span class="detail-value">{{ studentInfo.major }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">班级</span>
            <span class="detail-value">{{ studentInfo.className }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">批次</span>
            <span class="detail-value">{{ studentInfo.batchName }}</span>
          </div>
          <div class="detail-item detail-item-full-width">
            <span class="detail-label">状态</span>
            <span class="detail-value">
              <el-tag :type="getStatusType(studentInfo.status)">
                {{ getStatusText(studentInfo.status) }}
              </el-tag>
            </span>
          </div>
        </div>
      </div>

      <!-- 住宿信息 -->
      <div class="detail-group">
        <div class="group-title">
          <span class="group-title__bar"></span>
          <span class="group-title__text">住宿信息</span>
        </div>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">楼栋</span>
            <span class="detail-value">{{ dormInfo.building }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">房间</span>
            <span class="detail-value">{{ dormInfo.room }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">床位</span>
            <span class="detail-value">{{ dormInfo.bed }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">入住日期</span>
            <span class="detail-value">{{ dormInfo.checkInDate }}</span>
          </div>
        </div>
      </div>

      <!-- 离校办理进度 -->
      <div class="detail-group">
        <div class="group-title">
          <span class="group-title__bar"></span>
          <span class="group-title__text">离校办理进度</span>
        </div>

        <div v-if="processLoading" class="process-loading">
          <el-skeleton :rows="5" animated />
        </div>

        <div v-else-if="!processStatus" class="process-empty">
          <el-empty description="该学生尚未初始化流程" />
          <el-button type="primary" @click="handleInitProcess">初始化流程</el-button>
        </div>

        <el-collapse v-else v-model="activeGroups">
          <el-collapse-item
            v-for="group in processStatus.groups"
            :key="group.groupId"
            :name="group.groupId"
            :disabled="false"
          >
            <!-- 分组头部 -->
            <template #title>
              <div class="group-title-row">
                <el-icon v-if="group.status === GroupStatus.LOCKED" class="group-icon locked">
                  <Lock />
                </el-icon>
                <el-icon v-else-if="group.status === GroupStatus.COMPLETED" class="group-icon completed">
                  <CircleCheck />
                </el-icon>
                <el-icon v-else class="group-icon processing">
                  <Loading />
                </el-icon>
                <span class="group-name">{{ group.groupName }}</span>
                <el-tag :type="getGroupStatusType(group.status)" size="small">
                  {{ group.statusText }} {{ group.completedCount }}/{{ group.totalCount }}
                </el-tag>
                <span v-if="group.lockedReason" class="lock-reason">
                  {{ group.lockedReason }}
                </span>
              </div>
            </template>

            <!-- 节点列表 -->
            <div class="node-list">
              <div
                v-for="node in group.nodes"
                :key="node.nodeId"
                class="node-item"
                :class="{ 'node-active': node.status === NodeStatus.IN_PROGRESS }"
              >
                <div class="node-info">
                  <span class="node-name">{{ node.name }}</span>
                  <el-tag :type="getNodeStatusType(node.status)" size="small">
                    {{ node.statusText }}
                  </el-tag>
                  <el-tag
                    v-if="node.isRequired"
                    type="danger"
                    size="small"
                    effect="plain"
                  >
                    必需
                  </el-tag>
                  <el-tag v-else type="info" size="small" effect="plain">
                    可选
                  </el-tag>
                </div>

                <!-- 节点操作按钮 -->
                <div class="node-actions">
                  <template v-if="!group.canProcess || !node.canProcess">
                    <el-tooltip content="当前分组处于锁定状态，无法操作">
                      <el-icon class="locked-icon"><Lock /></el-icon>
                    </el-tooltip>
                  </template>

                  <template v-else>
                    <!-- 未开始 -->
                    <template v-if="node.status === NodeStatus.NOT_STARTED">
                      <el-button
                        type="primary"
                        size="small"
                        @click.stop="handleStartNode(node)"
                      >
                        开始办理
                      </el-button>
                    </template>

                    <!-- 进行中 -->
                    <template v-else-if="node.status === NodeStatus.IN_PROGRESS">
                      <el-dropdown
                        split-button
                        type="success"
                        size="small"
                        @click.stop="openCompleteDialog(node)"
                      >
                        <span>完成</span>
                        <template #dropdown>
                          <el-dropdown-menu>
                            <el-dropdown-item
                              v-if="!node.isRequired"
                              @click.stop="openSkipDialog(node)"
                            >
                              跳过
                            </el-dropdown-item>
                            <el-dropdown-item @click.stop="handleResetNode(node)">
                              重置
                            </el-dropdown-item>
                          </el-dropdown-menu>
                        </template>
                      </el-dropdown>
                    </template>

                    <!-- 已完成/已跳过 -->
                    <template v-else>
                      <el-button
                        type="warning"
                        size="small"
                        @click.stop="handleResetNode(node)"
                      >
                        重置
                      </el-button>
                    </template>
                  </template>
                </div>
              </div>
            </div>
          </el-collapse-item>
        </el-collapse>

        <!-- 整体进度 -->
        <div v-if="processStatus" class="overall-progress">
          <span class="progress-label">整体进度：</span>
          <el-progress
            :percentage="overallProgress"
            :status="overallProgress === 100 ? 'success' : ''"
          />
        </div>
      </div>

      <!-- 办理记录 -->
      <div class="detail-group">
        <div class="group-title">
          <span class="group-title__bar"></span>
          <span class="group-title__text">办理记录</span>
        </div>
        <el-timeline v-if="operationLogs.length > 0">
          <el-timeline-item
            v-for="log in operationLogs"
            :key="log.id"
            :timestamp="log.time"
          >
            {{ log.content }}
          </el-timeline-item>
        </el-timeline>
        <el-empty v-else description="暂无办理记录" />
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="detail-actions">
      <el-button type="primary" @click="handleEdit">编辑</el-button>
      <el-button @click="$router.back()">返回</el-button>
    </div>

    <!-- 完成节点对话框 -->
    <el-dialog
      v-model="completeDialog.visible"
      title="完成节点"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="completeDialog.form">
        <el-form-item label="节点">
          <span>{{ completeDialog.node?.name }}</span>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="completeDialog.form.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入完成备注（可选）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="completeDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="completeDialog.loading" @click="confirmComplete">
          确认完成
        </el-button>
      </template>
    </el-dialog>

    <!-- 跳过节点对话框 -->
    <el-dialog
      v-model="skipDialog.visible"
      title="跳过节点"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-alert
        type="warning"
        :closable="false"
        description="跳过可选节点后，学生将不需要完成此环节"
        style="margin-bottom: 16px"
      />
      <el-form :model="skipDialog.form">
        <el-form-item label="节点">
          <span>{{ skipDialog.node?.name }}</span>
        </el-form-item>
        <el-form-item label="跳过原因" required>
          <el-input
            v-model="skipDialog.form.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入跳过原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="skipDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="skipDialog.loading" @click="confirmSkip">
          确认跳过
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getStudentProcessStatus,
  startProcessNode,
  completeProcessNode,
  skipProcessNode,
  resetProcessNode,
  initStudentProcess
} from '@/api/process-engine'
import { getStudentInfo } from '@/api/studentInfo'
import type {
  StudentProcessStatusResponse,
  GroupStatusView,
  NodeStatusView
} from '@/types/process-engine'
import { NodeStatus, GroupStatus } from '@/types/process-engine'

interface StudentInfo {
  id: number
  studentNo: string
  name: string
  gender: string
  college: string
  major: string
  className: string
  batchName: string
  phone: string
  status: number
  batchId?: number
  studentType?: string
}

interface DormInfo {
  building: string
  room: string
  bed: string
  checkInDate: string
}

interface OperationLog {
  id: number
  time: string
  content: string
}

// Axios 错误类型
interface AxiosError {
  response?: {
    status: number
  }
  message?: string
}

const route = useRoute()
const router = useRouter()
const studentId = Number(route.params.id)

// 批次ID和学生类型（实际应从学生信息API获取）
const batchId = ref<number>(1)
const studentType = ref<string>('undergraduate')

const studentInfo = ref<StudentInfo>({
  id: studentId,
  studentNo: '2021001001',
  name: '张三',
  gender: '男',
  college: '计算机学院',
  major: '软件工程',
  className: '软工2101',
  batchName: '2024届毕业生离校',
  phone: '13800138001',
  status: 1
})

const dormInfo = ref<DormInfo>({
  building: 'A栋',
  room: '101',
  bed: '1号床',
  checkInDate: '2021-09-01'
})

// 流程状态
const processStatus = ref<StudentProcessStatusResponse | null>(null)
const processLoading = ref(false)
const activeGroups = ref<number[]>([])

// 操作记录（从流程状态生成）
const operationLogs = ref<OperationLog[]>([])

// 对话框状态
const completeDialog = reactive({
  visible: false,
  loading: false,
  node: null as NodeStatusView | null,
  form: {
    remark: ''
  }
})

const skipDialog = reactive({
  visible: false,
  loading: false,
  node: null as NodeStatusView | null,
  form: {
    reason: ''
  }
})

// 整体进度百分比
const overallProgress = computed(() => {
  if (!processStatus.value || !processStatus.value.groups.length) return 0

  const totalNodes = processStatus.value.groups.reduce(
    (sum, group) => sum + group.nodes.length,
    0
  )
  const completedNodes = processStatus.value.groups.reduce(
    (sum, group) => sum + group.nodes.filter(n => n.status === NodeStatus.COMPLETED || n.status === NodeStatus.SKIPPED).length,
    0
  )

  return totalNodes > 0 ? Math.round((completedNodes / totalNodes) * 100) : 0
})

// 状态映射
const getStatusType = (status: number): string => {
  const map: Record<number, string> = { 0: 'info', 1: 'warning', 2: 'success' }
  return map[status] || 'info'
}

const getStatusText = (status: number): string => {
  const map: Record<number, string> = { 0: '未办理', 1: '办理中', 2: '已完成' }
  return map[status] || '未知'
}

const getGroupStatusType = (status: GroupStatus): string => {
  const map: Record<GroupStatus, string> = {
    [GroupStatus.LOCKED]: 'info',
    [GroupStatus.PROCESSABLE]: 'warning',
    [GroupStatus.COMPLETED]: 'success'
  }
  return map[status] || 'info'
}

const getNodeStatusType = (status: NodeStatus): string => {
  const map: Record<NodeStatus, string> = {
    [NodeStatus.NOT_STARTED]: 'info',
    [NodeStatus.IN_PROGRESS]: 'warning',
    [NodeStatus.COMPLETED]: 'success',
    [NodeStatus.SKIPPED]: 'info'
  }
  return map[status] || 'info'
}

const maskPhone = (phone: string): string => {
  if (!phone || phone.length < 7) return phone
  return phone.slice(0, 3) + '****' + phone.slice(7)
}

// 获取学生流程状态
const fetchProcessStatus = async () => {
  if (!batchId.value) {
    processStatus.value = null
    return
  }

  processLoading.value = true
  try {
    processStatus.value = await getStudentProcessStatus(studentId, batchId.value)

    // 自动展开可办理的分组
    if (processStatus.value) {
      activeGroups.value = processStatus.value.groups
        .filter(g => g.status === GroupStatus.PROCESSABLE || g.status === GroupStatus.COMPLETED)
        .map(g => g.groupId)

      // 生成操作记录
      generateOperationLogs(processStatus.value)
    }
  } catch (error: unknown) {
    // 如果返回404表示流程未初始化
    const axiosError = error as AxiosError
    if (axiosError?.response?.status === 404 || axiosError?.message?.includes('未初始化')) {
      processStatus.value = null
    } else {
      const errMsg = axiosError?.message || '获取流程状态失败'
      ElMessage.error(errMsg)
    }
  } finally {
    processLoading.value = false
  }
}

// 生成操作记录
const generateOperationLogs = (status: StudentProcessStatusResponse) => {
  const logs: OperationLog[] = []
  let logId = 1

  status.groups.forEach(group => {
    group.nodes.forEach(node => {
      if (node.status === NodeStatus.IN_PROGRESS && node.startedAt) {
        logs.push({
          id: logId++,
          time: node.startedAt,
          content: `开始办理"${node.name}"环节`
        })
      } else if (node.status === NodeStatus.COMPLETED && node.completedAt) {
        logs.push({
          id: logId++,
          time: node.completedAt,
          content: `完成"${node.name}"环节`
        })
      } else if (node.status === NodeStatus.SKIPPED && node.completedAt) {
        logs.push({
          id: logId++,
          time: node.completedAt,
          content: `跳过"${node.name}"环节`
        })
      }
    })
  })

  // 按时间降序排序
  logs.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
  operationLogs.value = logs
}

// 初始化学生流程
const handleInitProcess = async () => {
  if (!studentType.value) {
    ElMessage.warning('无法确定学生类型')
    return
  }

  try {
    await ElMessageBox.confirm(
      '确定要初始化该学生的离校流程吗？',
      '初始化流程',
      { type: 'info' }
    )

    await initStudentProcess(studentId, batchId.value, studentType.value)
    ElMessage.success('流程初始化成功')
    await fetchProcessStatus()
  } catch (error: unknown) {
    if (error !== 'cancel') {
      const axiosError = error as AxiosError
      const errMsg = axiosError?.message || '初始化失败'
      ElMessage.error(errMsg)
    }
  }
}

// 开始办理节点
const handleStartNode = async (node: NodeStatusView) => {
  try {
    await startProcessNode(node.nodeId, studentId, batchId.value)
    ElMessage.success(`已开始办理"${node.name}"`)
    await fetchProcessStatus()
  } catch (error: unknown) {
    ElMessage.error(error?.message || '操作失败')
  }
}

// 打开完成对话框
const openCompleteDialog = (node: NodeStatusView) => {
  completeDialog.node = node
  completeDialog.form.remark = ''
  completeDialog.visible = true
}

// 确认完成节点
const confirmComplete = async () => {
  if (!completeDialog.node) return

  completeDialog.loading = true
  try {
    await completeProcessNode(
      completeDialog.node.nodeId,
      studentId,
      batchId.value,
      completeDialog.form.remark
    )
    ElMessage.success(`已完成"${completeDialog.node.name}"`)
    completeDialog.visible = false
    await fetchProcessStatus()
  } catch (error: unknown) {
    const axiosError = error as AxiosError
    const errMsg = axiosError?.message || '操作失败'
    ElMessage.error(errMsg)
  } finally {
    completeDialog.loading = false
  }
}

// 打开跳过对话框
const openSkipDialog = (node: NodeStatusView) => {
  skipDialog.node = node
  skipDialog.form.reason = ''
  skipDialog.visible = true
}

// 确认跳过节点
const confirmSkip = async () => {
  if (!skipDialog.node) return

  if (!skipDialog.form.reason.trim()) {
    ElMessage.warning('请输入跳过原因')
    return
  }

  skipDialog.loading = true
  try {
    await skipProcessNode(
      skipDialog.node.nodeId,
      studentId,
      batchId.value,
      skipDialog.form.reason
    )
    ElMessage.success(`已跳过"${skipDialog.node.name}"`)
    skipDialog.visible = false
    await fetchProcessStatus()
  } catch (error: unknown) {
    const axiosError = error as AxiosError
    const errMsg = axiosError?.message || '操作失败'
    ElMessage.error(errMsg)
  } finally {
    skipDialog.loading = false
  }
}

// 重置节点
const handleResetNode = async (node: NodeStatusView) => {
  try {
    await ElMessageBox.confirm(
      `确定要重置"${node.name}"节点吗？重置后将回到未开始状态。`,
      '确认重置',
      {
        confirmButtonText: '确认重置',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await resetProcessNode(node.nodeId, studentId, batchId.value, '管理员手动重置')
    ElMessage.success(`已重置"${node.name}"`)
    await fetchProcessStatus()
  } catch (error: unknown) {
    if (error !== 'cancel') {
      const axiosError = error as AxiosError
      const errMsg = axiosError?.message || '重置失败'
      ElMessage.error(errMsg)
    }
  }
}

const handleEdit = () => {
  router.push(`/student-list?edit=${studentId}`)
}

// 获取学生详情
const fetchStudentDetail = async () => {
  try {
    const data = await getStudentInfo(batchId.value, studentId)

    // 更新学生信息
    studentInfo.value = {
      id: data.studentId,
      studentNo: data.studentNo,
      name: data.studentName,
      gender: data.gender || '男',
      college: data.department,
      major: data.major,
      className: data.className,
      batchName: '2024届毕业生离校',
      phone: data.phone || '',
      status: data.status
    }

    // 更新学生类型
    studentType.value = data.studentType || 'undergraduate'
  } catch (error: unknown) {
    const axiosError = error as AxiosError
    const errMsg = axiosError?.message || '获取学生信息失败'
    ElMessage.error(errMsg)
  }
}

onMounted(() => {
  fetchStudentDetail()
  fetchProcessStatus()
})
</script>

<style scoped>
.student-detail {
  padding: var(--spacing-md);
  background: var(--bg-page);
}

.page-header {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: var(--font-size-lg);
  color: var(--color-text-primary);
  font-weight: 600;
  margin: 0;
}

.back-link {
  color: var(--color-primary);
  cursor: pointer;
  font-size: var(--font-size-sm);
}

.back-link:hover {
  color: var(--color-primary-dark);
}

.detail-card {
  background: var(--bg-card);
  padding: var(--spacing-lg);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-hover);
}

.detail-group {
  margin-bottom: var(--layout-group-gap);
}

.detail-group:last-of-type {
  margin-bottom: 0;
}

.group-title {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid var(--border-color);
}

.group-title__bar {
  width: 4px;
  height: 12px;
  background: var(--color-primary);
  border-radius: 2px;
}

.group-title__text {
  font-size: var(--font-size-base);
  color: var(--color-text-primary);
  font-weight: 500;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-md) var(--spacing-lg);
  padding: 0 var(--spacing-md);
}

.detail-item {
  display: flex;
  align-items: center;
}

.detail-item-full-width {
  grid-column: 1 / -1;
}

.detail-label {
  width: var(--layout-label-width);
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
}

.detail-value {
  flex: 1;
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
}

/* 流程进度区域样式 */
.process-loading {
  padding: var(--spacing-md);
}

.process-empty {
  text-align: center;
  padding: var(--spacing-lg);
}

.group-title-row {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  flex: 1;
}

.group-icon {
  font-size: 16px;
}

.group-icon.locked {
  color: var(--color-text-tertiary);
}

.group-icon.completed {
  color: var(--color-success);
}

.group-icon.processing {
  color: var(--color-primary);
}

.group-name {
  font-weight: 500;
  flex: 1;
}

.lock-reason {
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
  margin-left: var(--spacing-sm);
}

.node-list {
  padding: var(--spacing-sm) 0;
}

.node-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-sm) var(--spacing-md);
  border-bottom: 1px solid var(--border-color-light);
  transition: background-color 0.2s;
}

.node-item:last-child {
  border-bottom: none;
}

.node-item:hover {
  background-color: var(--bg-hover);
}

.node-active {
  background-color: var(--color-primary-light-9);
}

.node-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  flex: 1;
}

.node-name {
  font-weight: 500;
  min-width: 100px;
  color: var(--color-text-primary);
}

.node-actions {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.locked-icon {
  color: var(--color-text-tertiary);
  font-size: 16px;
}

.overall-progress {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  margin-top: var(--spacing-lg);
  padding-top: var(--spacing-md);
  border-top: 1px solid var(--border-color);
}

.progress-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.overall-progress :deep(.el-progress) {
  flex: 1;
}

/* 办理记录时间线 */
.process-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.process-title {
  font-weight: 500;
}

.detail-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--button-gap);
  margin-top: var(--spacing-md);
  padding: var(--spacing-md) var(--spacing-lg);
  background: var(--bg-card);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-hover);
}

.detail-actions .el-button {
  width: var(--button-width);
  height: var(--button-height);
}
</style>

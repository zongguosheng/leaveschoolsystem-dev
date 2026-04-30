<template>
  <div class="batch-detail">
    <!-- 页面标题 -->
    <div class="page-header">
      <h3 class="page-title">批次详情</h3>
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
            <span class="detail-label">批次名称</span>
            <span class="detail-value">{{ batchInfo.name }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">毕业年份</span>
            <span class="detail-value">{{ batchInfo.year }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">学期</span>
            <span class="detail-value">{{ batchInfo.semester }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">状态</span>
            <span class="detail-value">
              <el-tag :type="getStatusType(batchInfo.status)">{{ getStatusText(batchInfo.status) }}</el-tag>
            </span>
          </div>
          <div class="detail-item">
            <span class="detail-label">开始时间</span>
            <span class="detail-value">{{ batchInfo.startTime }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">结束时间</span>
            <span class="detail-value">{{ batchInfo.endTime }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">学生人数</span>
            <span class="detail-value">{{ batchInfo.studentCount }} 人</span>
          </div>
          <div class="detail-item detail-item-full-width">
            <span class="detail-label">批次说明</span>
            <span class="detail-value">{{ batchInfo.description || '无' }}</span>
          </div>
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="detail-group">
        <div class="group-title">
          <span class="group-title__bar"></span>
          <span class="group-title__text">统计数据</span>
        </div>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">总学生数</span>
            <span class="detail-value">{{ statistics.totalStudents }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">已完成</span>
            <span class="detail-value" style="color: var(--color-success);">{{ statistics.completedStudents }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">办理中</span>
            <span class="detail-value" style="color: var(--color-warning);">{{ statistics.processingStudents }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">完成率</span>
            <span class="detail-value" style="color: var(--color-primary);">{{ statistics.completionRate }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 标签页 -->
    <div class="detail-card" style="margin-top: var(--spacing-md);">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="学生名单" name="students">
          <student-list-tab :batch-id="batchId" />
        </el-tab-pane>
        <el-tab-pane label="院系统计" name="department">
          <department-stats-tab :batch-id="batchId" />
        </el-tab-pane>
        <el-tab-pane label="办理进度" name="progress">
          <progress-stats-tab :batch-id="batchId" />
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 操作按钮 -->
    <div class="detail-actions">
      <el-button type="primary" @click="handleEdit">编辑</el-button>
      <el-dropdown style="margin-left: var(--button-gap);">
        <el-button>
          更多操作<el-icon class="el-icon--right"><ArrowDown /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="handleStart" :disabled="batchInfo.status !== 0">开始办理</el-dropdown-item>
            <el-dropdown-item @click="handleEnd" :disabled="batchInfo.status !== 1">结束办理</el-dropdown-item>
            <el-dropdown-item @click="handleArchive" :disabled="batchInfo.status !== 2">归档</el-dropdown-item>
            <el-dropdown-item divided @click="handleDelete" :disabled="batchInfo.status !== 0">删除</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-button @click="$router.back()">返回</el-button>
    </div>

    <!-- 编辑弹窗 -->
    <batch-form-dialog
      v-model:visible="showEditDialog"
      :batch-data="batchInfo"
      @success="fetchBatchDetail"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import StudentListTab from './components/student-list-tab.vue'
import DepartmentStatsTab from './components/department-stats-tab.vue'
import ProgressStatsTab from './components/progress-stats-tab.vue'
import BatchFormDialog from './components/batch-form-dialog.vue'

interface BatchInfo {
  id: number
  name: string
  year: string
  semester: string
  startTime: string
  endTime: string
  status: number
  studentCount: number
  description: string
}

interface Statistics {
  totalStudents: number
  completedStudents: number
  processingStudents: number
  pendingStudents: number
  completionRate: number
}

const route = useRoute()
const router = useRouter()
const batchId = Number(route.params.id)

const activeTab = ref('students')
const showEditDialog = ref(false)

const batchInfo = ref<BatchInfo>({
  id: 0,
  name: '',
  year: '',
  semester: '',
  startTime: '',
  endTime: '',
  status: 0,
  studentCount: 0,
  description: ''
})

const statistics = ref<Statistics>({
  totalStudents: 3500,
  completedStudents: 2800,
  processingStudents: 600,
  pendingStudents: 100,
  completionRate: 80
})

const getStatusType = (status: number): string => {
  const map: Record<number, string> = { 0: 'info', 1: 'success', 2: 'warning', 3: 'info' }
  return map[status] || 'info'
}

const getStatusText = (status: number): string => {
  const map: Record<number, string> = { 0: '草稿', 1: '进行中', 2: '已结束', 3: '已归档' }
  return map[status] || '未知'
}

const fetchBatchDetail = async () => {
  batchInfo.value = {
    id: batchId,
    name: '2024届毕业生离校',
    year: '2024',
    semester: '春季',
    startTime: '2024-05-01 00:00:00',
    endTime: '2024-06-30 23:59:59',
    status: 1,
    studentCount: 3500,
    description: '2024届本科毕业生离校办理'
  }
}

const handleEdit = () => {
  showEditDialog.value = true
}

const handleStart = async () => {
  try {
    await ElMessageBox.confirm('确定要开始办理吗？开始后学生可以开始离校办理。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('开始办理成功')
    fetchBatchDetail()
  } catch {
    // 取消
  }
}

const handleEnd = async () => {
  try {
    await ElMessageBox.confirm('确定要结束办理吗？结束后将停止新的办理。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('结束办理成功')
    fetchBatchDetail()
  } catch {
    // 取消
  }
}

const handleArchive = async () => {
  try {
    await ElMessageBox.confirm('确定要归档吗？归档后数据将变为只读。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('归档成功')
    fetchBatchDetail()
  } catch {
    // 取消
  }
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除该批次吗？此操作不可恢复。', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })
    ElMessage.success('删除成功')
    router.push('/batch')
  } catch {
    // 取消
  }
}

onMounted(() => {
  fetchBatchDetail()
})
</script>

<style scoped>
.batch-detail {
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

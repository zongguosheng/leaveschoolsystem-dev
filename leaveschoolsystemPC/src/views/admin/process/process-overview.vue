<template>
  <div class="process-overview">
    <PageTitle title="学生办理数据总览" description="查看所有学生各环节办理情况" />

    <SearchForm
      :fields="searchFields"
      @search="handleSearch"
      @reset="handleReset"
    />

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :span="4">
        <el-card class="stat-card">
          <div class="stat-value">3,500</div>
          <div class="stat-label">总学生数</div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card class="stat-card success">
          <div class="stat-value">1,245</div>
          <div class="stat-label">已完成</div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card class="stat-card warning">
          <div class="stat-value">1,856</div>
          <div class="stat-label">办理中</div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card class="stat-card info">
          <div class="stat-value">399</div>
          <div class="stat-label">未开始</div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card class="stat-card danger">
          <div class="stat-value">85</div>
          <div class="stat-label">有异常</div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card class="stat-card">
          <div class="stat-value">35.6%</div>
          <div class="stat-label">完成率</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 各模块数量统计 -->
    <el-card class="module-stats-card">
      <template #header>
        <span>各环节办理统计</span>
      </template>
      <el-row :gutter="16">
        <el-col v-for="item in moduleStats" :key="item.code" :xs="12" :sm="8" :md="6" :lg="4">
          <el-card class="module-stat-card" :class="{ completed: item.code === 'info' || item.code === 'certificate' }">
            <div class="module-stat-number">
              {{ item.code === 'info' || item.code === 'certificate' ? item.completed : item.processing }}
            </div>
            <div class="module-stat-title">{{ item.name }}</div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>

    <div class="table-toolbar">
      <el-button type="primary" @click="handleExport">
        <el-icon><Download /></el-icon>导出数据
      </el-button>
    </div>

    <DataTable
      :columns="columns"
      :data="tableData"
      :loading="loading"
      :pagination="pagination"
      @page-change="handlePageChange"
    >
      <template #studentNo="{ row }">
        <el-link type="primary" @click="handleViewDetail(row)">{{ row.studentNo }}</el-link>
      </template>

      <template #overallStatus="{ row }">
        <el-tag :type="getStatusType(row.overallStatus)">
          {{ getStatusText(row.overallStatus) }}
        </el-tag>
      </template>

      <template #progress="{ row }">
        <el-progress :percentage="row.progress" :status="row.progress === 100 ? 'success' : ''" />
      </template>

      <template #nodeStatus="{ row }">
        <div class="node-status">
          <el-tooltip
            v-for="(node, index) in row.nodes"
            :key="index"
            :content="`${node.name}: ${getNodeStatusText(node.status)}`"
            placement="top"
          >
            <div class="node-dot" :class="node.status"></div>
          </el-tooltip>
        </div>
      </template>
    </DataTable>

    <!-- 学生详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="学生办理详情"
      width="800px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="学号">{{ currentStudent?.studentNo }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ currentStudent?.name }}</el-descriptions-item>
        <el-descriptions-item label="院系">{{ currentStudent?.department }}</el-descriptions-item>
        <el-descriptions-item label="专业">{{ currentStudent?.major }}</el-descriptions-item>
        <el-descriptions-item label="班级">{{ currentStudent?.className }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentStudent?.overallStatus)">
            {{ getStatusText(currentStudent?.overallStatus) }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <div class="detail-section">
        <h4>办理进度</h4>
        <ProcessStep
          :current="currentStudent?.currentGroupIndex || 0"
          :groups="currentStudent?.groups || []"
        />
      </div>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import PageTitle from '@/components/common/page-title.vue'
import SearchForm from '@/components/common/search-form.vue'
import DataTable from '@/components/common/data-table.vue'
import ProcessStep from '@/components/business/process-step-group.vue'

interface ModuleStat {
  code: string
  name: string
  isRequired: boolean
  completed: number
  processing: number
  pending: number
  progress: number
}

interface StudentNode {
  name: string
  status: string
}

interface StudentGroup {
  id: number
  name: string
  description: string
  modules: Array<{
    code: string
    name: string
    icon: string
    status: string
    isRequired: boolean
  }>
}

interface StudentRecord {
  id: number
  studentNo: string
  name: string
  department: string
  major: string
  className: string
  overallStatus: number
  progress: number
  currentGroupIndex: number
  nodes: StudentNode[]
  groups: StudentGroup[]
}

const loading = ref(false)
const detailVisible = ref(false)
const currentStudent = ref<StudentRecord | null>(null)

const moduleStats = ref<ModuleStat[]>([
  { code: 'info', name: '信息确认', isRequired: true, completed: 3200, processing: 200, pending: 100, progress: 91 },
  { code: 'finance', name: '财务清算', isRequired: true, completed: 2800, processing: 450, pending: 250, progress: 80 },
  { code: 'library', name: '图书馆', isRequired: true, completed: 3100, processing: 300, pending: 100, progress: 89 },
  { code: 'dormitory', name: '退寝办理', isRequired: true, completed: 1245, processing: 1800, pending: 455, progress: 36 },
  { code: 'certificate', name: '离校办结', isRequired: false, completed: 1245, processing: 0, pending: 2255, progress: 36 }
])

const searchFields = [
  { key: 'keyword', label: '关键字', type: 'input', placeholder: '学号/姓名' },
  { key: 'department', label: '院系', type: 'select', options: [
    { label: '计算机学院', value: '计算机学院' },
    { label: '管理学院', value: '管理学院' },
    { label: '工程学院', value: '工程学院' }
  ]},
  { key: 'status', label: '状态', type: 'select', options: [
    { label: '未开始', value: 0 },
    { label: '办理中', value: 1 },
    { label: '已完成', value: 2 }
  ]}
]

const columns = [
  { key: 'studentNo', title: '学号', slot: 'studentNo', width: 120 },
  { key: 'name', title: '姓名', width: 100 },
  { key: 'department', title: '院系', width: 150 },
  { key: 'major', title: '专业', width: 150 },
  { key: 'className', title: '班级', width: 120 },
  { key: 'overallStatus', title: '状态', slot: 'overallStatus', width: 100 },
  { key: 'progress', title: '进度', slot: 'progress', width: 150 },
  { key: 'nodes', title: '环节', slot: 'nodeStatus', minWidth: 200 }
]

const tableData = ref<StudentRecord[]>([
  {
    id: 1,
    studentNo: '2022010001',
    name: '张三',
    department: '计算机学院',
    major: '软件工程',
    className: '软工2201',
    overallStatus: 1,
    progress: 60,
    currentGroupIndex: 1,
    nodes: [
      { name: '信息确认', status: 'completed' },
      { name: '财务', status: 'completed' },
      { name: '图书馆', status: 'processing' },
      { name: '退寝', status: 'pending' },
      { name: '办结单', status: 'pending' }
    ],
    groups: [
      { id: 1, name: '基本信息', description: '确认个人基本信息', modules: [{ code: 'info', name: '信息确认', icon: 'User', status: 'completed', isRequired: true }] },
      { id: 2, name: '费用相关', description: '处理各类费用', modules: [{ code: 'finance', name: '财务缴费', icon: 'Money', status: 'processing', isRequired: true }] },
      { id: 3, name: '资产归还', description: '归还各类资产', modules: [{ code: 'library', name: '图书归还', icon: 'Reading', status: 'pending', isRequired: true }] }
    ]
  },
  {
    id: 2,
    studentNo: '2022010002',
    name: '李四',
    department: '计算机学院',
    major: '计算机科学',
    className: '计科2201',
    overallStatus: 2,
    progress: 100,
    currentGroupIndex: 2,
    nodes: [
      { name: '信息确认', status: 'completed' },
      { name: '财务', status: 'completed' },
      { name: '图书馆', status: 'completed' },
      { name: '退寝', status: 'completed' },
      { name: '办结单', status: 'completed' }
    ],
    groups: [
      { id: 1, name: '基本信息', description: '确认个人基本信息', modules: [{ code: 'info', name: '信息确认', icon: 'User', status: 'completed', isRequired: true }] },
      { id: 2, name: '费用相关', description: '处理各类费用', modules: [{ code: 'finance', name: '财务缴费', icon: 'Money', status: 'completed', isRequired: true }] },
      { id: 3, name: '资产归还', description: '归还各类资产', modules: [{ code: 'library', name: '图书归还', icon: 'Reading', status: 'completed', isRequired: true }] }
    ]
  }
])

const pagination = reactive({
  page: 1,
  size: 20,
  total: 3500
})

const getStatusType = (status: number): string => {
  const map: Record<number, string> = { 0: 'info', 1: 'warning', 2: 'success' }
  return map[status] || 'info'
}

const getStatusText = (status: number): string => {
  const map: Record<number, string> = { 0: '未开始', 1: '办理中', 2: '已完成' }
  return map[status] || '未知'
}

const getNodeStatusText = (status: string): string => {
  const map: Record<string, string> = { pending: '未开始', processing: '办理中', completed: '已完成', skipped: '已跳过' }
  return map[status] || '未知'
}

const handleSearch = (_values: Record<string, unknown>) => {
  // TODO: 调用API搜索
}

const handleReset = () => {
  // TODO: 重置搜索
}

const handlePageChange = (page: number, size: number) => {
  pagination.page = page
  pagination.size = size
}

const handleViewDetail = (row: StudentRecord) => {
  currentStudent.value = row
  detailVisible.value = true
}

const handleExport = () => {
  ElMessage.success('导出成功')
}
</script>

<style scoped>
.process-overview .stat-row {
  margin-bottom: var(--spacing-lg);
}

.process-overview .stat-row .stat-card {
  text-align: center;
}

.process-overview .stat-row .stat-card .stat-value {
  font-size: 28px;
  font-weight: bold;
  color: var(--color-primary);
}

.process-overview .stat-row .stat-card .stat-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
  margin-top: var(--spacing-sm);
}

.process-overview .stat-row .stat-card.success .stat-value { color: var(--color-success); }
.process-overview .stat-row .stat-card.warning .stat-value { color: var(--color-warning); }
.process-overview .stat-row .stat-card.info .stat-value { color: var(--color-text-tertiary); }
.process-overview .stat-row .stat-card.danger .stat-value { color: var(--color-error); }

.process-overview .table-toolbar {
  margin-bottom: var(--spacing-md);
}

.process-overview .node-status {
  display: flex;
  gap: 4px;
}

.process-overview .node-status .node-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.process-overview .node-status .node-dot.pending { background: var(--color-text-tertiary); }
.process-overview .node-status .node-dot.processing { background: var(--color-warning); }
.process-overview .node-status .node-dot.completed { background: var(--color-success); }
.process-overview .node-status .node-dot.skipped { background: var(--color-text-placeholder); }

.process-overview .module-stats-card {
  margin-bottom: var(--spacing-lg);
}

.process-overview .module-stat-card {
  text-align: center;
  margin-bottom: var(--spacing-md);
}

.process-overview .module-stat-card .module-stat-number {
  font-size: 28px;
  font-weight: bold;
  color: var(--color-warning);
}

.process-overview .module-stat-card.completed .module-stat-number {
  color: var(--color-success);
}

.process-overview .module-stat-card .module-stat-title {
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
  margin-top: var(--spacing-sm);
}

.process-overview .detail-section {
  margin-top: var(--spacing-lg);
}

.process-overview .detail-section h4 {
  margin-bottom: var(--spacing-md);
  font-size: var(--font-size-base);
  color: var(--color-text-primary);
}
</style>

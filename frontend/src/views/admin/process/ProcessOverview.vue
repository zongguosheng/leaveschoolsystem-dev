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

      <template #action="{ row }">
        <el-button link type="primary" @click="handleViewDetail(row)">查看详情</el-button>
        <el-button link type="primary" @click="handleProcess(row)">办理</el-button>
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
import PageTitle from '@/components/common/PageTitle.vue'
import SearchForm from '@/components/common/SearchForm.vue'
import DataTable from '@/components/common/DataTable.vue'
import ProcessStep from '@/components/business/ProcessStep.vue'

const loading = ref(false)
const detailVisible = ref(false)
const currentStudent = ref<any>(null)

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
  { key: 'nodes', title: '环节', slot: 'nodeStatus', minWidth: 200 },
  { key: 'action', title: '操作', slot: 'action', fixed: 'right', width: 150 }
]

const tableData = ref([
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

const getStatusType = (status: number) => {
  const map: Record<number, any> = { 0: 'info', 1: 'warning', 2: 'success' }
  return map[status] || 'info'
}

const getStatusText = (status: number) => {
  const map: Record<number, string> = { 0: '未开始', 1: '办理中', 2: '已完成' }
  return map[status] || '未知'
}

const getNodeStatusText = (status: string) => {
  const map: Record<string, string> = { pending: '未开始', processing: '办理中', completed: '已完成', skipped: '已跳过' }
  return map[status] || '未知'
}

const handleSearch = (values: any) => {
  console.log('搜索:', values)
}

const handleReset = () => {
  console.log('重置搜索')
}

const handlePageChange = (page: number, size: number) => {
  pagination.page = page
  pagination.size = size
}

const handleViewDetail = (row: any) => {
  currentStudent.value = row
  detailVisible.value = true
}

const handleProcess = (row: any) => {
  ElMessage.info(`办理学生: ${row.name}`)
}

const handleExport = () => {
  ElMessage.success('导出成功')
}
</script>

<style scoped lang="scss">
.process-overview {
  .stat-row {
    margin-bottom: 24px;

    .stat-card {
      text-align: center;

      .stat-value {
        font-size: 28px;
        font-weight: bold;
        color: #409EFF;
      }

      .stat-label {
        font-size: 14px;
        color: #909399;
        margin-top: 8px;
      }

      &.success .stat-value { color: #67C23A; }
      &.warning .stat-value { color: #E6A23C; }
      &.info .stat-value { color: #909399; }
      &.danger .stat-value { color: #F56C6C; }
    }
  }

  .table-toolbar {
    margin-bottom: 16px;
  }

  .node-status {
    display: flex;
    gap: 4px;

    .node-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;

      &.pending { background: #909399; }
      &.processing { background: #E6A23C; }
      &.completed { background: #67C23A; }
      &.skipped { background: #C0C4CC; }
    }
  }

  .detail-section {
    margin-top: 24px;

    h4 {
      margin-bottom: 16px;
      font-size: 16px;
      color: #303133;
    }
  }
}
</style>

<template>
  <div class="delay-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h3 class="page-title">延迟离校管理</h3>
      <div class="header-actions">
        <el-button @click="handleImport">
          <el-icon><Upload /></el-icon> 批量导入
        </el-button>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 添加延迟学生
        </el-button>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <div class="filter-grid">
        <el-form-item label="批次">
          <el-select v-model="searchForm.batchId" placeholder="选择批次" clearable>
            <el-option label="2024届毕业生离校" :value="1" />
            <el-option label="2023届毕业生离校" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="楼栋">
          <el-select v-model="searchForm.buildingId" placeholder="选择楼栋" clearable>
            <el-option label="A栋" :value="1" />
            <el-option label="B栋" :value="2" />
            <el-option label="C栋" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="院系">
          <el-select v-model="searchForm.department" placeholder="选择院系" clearable>
            <el-option label="计算机学院" value="计算机学院" />
            <el-option label="机械学院" value="机械学院" />
            <el-option label="电子学院" value="电子学院" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="学号/姓名" clearable />
        </el-form-item>
      </div>
      <div class="filter-buttons">
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <div class="table-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        :border="false"
        :stripe="false"
        height="calc(100vh - 280px)"
      >
        <el-table-column prop="studentNo" label="学号" width="120" />
        <el-table-column prop="studentName" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="{ row }">
            {{ row.gender === 1 ? '男' : '女' }}
          </template>
        </el-table-column>
        <el-table-column prop="department" label="院系" min-width="150" />
        <el-table-column prop="major" label="专业" min-width="150" />
        <el-table-column prop="buildingName" label="楼栋" width="100" />
        <el-table-column prop="roomNo" label="房间号" width="100" />
        <el-table-column prop="bedNo" label="床位" width="80" />
        <el-table-column prop="delayReason" label="延迟原因" min-width="200" show-overflow-tooltip />
        <el-table-column prop="delayEndDate" label="延迟至" width="120" />
        <el-table-column prop="markTime" label="标记时间" width="160" />
        <el-table-column prop="markByName" label="标记人" width="120" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button v-if="row.status === 1" type="primary" link size="small" @click="handleFinalCheckout(row)">
              最终离校
            </el-button>
            <el-button type="danger" link size="small" @click="handleCancel(row)">取消</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[20, 50, 100]"
          :background="true"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </div>

    <!-- 添加弹窗 -->
    <delay-form-dialog
      v-model:visible="showFormDialog"
      @success="fetchData"
    />

    <!-- 最终离校弹窗 -->
    <final-checkout-dialog
      v-model:visible="showFinalCheckoutDialog"
      :student-data="currentStudent"
      @success="fetchData"
    />

    <!-- 导入弹窗 -->
    <import-dialog
      v-model:visible="showImportDialog"
      title="导入延迟离校名单"
      template-url="/templates/delay-import-template.xlsx"
      @success="fetchData"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import DelayFormDialog from './components/delay-form-dialog.vue'
import FinalCheckoutDialog from './components/final-checkout-dialog.vue'
import ImportDialog from './components/import-dialog.vue'

interface DelayRow {
  id: number
  studentNo: string
  studentName: string
  gender: number
  department: string
  major: string
  className: string
  buildingName: string
  roomNo: string
  bedNo: string
  delayReason: string
  delayEndDate: string
  markTime: string
  markByName: string
  status: number
}

const loading = ref(false)
const showFormDialog = ref(false)
const showFinalCheckoutDialog = ref(false)
const showImportDialog = ref(false)
const currentStudent = ref<Record<string, unknown>>({})

const searchForm = reactive({
  batchId: null as number | null,
  buildingId: null as number | null,
  department: '',
  keyword: ''
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const tableData = ref<DelayRow[]>([
  {
    id: 1, studentNo: '2022010001', studentName: '张三', gender: 1,
    department: '计算机学院', major: '软件工程', className: '软工2201',
    buildingName: 'A栋', roomNo: '101', bedNo: '1',
    delayReason: '科研项目延期，需要继续留校完成实验',
    delayEndDate: '2024-07-15', markTime: '2024-06-20 10:30:00',
    markByName: '李阿姨', status: 1
  },
  {
    id: 2, studentNo: '2022010002', studentName: '李四', gender: 1,
    department: '机械学院', major: '机械设计', className: '机械2201',
    buildingName: 'B栋', roomNo: '201', bedNo: '1',
    delayReason: '实习延期，需继续留校',
    delayEndDate: '2024-07-20', markTime: '2024-06-21 14:00:00',
    markByName: '王阿姨', status: 1
  },
  {
    id: 3, studentNo: '2022010003', studentName: '王五', gender: 0,
    department: '电子学院', major: '电子信息', className: '电子2201',
    buildingName: 'C栋', roomNo: '301', bedNo: '1',
    delayReason: '毕业论文延期',
    delayEndDate: '2024-07-10', markTime: '2024-06-19 09:00:00',
    markByName: '张阿姨', status: 2
  }
])

const getStatusType = (status: number): string => {
  const map: Record<number, string> = { 1: 'warning', 2: 'success' }
  return map[status] || 'info'
}

const getStatusText = (status: number): string => {
  const map: Record<number, string> = { 1: '延迟中', 2: '已最终离校' }
  return map[status] || '未知'
}

const fetchData = async () => {
  loading.value = true
  setTimeout(() => {
    pagination.total = 100
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.batchId = null
  searchForm.buildingId = null
  searchForm.department = ''
  searchForm.keyword = ''
  handleSearch()
}

const handleAdd = () => {
  showFormDialog.value = true
}

const handleImport = () => {
  showImportDialog.value = true
}

const handleFinalCheckout = (row: DelayRow) => {
  currentStudent.value = { ...row }
  showFinalCheckoutDialog.value = true
}

const handleView = (row: DelayRow) => {
  // TODO: 查看详情
}

const handleCancel = async (row: DelayRow) => {
  try {
    await ElMessageBox.confirm(`确定要取消学生 "${row.studentName}" 的延迟离校标记吗？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('取消成功')
    fetchData()
  } catch {
    // 取消
  }
}

const handleSizeChange = (val: number) => {
  pagination.size = val
  fetchData()
}

const handlePageChange = (val: number) => {
  pagination.page = val
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.delay-management {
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

.header-actions {
  display: flex;
  gap: var(--button-gap);
}

.filter-bar {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md);
}

.filter-grid .el-form-item {
  margin-bottom: 0;
}

.filter-grid .el-input,
.filter-grid .el-select {
  height: var(--input-height);
}

.filter-buttons {
  border-top: 1px dashed var(--border-color);
  margin-top: var(--spacing-md);
  padding-top: var(--spacing-md);
  display: flex;
  justify-content: flex-end;
  gap: var(--button-gap);
}

.filter-buttons .el-button {
  width: var(--button-width);
  height: var(--button-height);
}

.table-card {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-hover);
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: var(--spacing-md);
}
</style>

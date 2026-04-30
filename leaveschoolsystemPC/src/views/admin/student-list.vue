<template>
  <div class="student-list">
    <!-- 页面标题区 -->
    <div class="page-header">
      <h3 class="page-title">学生名单</h3>
      <div class="header-actions">
        <el-button type="primary" @click="handleImport">
          <el-icon><Upload /></el-icon> 批量导入
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon> 导出
        </el-button>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <el-form :model="searchForm">
        <div class="filter-grid">
          <!-- 固定下拉筛选项放前面 -->
          <el-form-item label="院系">
            <el-select v-model="searchForm.department" placeholder="全部院系" clearable>
              <el-option label="计算机学院" value="计算机学院" />
              <el-option label="电子工程学院" value="电子工程学院" />
              <el-option label="机械工程学院" value="机械工程学院" />
              <el-option label="经济管理学院" value="经济管理学院" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
              <el-option label="未开始" value="not_started" />
              <el-option label="进行中" value="in_progress" />
              <el-option label="已完成" value="completed" />
            </el-select>
          </el-form-item>
          <!-- 关键字搜索放最后 -->
          <el-form-item label="姓名/学号">
            <el-input v-model="searchForm.keyword" placeholder="姓名/学号" clearable />
          </el-form-item>
        </div>
      </el-form>
      <div class="filter-buttons">
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <el-table
      ref="tableRef"
      v-loading="loading"
      :data="tableData"
      :height="tableHeight"
      :border="false"
      row-key="id"
      @selection-change="handleSelectionChange"
    >
      <!-- 选择列（第一列） -->
      <el-table-column type="selection" width="50" />
      <!-- 主键列（第二列） -->
      <el-table-column prop="studentNo" label="学号" width="120" sortable />
      <!-- 数据列 -->
      <el-table-column prop="name" label="姓名" width="100" />
      <el-table-column prop="gender" label="性别" width="70" />
      <el-table-column prop="department" label="院系" min-width="140" show-overflow-tooltip />
      <el-table-column prop="major" label="专业" min-width="140" show-overflow-tooltip />
      <el-table-column prop="className" label="班级" width="120" />
      <el-table-column label="联系电话" width="130">
        <template #default="{ row }">
          {{ maskPhone(row.phone) }}
        </template>
      </el-table-column>
      <!-- 状态列（数据列之后，操作列之前） -->
      <el-table-column prop="status" label="办理状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusTypeMap[row.status]?.type || 'info'">
            {{ statusTypeMap[row.status]?.text || row.statusText }}
          </el-tag>
        </template>
      </el-table-column>
      <!-- 操作列（最后一列，右侧固定） -->
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-space :size="16">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
          </el-space>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页器 -->
    <el-pagination
      v-model:current-page="pagination.page"
      v-model:page-size="pagination.size"
      :page-sizes="[20, 50, 100]"
      :total="pagination.total"
      layout="total, sizes, prev, pager, next, jumper"
      background
      @size-change="handleSizeChange"
      @current-change="handlePageChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { getStudentList } from '@/api/student'
import type { Student } from '@/api/student'

interface SearchForm {
  keyword: string
  department: string
  status: string
}

interface PaginationState {
  page: number
  size: number
  total: number
}

interface StatusItem {
  text: string
  type: string
}

const searchForm = reactive<SearchForm>({
  keyword: '',
  department: '',
  status: ''
})

const loading = ref(false)
const tableData = ref<Student[]>([])
const selectedRows = ref<Student[]>([])

const pagination = reactive<PaginationState>({
  page: 1,
  size: 20,
  total: 0
})

const statusTypeMap: Record<string, StatusItem> = {
  not_started: { text: '未开始', type: 'info' },
  in_progress: { text: '进行中', type: 'warning' },
  completed: { text: '已完成', type: 'success' }
}

const tableHeight = computed(() => 'calc(100vh - 280px)')

/** 手机号脱敏：中间4位替换为**** */
const maskPhone = (phone: string): string => {
  if (!phone || phone.length < 7) return phone
  return phone.slice(0, 3) + '****' + phone.slice(7)
}

const fetchList = async () => {
  loading.value = true
  try {
    const res = await getStudentList({
      page: pagination.page,
      size: pagination.size,
      keyword: searchForm.keyword,
      department: searchForm.department,
      status: searchForm.status
    })
    tableData.value = res.list
    pagination.total = res.pagination.total
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchList()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.department = ''
  searchForm.status = ''
  handleSearch()
}

const handleImport = () => {
  // TODO: 批量导入
}

const handleExport = () => {
  // TODO: 导出
}

const handleView = (row: Student) => {
  // TODO: 查看详情
}

const handleEdit = (row: Student) => {
  // TODO: 编辑
}

const handleSelectionChange = (selection: Student[]) => {
  selectedRows.value = selection
}

const handleSizeChange = (val: number) => {
  pagination.size = val
  fetchList()
}

const handlePageChange = (val: number) => {
  pagination.page = val
  fetchList()
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.student-list {
  padding: var(--spacing-md, 16px);
  background: #F3F4F6;
}

/* 页面标题区 */
.page-header {
  background: #fff;
  padding: 16px 24px;
  border-radius: var(--radius-medium, 8px);
  margin-bottom: var(--spacing-md, 16px);
  box-shadow: var(--shadow-hover);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  color: #1F2937;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: var(--spacing-sm, 8px);
}

/* 筛选栏 */
.filter-bar {
  background: #fff;
  padding: 16px 24px;
  border-radius: var(--radius-medium, 8px);
  margin-bottom: var(--spacing-md, 16px);
  box-shadow: var(--shadow-hover);
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md, 16px);
}

.filter-grid :deep(.el-form-item) {
  margin-bottom: 0;
}

.filter-grid :deep(.el-input),
.filter-grid :deep(.el-select) {
  height: var(--input-height, 36px);
}

.filter-buttons {
  border-top: 1px dashed #E5E7EB;
  margin-top: var(--spacing-md, 16px);
  padding-top: var(--spacing-md, 16px);
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.filter-buttons :deep(.el-button) {
  width: 80px;
}

/* 表格 */
.student-list :deep(.el-table) {
  border-radius: var(--radius-medium, 8px);
}

.student-list :deep(.el-table__header th) {
  background: #F3F4F6;
  color: var(--color-gray-700, #374151);
}

.student-list :deep(.el-table__row td) {
  height: var(--table-row-height, 48px);
}

/* 分页器 */
.student-list :deep(.el-pagination) {
  justify-content: center;
  margin-top: var(--spacing-md, 16px);
  padding: 12px 16px;
  background: #fff;
  border-radius: var(--radius-medium, 8px);
}
</style>

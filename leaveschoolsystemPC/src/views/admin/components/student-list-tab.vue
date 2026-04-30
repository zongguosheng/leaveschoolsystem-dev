<template>
  <div class="student-list-tab">
    <div class="filter-bar">
      <el-form :model="searchForm" class="filter-grid">
        <el-form-item label="院系">
          <el-select v-model="searchForm.department" placeholder="选择院系" clearable>
            <el-option label="计算机学院" value="计算机学院" />
            <el-option label="机械学院" value="机械学院" />
            <el-option label="电子学院" value="电子学院" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="选择状态" clearable>
            <el-option label="未开始" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已完成" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="姓名/学号">
          <el-input v-model="searchForm.keyword" placeholder="姓名/学号" clearable />
        </el-form-item>
      </el-form>
      <div class="filter-buttons">
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <el-table v-loading="loading" :data="tableData" style="width: 100%">
      <el-table-column prop="studentNo" label="学号" width="120" />
      <el-table-column prop="studentName" label="姓名" width="100" />
      <el-table-column prop="gender" label="性别" width="80">
        <template #default="{ row }">
          {{ row.gender === 1 ? '男' : '女' }}
        </template>
      </el-table-column>
      <el-table-column prop="department" label="院系" min-width="150" />
      <el-table-column prop="className" label="班级" width="120" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="progress" label="进度" width="200">
        <template #default="{ row }">
          <el-progress :percentage="row.progress" :status="row.progress === 100 ? 'success' : ''" />
        </template>
      </el-table-column>
      <el-table-column prop="updateTime" label="更新时间" width="160" />
    </el-table>

    <el-pagination
      v-model:current-page="pagination.page"
      v-model:page-size="pagination.size"
      :total="pagination.total"
      layout="total, sizes, prev, pager, next"
      :page-sizes="[20, 50, 100]"
      background
      @size-change="handleSizeChange"
      @current-change="handlePageChange"
      class="pagination"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'

interface StudentRow {
  id: number
  studentNo: string
  studentName: string
  gender: number
  department: string
  className: string
  status: number
  progress: number
  updateTime: string
}

interface Props {
  batchId: number
}

defineProps<Props>()

const loading = ref(false)

const searchForm = reactive({
  department: '',
  status: null as number | null,
  keyword: ''
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const tableData = ref<StudentRow[]>([
  {
    id: 1,
    studentNo: '2022010001',
    studentName: '张三',
    gender: 1,
    department: '计算机学院',
    className: '软工2201',
    status: 2,
    progress: 100,
    updateTime: '2024-06-15 14:30:00'
  },
  {
    id: 2,
    studentNo: '2022010002',
    studentName: '李四',
    gender: 1,
    department: '计算机学院',
    className: '软工2201',
    status: 1,
    progress: 60,
    updateTime: '2024-06-15 10:00:00'
  },
  {
    id: 3,
    studentNo: '2022010003',
    studentName: '王五',
    gender: 0,
    department: '机械学院',
    className: '机械2201',
    status: 0,
    progress: 0,
    updateTime: '-'
  }
])

const getStatusType = (status: number): string => {
  const map: Record<number, string> = { 0: 'info', 1: 'warning', 2: 'success' }
  return map[status] || 'info'
}

const getStatusText = (status: number): string => {
  const map: Record<number, string> = { 0: '未开始', 1: '进行中', 2: '已完成' }
  return map[status] || '未知'
}

const fetchData = async () => {
  loading.value = true
  setTimeout(() => {
    pagination.total = 3500
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.department = ''
  searchForm.status = null
  searchForm.keyword = ''
  handleSearch()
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
.student-list-tab .filter-bar {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
}

.student-list-tab .filter-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md);
}

.student-list-tab .filter-grid .el-form-item {
  margin-bottom: 0;
}

.student-list-tab .filter-buttons {
  border-top: 1px dashed var(--border-color);
  margin-top: var(--spacing-md);
  padding-top: var(--spacing-md);
  display: flex;
  justify-content: flex-end;
  gap: var(--button-gap);
}

.student-list-tab .filter-buttons .el-button {
  width: var(--button-width);
  height: var(--button-height);
}

.student-list-tab .pagination {
  justify-content: center;
  margin-top: var(--spacing-md);
}
</style>

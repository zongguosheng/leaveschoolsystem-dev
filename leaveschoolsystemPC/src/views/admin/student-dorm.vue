<template>
  <div class="student-dorm">
    <!-- 页面标题 -->
    <div class="page-header">
      <h3 class="page-title">学生住宿名单</h3>
      <div class="header-actions">
        <el-button @click="handleImport">
          <el-icon><Upload /></el-icon> 批量导入
        </el-button>
        <el-button @click="handleDownloadTemplate">
          <el-icon><Download /></el-icon> 下载模板
        </el-button>
        <el-button type="primary" @click="handleBatchAdd">
          <el-icon><Plus /></el-icon> 批量添加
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

    <!-- 工具栏 -->
    <div class="toolbar">
      <el-button type="danger" :disabled="!selectedRows.length" @click="handleBatchRemove">
        <el-icon><Delete /></el-icon> 批量移除
      </el-button>
      <el-button @click="handleExport">
        <el-icon><Download /></el-icon> 导出
      </el-button>
      <span class="total-info">共 {{ pagination.total }} 名学生</span>
    </div>

    <!-- 数据表格 -->
    <div class="table-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        :border="false"
        :stripe="false"
        height="calc(100vh - 320px)"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="studentNo" label="学号" width="120" />
        <el-table-column prop="studentName" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="{ row }">
            {{ row.gender === 1 ? '男' : '女' }}
          </template>
        </el-table-column>
        <el-table-column prop="department" label="院系" min-width="150" />
        <el-table-column prop="major" label="专业" min-width="150" />
        <el-table-column prop="className" label="班级" width="120" />
        <el-table-column prop="buildingName" label="楼栋" width="100" />
        <el-table-column prop="roomNo" label="房间号" width="100" />
        <el-table-column prop="bedNo" label="床位" width="80" />
        <el-table-column prop="isExempt" label="免退寝" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.isExempt" type="info" size="small">是</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleRemove(row)">移除</el-button>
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

    <!-- 导入弹窗 -->
    <import-dialog
      v-model:visible="showImportDialog"
      title="导入学生住宿名单"
      template-url="/templates/student-dorm-import-template.xlsx"
      @success="fetchData"
    />

    <!-- 批量添加弹窗 -->
    <batch-add-dialog
      v-model:visible="showBatchAddDialog"
      @success="fetchData"
    />

    <!-- 学生表单弹窗 -->
    <student-form-dialog
      v-model:visible="showFormDialog"
      :student-data="currentStudent"
      :is-edit="isEdit"
      @success="fetchData"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ImportDialog from './components/import-dialog.vue'
import BatchAddDialog from './components/batch-add-dialog.vue'
import StudentFormDialog from './components/student-form-dialog.vue'

interface StudentDormRow {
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
  isExempt: number
}

const loading = ref(false)
const showImportDialog = ref(false)
const showBatchAddDialog = ref(false)
const showFormDialog = ref(false)
const isEdit = ref(false)
const currentStudent = ref<Record<string, unknown>>({})
const selectedRows = ref<StudentDormRow[]>([])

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

const tableData = ref<StudentDormRow[]>([
  { id: 1, studentNo: '2022010001', studentName: '张三', gender: 1, department: '计算机学院', major: '软件工程', className: '软工2201', buildingName: 'A栋', roomNo: '101', bedNo: '1', isExempt: 0 },
  { id: 2, studentNo: '2022010002', studentName: '李四', gender: 1, department: '计算机学院', major: '软件工程', className: '软工2201', buildingName: 'A栋', roomNo: '101', bedNo: '2', isExempt: 0 },
  { id: 3, studentNo: '2022010003', studentName: '王五', gender: 0, department: '机械学院', major: '机械设计', className: '机械2201', buildingName: 'B栋', roomNo: '201', bedNo: '1', isExempt: 1 }
])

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
  searchForm.batchId = null
  searchForm.buildingId = null
  searchForm.department = ''
  searchForm.keyword = ''
  handleSearch()
}

const handleSelectionChange = (rows: StudentDormRow[]) => {
  selectedRows.value = rows
}

const handleImport = () => {
  showImportDialog.value = true
}

const handleDownloadTemplate = () => {
  ElMessage.success('模板下载成功')
}

const handleBatchAdd = () => {
  showBatchAddDialog.value = true
}

const handleBatchRemove = async () => {
  try {
    await ElMessageBox.confirm(`确定要移除选中的 ${selectedRows.value.length} 名学生吗？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })
    ElMessage.success('批量移除成功')
    fetchData()
  } catch {
    // 取消
  }
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

const handleView = (row: StudentDormRow) => {
  // TODO: 查看学生详情
}

const handleEdit = (row: StudentDormRow) => {
  isEdit.value = true
  currentStudent.value = { ...row }
  showFormDialog.value = true
}

const handleRemove = async (row: StudentDormRow) => {
  try {
    await ElMessageBox.confirm(`确定要移除学生 "${row.studentName}" 吗？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })
    ElMessage.success('移除成功')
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
.student-dorm {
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

.toolbar {
  display: flex;
  align-items: center;
  gap: var(--button-gap);
  margin-bottom: var(--spacing-md);
  padding: var(--spacing-sm) var(--spacing-lg);
  background: var(--bg-card);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-hover);
}

.total-info {
  margin-left: auto;
  color: var(--color-text-tertiary);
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

<template>
  <div class="building-management">
    <!-- 页面标题区 -->
    <div class="page-header">
      <h3 class="page-title">楼栋管理</h3>
      <div class="header-actions">
        <el-button @click="handleImport">
          <el-icon><Upload /></el-icon> 批量导入
        </el-button>
        <el-button type="primary" @click="handleCreate">
          <el-icon><Plus /></el-icon> 添加楼栋
        </el-button>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <div class="filter-grid">
        <!-- 固定下拉筛选项放前面 -->
        <el-form-item label="校区">
          <el-select v-model="searchForm.campus" placeholder="选择校区" clearable>
            <el-option label="主校区" value="main" />
            <el-option label="东校区" value="east" />
            <el-option label="西校区" value="west" />
          </el-select>
        </el-form-item>
        <!-- 关键字搜索放最后 -->
        <el-form-item label="关键字">
          <el-input v-model="searchForm.keyword" placeholder="楼栋名称/管理员" clearable />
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
        <el-table-column type="selection" width="50" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="楼栋名称" min-width="120" />
        <el-table-column prop="campus" label="校区" width="100" />
        <el-table-column prop="managerName" label="管理员" width="100" />
        <el-table-column prop="managerPhone" label="联系电话" width="140">
          <template #default="{ row }">
            {{ maskPhone(row.managerPhone) }}
          </template>
        </el-table-column>
        <el-table-column prop="roomCount" label="房间数" width="90" />
        <el-table-column prop="studentCount" label="学生数" width="90" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="primary" link size="small" @click="handleManageRooms(row)">管理寝室</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[20, 50, 100]"
          :total="pagination.total"
          :background="true"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </div>

    <!-- 楼栋表单弹窗 -->
    <building-form-dialog
      v-model:visible="showFormDialog"
      :building-data="currentBuilding"
      :is-edit="isEdit"
      @success="fetchData"
    />

    <!-- 导入弹窗 -->
    <import-dialog
      v-model:visible="showImportDialog"
      title="导入楼栋"
      template-url="/templates/building-import-template.xlsx"
      @success="fetchData"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { Upload } from '@element-plus/icons-vue'
import BuildingFormDialog from './components/building-form-dialog.vue'
import ImportDialog from './components/import-dialog.vue'

interface BuildingItem {
  id: number
  name: string
  campus: string
  managerName: string
  managerPhone: string
  roomCount: number
  studentCount: number
  status: number
}

interface SearchForm {
  campus: string
  keyword: string
}

interface Pagination {
  page: number
  size: number
  total: number
}

const router = useRouter()

const loading = ref(false)
const showFormDialog = ref(false)
const showImportDialog = ref(false)
const isEdit = ref(false)
const currentBuilding = ref<Partial<BuildingItem>>({})

const searchForm = reactive<SearchForm>({
  campus: '',
  keyword: ''
})

const pagination = reactive<Pagination>({
  page: 1,
  size: 20,
  total: 0
})

const tableData = ref<BuildingItem[]>([
  {
    id: 1,
    name: 'A栋',
    campus: '主校区',
    managerName: '李阿姨',
    managerPhone: '13800138001',
    roomCount: 120,
    studentCount: 480,
    status: 1
  },
  {
    id: 2,
    name: 'B栋',
    campus: '主校区',
    managerName: '王阿姨',
    managerPhone: '13800138002',
    roomCount: 100,
    studentCount: 400,
    status: 1
  },
  {
    id: 3,
    name: 'C栋',
    campus: '东校区',
    managerName: '张阿姨',
    managerPhone: '13800138003',
    roomCount: 80,
    studentCount: 320,
    status: 1
  }
])

/** 手机号脱敏：138****8001 */
const maskPhone = (phone: string): string => {
  if (!phone || phone.length < 7) return phone
  return phone.substring(0, 3) + '****' + phone.substring(phone.length - 4)
}

const fetchData = async () => {
  loading.value = true
  setTimeout(() => {
    pagination.total = tableData.value.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.campus = ''
  searchForm.keyword = ''
  handleSearch()
}

const handleCreate = () => {
  isEdit.value = false
  currentBuilding.value = {}
  showFormDialog.value = true
}

const handleEdit = (row: BuildingItem) => {
  isEdit.value = true
  currentBuilding.value = { ...row }
  showFormDialog.value = true
}

const handleView = (row: BuildingItem) => {
  router.push(`/building/${row.id}`)
}

const handleManageRooms = (row: BuildingItem) => {
  router.push(`/room?buildingId=${row.id}`)
}

const handleDelete = async (row: BuildingItem) => {
  try {
    await ElMessageBox.confirm(`确定要删除楼栋 "${row.name}" 吗？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })
    ElMessage.success('删除成功')
    fetchData()
  } catch {
    // 取消
  }
}

const handleImport = () => {
  showImportDialog.value = true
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
.building-management {
  padding: var(--spacing-md);
  background: var(--bg-page);
}

/* 页面标题区 */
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
  font-size: 17px;
  color: var(--color-text-primary);
  font-weight: 600;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.header-actions .el-button {
  height: 34px;
}

/* 筛选栏 */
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
  height: 34px;
}

.filter-grid .el-input :deep(.el-input__wrapper),
.filter-grid .el-select :deep(.el-input__wrapper) {
  height: 34px;
}

.filter-buttons {
  border-top: 1px dashed var(--border-color);
  margin-top: var(--spacing-md);
  padding-top: var(--spacing-md);
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.filter-buttons .el-button {
  width: 80px;
  height: 34px;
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

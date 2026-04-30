<template>
  <div class="room-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h3 class="page-title">{{ buildingName }} - 寝室管理</h3>
      <div class="header-actions">
        <el-button @click="handleImport">
          <el-icon><Upload /></el-icon> 批量导入
        </el-button>
        <el-button type="primary" @click="handleCreate">
          <el-icon><Plus /></el-icon> 添加寝室
        </el-button>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <div class="filter-grid">
        <el-form-item label="楼层">
          <el-select v-model="searchForm.floor" placeholder="选择楼层" clearable>
            <el-option v-for="f in 10" :key="f" :label="`${f}层`" :value="f" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="未满" :value="0" />
            <el-option label="已满" :value="1" />
            <el-option label="空置" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="房间号">
          <el-input v-model="searchForm.roomNo" placeholder="房间号" clearable />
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
        <el-table-column prop="roomNo" label="房间号" width="100" />
        <el-table-column prop="floor" label="楼层" width="80" />
        <el-table-column prop="capacity" label="容量" width="80" />
        <el-table-column prop="currentCount" label="已住人数" width="100" />
        <el-table-column prop="checkoutCount" label="已退寝" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="入住学生" min-width="200">
          <template #default="{ row }">
            <div v-if="row.students?.length">
              <el-tag v-for="student in row.students" :key="student.studentNo" size="small" class="student-tag">
                {{ student.bedNo }}床-{{ student.studentName }}
              </el-tag>
            </div>
            <span v-else class="empty-text">暂无入住</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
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

    <!-- 寝室表单弹窗 -->
    <room-form-dialog
      v-model:visible="showFormDialog"
      :room-data="currentRoom"
      :building-id="buildingId"
      :is-edit="isEdit"
      @success="fetchData"
    />

    <!-- 导入弹窗 -->
    <import-dialog
      v-model:visible="showImportDialog"
      title="导入寝室"
      template-url="/templates/room-import-template.xlsx"
      @success="fetchData"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import RoomFormDialog from './components/room-form-dialog.vue'
import ImportDialog from './components/import-dialog.vue'

interface StudentInRoom {
  studentNo: string
  studentName: string
  bedNo: string
  checkoutStatus: number
}

interface RoomRow {
  id: number
  roomNo: string
  floor: number
  capacity: number
  currentCount: number
  checkoutCount: number
  status: number
  students: StudentInRoom[]
}

const route = useRoute()
const router = useRouter()
const buildingId = Number(route.query.buildingId || 0)

const loading = ref(false)
const showFormDialog = ref(false)
const showImportDialog = ref(false)
const isEdit = ref(false)
const currentRoom = ref<Record<string, unknown>>({})
const buildingName = ref('A栋')

const searchForm = reactive({
  floor: null as number | null,
  status: null as number | null,
  roomNo: ''
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const tableData = ref<RoomRow[]>([
  {
    id: 1, roomNo: '101', floor: 1, capacity: 4, currentCount: 4, checkoutCount: 2, status: 1,
    students: [
      { studentNo: '2022010001', studentName: '张三', bedNo: '1', checkoutStatus: 1 },
      { studentNo: '2022010002', studentName: '李四', bedNo: '2', checkoutStatus: 1 },
      { studentNo: '2022010003', studentName: '王五', bedNo: '3', checkoutStatus: 0 },
      { studentNo: '2022010004', studentName: '赵六', bedNo: '4', checkoutStatus: 0 }
    ]
  },
  {
    id: 2, roomNo: '102', floor: 1, capacity: 4, currentCount: 2, checkoutCount: 0, status: 0,
    students: [
      { studentNo: '2022010005', studentName: '钱七', bedNo: '1', checkoutStatus: 0 },
      { studentNo: '2022010006', studentName: '孙八', bedNo: '2', checkoutStatus: 0 }
    ]
  },
  {
    id: 3, roomNo: '103', floor: 1, capacity: 4, currentCount: 0, checkoutCount: 0, status: 2,
    students: []
  }
])

const getStatusType = (status: number): string => {
  const map: Record<number, string> = { 0: 'warning', 1: 'success', 2: 'info' }
  return map[status] || 'info'
}

const getStatusText = (status: number): string => {
  const map: Record<number, string> = { 0: '未满', 1: '已满', 2: '空置' }
  return map[status] || '未知'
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
  searchForm.floor = null
  searchForm.status = null
  searchForm.roomNo = ''
  handleSearch()
}

const handleCreate = () => {
  isEdit.value = false
  currentRoom.value = {}
  showFormDialog.value = true
}

const handleEdit = (row: RoomRow) => {
  isEdit.value = true
  currentRoom.value = { ...row }
  showFormDialog.value = true
}

const handleView = (row: RoomRow) => {
  router.push(`/room/${row.id}`)
}

const handleDelete = async (row: RoomRow) => {
  try {
    await ElMessageBox.confirm(`确定要删除寝室 "${row.roomNo}" 吗？`, '警告', {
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
.room-management {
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

.student-tag {
  margin-right: var(--spacing-sm);
  margin-bottom: var(--spacing-xs);
}

.empty-text {
  color: var(--color-text-placeholder);
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: var(--spacing-md);
}
</style>

<template>
  <div class="room-status-query">
    <!-- 页面标题 -->
    <div class="page-header">
      <h3 class="page-title">寝室退寝状态查询</h3>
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
        <el-form-item label="楼层">
          <el-select v-model="searchForm.floor" placeholder="选择楼层" clearable>
            <el-option v-for="f in 10" :key="f" :label="`${f}层`" :value="f" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="未退完" :value="0" />
            <el-option label="已退完" :value="1" />
            <el-option label="空置" :value="2" />
          </el-select>
        </el-form-item>
      </div>
      <div class="filter-grid">
        <el-form-item label="房间号">
          <el-input v-model="searchForm.roomNo" placeholder="房间号" clearable />
        </el-form-item>
      </div>
      <div class="filter-buttons">
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon> 导出
        </el-button>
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
        <el-table-column prop="buildingName" label="楼栋" width="100" />
        <el-table-column prop="roomNo" label="房间号" width="100" />
        <el-table-column prop="floor" label="楼层" width="80" />
        <el-table-column prop="capacity" label="容量" width="80" />
        <el-table-column prop="currentCount" label="当前人数" width="100" />
        <el-table-column prop="checkoutCount" label="已退寝" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="checkoutRate" label="退寝率" width="100">
          <template #default="{ row }">
            <el-progress :percentage="row.checkoutRate" :status="row.checkoutRate === 100 ? 'success' : ''" />
          </template>
        </el-table-column>
        <el-table-column label="入住学生" min-width="250">
          <template #default="{ row }">
            <div v-if="row.students?.length" class="students-list">
              <el-tag
                v-for="student in row.students"
                :key="student.studentNo"
                :type="student.checkoutStatus === 1 ? 'success' : 'warning'"
                size="small"
                class="student-tag"
              >
                {{ student.bedNo }}床-{{ student.studentName }}
              </el-tag>
            </div>
            <span v-else class="empty-text">暂无入住</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleViewDetail(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleBatchCheckout(row)">统一退寝</el-button>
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

    <!-- 详情弹窗 -->
    <room-detail-dialog
      v-model:visible="showDetailDialog"
      :room-data="currentRoom"
    />

    <!-- 统一退寝弹窗 -->
    <batch-checkout-dialog
      v-model:visible="showBatchCheckoutDialog"
      :room-data="currentRoom"
      @success="fetchData"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import RoomDetailDialog from './components/room-detail-dialog.vue'
import BatchCheckoutDialog from './components/batch-checkout-dialog.vue'

interface StudentInRoom {
  studentNo: string
  studentName: string
  bedNo: string
  checkoutStatus: number
}

interface RoomStatusRow {
  id: number
  buildingName: string
  roomNo: string
  floor: number
  roomType: string
  capacity: number
  currentCount: number
  checkoutCount: number
  status: number
  checkoutRate: number
  students: StudentInRoom[]
}

const loading = ref(false)
const showDetailDialog = ref(false)
const showBatchCheckoutDialog = ref(false)
const currentRoom = ref<Record<string, unknown>>({})

const searchForm = reactive({
  batchId: null as number | null,
  buildingId: null as number | null,
  floor: null as number | null,
  status: null as number | null,
  roomNo: ''
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const tableData = ref<RoomStatusRow[]>([
  {
    id: 1, buildingName: 'A栋', roomNo: '101', floor: 1, roomType: 'normal',
    capacity: 4, currentCount: 4, checkoutCount: 2, status: 0, checkoutRate: 50,
    students: [
      { studentNo: '2022010001', studentName: '张三', bedNo: '1', checkoutStatus: 1 },
      { studentNo: '2022010002', studentName: '李四', bedNo: '2', checkoutStatus: 1 },
      { studentNo: '2022010003', studentName: '王五', bedNo: '3', checkoutStatus: 0 },
      { studentNo: '2022010004', studentName: '赵六', bedNo: '4', checkoutStatus: 0 }
    ]
  },
  {
    id: 2, buildingName: 'A栋', roomNo: '102', floor: 1, roomType: 'normal',
    capacity: 4, currentCount: 4, checkoutCount: 4, status: 1, checkoutRate: 100,
    students: [
      { studentNo: '2022010005', studentName: '钱七', bedNo: '1', checkoutStatus: 1 },
      { studentNo: '2022010006', studentName: '孙八', bedNo: '2', checkoutStatus: 1 },
      { studentNo: '2022010007', studentName: '周九', bedNo: '3', checkoutStatus: 1 },
      { studentNo: '2022010008', studentName: '吴十', bedNo: '4', checkoutStatus: 1 }
    ]
  },
  {
    id: 3, buildingName: 'B栋', roomNo: '201', floor: 2, roomType: 'special',
    capacity: 2, currentCount: 0, checkoutCount: 0, status: 2, checkoutRate: 0,
    students: []
  }
])

const getStatusType = (status: number): string => {
  const map: Record<number, string> = { 0: 'warning', 1: 'success', 2: 'info' }
  return map[status] || 'info'
}

const getStatusText = (status: number): string => {
  const map: Record<number, string> = { 0: '未退完', 1: '已退完', 2: '空置' }
  return map[status] || '未知'
}

const fetchData = async () => {
  loading.value = true
  setTimeout(() => {
    pagination.total = 120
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
  searchForm.floor = null
  searchForm.status = null
  searchForm.roomNo = ''
  handleSearch()
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

const handleViewDetail = (row: RoomStatusRow) => {
  currentRoom.value = { ...row }
  showDetailDialog.value = true
}

const handleBatchCheckout = (row: RoomStatusRow) => {
  currentRoom.value = { ...row }
  showBatchCheckoutDialog.value = true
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
.room-status-query {
  padding: var(--spacing-md);
  background: var(--bg-page);
}

.page-header {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
}

.page-title {
  font-size: var(--font-size-lg);
  color: var(--color-text-primary);
  font-weight: 600;
  margin: 0;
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

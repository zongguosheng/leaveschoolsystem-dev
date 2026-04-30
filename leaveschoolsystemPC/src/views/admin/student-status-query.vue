<template>
  <div class="student-status-query">
    <!-- 页面标题 -->
    <div class="page-header">
      <h3 class="page-title">学生退寝状态查询</h3>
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
        <el-form-item label="退寝状态">
          <el-select v-model="searchForm.checkoutStatus" placeholder="全部状态" clearable>
            <el-option label="未退寝" :value="0" />
            <el-option label="已退寝" :value="1" />
            <el-option label="延迟离校" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="学号/姓名" clearable />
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
        <el-table-column prop="studentNo" label="学号" width="120" />
        <el-table-column prop="studentName" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="{ row }">
            {{ row.gender === 1 ? '男' : '女' }}
          </template>
        </el-table-column>
        <el-table-column prop="department" label="院系" min-width="150" />
        <el-table-column prop="className" label="班级" width="120" />
        <el-table-column prop="buildingName" label="楼栋" width="100" />
        <el-table-column prop="roomNo" label="房间号" width="100" />
        <el-table-column prop="bedNo" label="床位" width="80" />
        <el-table-column prop="checkoutStatus" label="退寝状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getCheckoutStatusType(row.checkoutStatus)" size="small">
              {{ getCheckoutStatusText(row.checkoutStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="checkoutTime" label="退寝时间" width="160" />
        <el-table-column prop="checkoutByName" label="办理人" width="120" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleViewDetail(row)">查看</el-button>
            <el-button v-if="row.checkoutStatus === 1" type="danger" link size="small" @click="handleCancelCheckout(row)">取消</el-button>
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
    <student-checkout-detail-dialog
      v-model:visible="showDetailDialog"
      :student-data="currentStudent"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import StudentCheckoutDetailDialog from './components/student-checkout-detail-dialog.vue'

interface StudentStatusRow {
  id: number
  studentNo: string
  studentName: string
  gender: number
  department: string
  className: string
  buildingName: string
  roomNo: string
  bedNo: string
  checkoutStatus: number
  checkoutTime: string
  checkoutByName: string
  checkItems: string[]
  problemDesc: string
  isDelay: boolean
  delayReason?: string
}

const loading = ref(false)
const showDetailDialog = ref(false)
const currentStudent = ref<Record<string, unknown>>({})

const searchForm = reactive({
  batchId: null as number | null,
  buildingId: null as number | null,
  checkoutStatus: null as number | null,
  keyword: ''
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const tableData = ref<StudentStatusRow[]>([
  {
    id: 1, studentNo: '2022010001', studentName: '张三', gender: 1,
    department: '计算机学院', className: '软工2201',
    buildingName: 'A栋', roomNo: '101', bedNo: '1',
    checkoutStatus: 1, checkoutTime: '2024-06-15 14:30:00',
    checkoutByName: '李阿姨', checkItems: ['门窗完好', '水电正常', '钥匙归还'],
    problemDesc: '', isDelay: false
  },
  {
    id: 2, studentNo: '2022010002', studentName: '李四', gender: 1,
    department: '计算机学院', className: '软工2201',
    buildingName: 'A栋', roomNo: '101', bedNo: '2',
    checkoutStatus: 1, checkoutTime: '2024-06-15 14:35:00',
    checkoutByName: '李阿姨', checkItems: ['门窗完好', '水电正常', '钥匙归还'],
    problemDesc: '', isDelay: false
  },
  {
    id: 3, studentNo: '2022010003', studentName: '王五', gender: 0,
    department: '机械学院', className: '机械2201',
    buildingName: 'B栋', roomNo: '201', bedNo: '1',
    checkoutStatus: 0, checkoutTime: '',
    checkoutByName: '', checkItems: [],
    problemDesc: '', isDelay: false
  },
  {
    id: 4, studentNo: '2022010004', studentName: '赵六', gender: 1,
    department: '电子学院', className: '电子2201',
    buildingName: 'C栋', roomNo: '301', bedNo: '1',
    checkoutStatus: 2, checkoutTime: '',
    checkoutByName: '', checkItems: [],
    problemDesc: '', isDelay: true, delayReason: '科研项目延期'
  }
])

const getCheckoutStatusType = (status: number): string => {
  const map: Record<number, string> = { 0: 'warning', 1: 'success', 2: 'info' }
  return map[status] || 'info'
}

const getCheckoutStatusText = (status: number): string => {
  const map: Record<number, string> = { 0: '未退寝', 1: '已退寝', 2: '延迟离校' }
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
  searchForm.batchId = null
  searchForm.buildingId = null
  searchForm.checkoutStatus = null
  searchForm.keyword = ''
  handleSearch()
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

const handleViewDetail = (row: StudentStatusRow) => {
  currentStudent.value = { ...row }
  showDetailDialog.value = true
}

const handleCancelCheckout = async (row: StudentStatusRow) => {
  try {
    await ElMessageBox.confirm(`确定要取消学生 "${row.studentName}" 的退寝记录吗？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })
    ElMessage.success('取消退寝成功')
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
.student-status-query {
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

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: var(--spacing-md);
}
</style>

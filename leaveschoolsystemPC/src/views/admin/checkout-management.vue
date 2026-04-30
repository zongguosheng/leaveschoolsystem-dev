<template>
  <div class="checkout-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h3 class="page-title">退寝管理</h3>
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
            <el-option label="待退寝" :value="0" />
            <el-option label="已退寝" :value="1" />
            <el-option label="延迟离校" :value="2" />
            <el-option label="无需退寝" :value="3" />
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
        <el-table-column prop="buildingName" label="楼栋" width="100" />
        <el-table-column prop="roomNo" label="房间号" width="100" />
        <el-table-column prop="bedNo" label="床位" width="80" />
        <el-table-column prop="phone" label="联系电话" width="130">
          <template #default="{ row }">
            {{ maskPhone(row.phone) }}
          </template>
        </el-table-column>
        <el-table-column prop="checkoutStatus" label="退寝状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getCheckoutStatusType(row.checkoutStatus)" size="small">
              {{ getCheckoutStatusText(row.checkoutStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleCheckout(row)">办理退寝</el-button>
            <el-button type="primary" link size="small" @click="handleMarkDelay(row)">标记延迟</el-button>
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'

interface StudentRow {
  id: number
  studentNo: string
  studentName: string
  gender: number
  buildingName: string
  roomNo: string
  bedNo: string
  phone: string
  checkoutStatus: number
}

const loading = ref(false)
const selectedRows = ref<StudentRow[]>([])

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

const tableData = ref<StudentRow[]>([
  { id: 1, studentNo: '2021001', studentName: '张三', gender: 1, buildingName: '东区1栋', roomNo: '101', bedNo: '1', phone: '13800138001', checkoutStatus: 0 },
  { id: 2, studentNo: '2021002', studentName: '李四', gender: 1, buildingName: '东区1栋', roomNo: '101', bedNo: '2', phone: '13800138002', checkoutStatus: 0 },
  { id: 3, studentNo: '2021003', studentName: '王五', gender: 1, buildingName: '东区1栋', roomNo: '101', bedNo: '3', phone: '13800138003', checkoutStatus: 1 },
  { id: 4, studentNo: '2021004', studentName: '赵六', gender: 1, buildingName: '东区1栋', roomNo: '101', bedNo: '4', phone: '13800138004', checkoutStatus: 1 },
  { id: 5, studentNo: '2021005', studentName: '钱七', gender: 0, buildingName: '东区1栋', roomNo: '102', bedNo: '1', phone: '13800138005', checkoutStatus: 1 },
  { id: 6, studentNo: '2021006', studentName: '孙八', gender: 0, buildingName: '东区1栋', roomNo: '102', bedNo: '2', phone: '13800138006', checkoutStatus: 2 }
])

const maskPhone = (phone: string): string => {
  if (!phone || phone.length < 7) return phone
  return phone.slice(0, 3) + '****' + phone.slice(7)
}

const getCheckoutStatusType = (status: number): string => {
  const map: Record<number, string> = { 0: 'warning', 1: 'success', 2: 'info', 3: 'info' }
  return map[status] || 'info'
}

const getCheckoutStatusText = (status: number): string => {
  const map: Record<number, string> = { 0: '待退寝', 1: '已退寝', 2: '延迟离校', 3: '无需退寝' }
  return map[status] || '未知'
}

const fetchData = async () => {
  loading.value = true
  setTimeout(() => {
    pagination.total = 6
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

const handleSelectionChange = (rows: StudentRow[]) => {
  selectedRows.value = rows
}

const handleView = (row: StudentRow) => {
  // TODO: 查看学生详情
}

const handleCheckout = (row: StudentRow) => {
  // TODO: 办理退寝
}

const handleMarkDelay = (row: StudentRow) => {
  // TODO: 标记延迟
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
.checkout-management {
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

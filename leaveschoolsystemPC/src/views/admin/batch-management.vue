<template>
  <div class="batch-management list-page">
    <!-- 页面标题区 -->
    <div class="page-header">
      <h3 class="page-title">批次管理</h3>
      <div class="header-actions">
        <el-button type="primary" @click="handleCreate">+ 新建批次</el-button>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <div class="filter-grid">
        <!-- 固定下拉筛选项放前面 -->
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="进行中" :value="1" />
            <el-option label="已归档" :value="0" />
          </el-select>
        </el-form-item>
        <!-- 关键字搜索放最后 -->
        <el-form-item label="关键字">
          <el-input v-model="searchForm.keyword" placeholder="批次名称" clearable />
        </el-form-item>
      </div>
      <div class="filter-buttons">
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <el-table
      v-loading="loading"
      :data="tableData"
      :height="tableHeight"
      row-key="id"
      @selection-change="handleSelectionChange"
    >
      <!-- 选择列（第一列） -->
      <el-table-column type="selection" width="50" />
      <!-- 主键列 -->
      <el-table-column prop="name" label="批次名称" min-width="180" />
      <!-- 数据列 -->
      <el-table-column prop="startDate" label="开始时间" width="120" />
      <el-table-column prop="endDate" label="结束时间" width="120" />
      <el-table-column prop="studentCount" label="学生人数" width="100" />
      <!-- 状态列 -->
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">
            {{ row.status === 1 ? '进行中' : '已归档' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="180" />
      <!-- 操作列（最后一列，右侧固定） -->
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-space :size="16">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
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

    <!-- 新建/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑批次' : '新建批次'"
      width="600px"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="批次名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入批次名称" />
        </el-form-item>
        <el-form-item label="时间范围" prop="dateRange">
          <el-date-picker
            v-model="form.dateRange"
            type="daterange"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="批次描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入批次描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { getBatchList, createBatch, updateBatch, deleteBatch } from '@/api/batch'
import type { Batch } from '@/api/batch'

const router = useRouter()

// 表格高度动态计算
const tableHeight = computed(() => 'calc(100vh - 280px)')

// 选中的行
const selectedRows = ref<Batch[]>([])
const handleSelectionChange = (rows: Batch[]) => {
  selectedRows.value = rows
}

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: undefined as number | undefined
})

// 表格数据
const loading = ref(false)
const tableData = ref<Batch[]>([])
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 弹窗表单
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  id: undefined as number | undefined,
  name: '',
  dateRange: [] as Date[],
  description: ''
})

const rules = {
  name: [{ required: true, message: '请输入批次名称', trigger: 'blur' }],
  dateRange: [{ required: true, message: '请选择时间范围', trigger: 'change' }]
}

// 获取列表
const fetchList = async () => {
  loading.value = true
  try {
    const res = await getBatchList({
      page: pagination.page,
      size: pagination.size,
      keyword: searchForm.keyword,
      status: searchForm.status
    })
    tableData.value = res.list
    pagination.total = res.pagination.total
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  fetchList()
}

// 重置
const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = undefined
  handleSearch()
}

// 新建
const handleCreate = () => {
  isEdit.value = false
  form.id = undefined
  form.name = ''
  form.dateRange = []
  form.description = ''
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: Batch) => {
  isEdit.value = true
  form.id = row.id
  form.name = row.name
  form.dateRange = [new Date(row.startDate), new Date(row.endDate)]
  form.description = row.description || ''
  dialogVisible.value = true
}

// 查看
const handleView = (row: Batch) => {
  router.push(`/batch/detail/${row.id}`)
}

// 删除
const handleDelete = async (row: Batch) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除批次"${row.name}"吗？`,
      '提示',
      { type: 'warning' }
    )
    await deleteBatch(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch {
    // 取消
  }
}

// 提交
const handleSubmit = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    submitLoading.value = true

    const data = {
      name: form.name,
      startDate: form.dateRange[0].toISOString().split('T')[0],
      endDate: form.dateRange[1].toISOString().split('T')[0],
      description: form.description
    }

    if (isEdit.value && form.id) {
      await updateBatch(form.id, data)
    } else {
      await createBatch(data)
    }

    ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
    dialogVisible.value = false
    fetchList()
  } catch (error: unknown) {
    if (error instanceof Error) {
      ElMessage.error(error.message || '操作失败')
    } else {
      ElMessage.error('操作失败')
    }
  } finally {
    submitLoading.value = false
  }
}

// 分页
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
.batch-management {
  padding: var(--spacing-md);
  background: var(--bg-page);
}

/* 页面标题区 */
.batch-management .page-header {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.batch-management .page-title {
  font-size: 17px;
  color: var(--color-text-primary);
  font-weight: 600;
  margin: 0;
}

.batch-management .header-actions {
  display: flex;
  gap: 8px;
}

.batch-management .header-actions .el-button {
  height: 34px;
}

/* 筛选栏 */
.batch-management .filter-bar {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
}

.batch-management .filter-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md);
}

.batch-management .filter-grid .el-form-item {
  margin-bottom: 0;
}

.batch-management .filter-grid .el-input,
.batch-management .filter-grid .el-select {
  height: 34px;
}

.batch-management .filter-grid .el-input :deep(.el-input__wrapper),
.batch-management .filter-grid .el-select :deep(.el-input__wrapper) {
  height: 34px;
}

.batch-management .filter-buttons {
  border-top: 1px dashed var(--border-color);
  margin-top: var(--spacing-md);
  padding-top: var(--spacing-md);
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.batch-management .filter-buttons .el-button {
  width: 80px;
  height: 34px;
}

/* 分页器 */
.batch-management .el-pagination {
  justify-content: center;
  margin-top: var(--spacing-md);
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--bg-card);
  border-radius: var(--radius-medium);
}
</style>

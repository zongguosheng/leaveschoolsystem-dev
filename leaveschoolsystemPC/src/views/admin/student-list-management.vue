<template>
  <div class="student-list-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h3 class="page-title">学生管理</h3>
      <div class="header-actions">
        <el-button @click="handleImport">
          <el-icon><Upload /></el-icon> 批量导入
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon> 导出名单
        </el-button>
        <el-button type="primary" @click="handleCreate">
          <el-icon><Plus /></el-icon> 添加学生
        </el-button>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <div class="filter-grid">
        <el-form-item label="批次">
          <el-select v-model="searchForm.batchId" placeholder="选择批次" clearable>
            <el-option
              v-for="batch in batchList"
              :key="batch.id"
              :label="batch.name"
              :value="batch.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="学院">
          <el-select v-model="searchForm.college" placeholder="选择学院" clearable>
            <el-option label="计算机学院" value="计算机学院" />
            <el-option label="电子信息学院" value="电子信息学院" />
            <el-option label="机械工程学院" value="机械工程学院" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="未办理" :value="0" />
            <el-option label="办理中" :value="1" />
            <el-option label="已完成" :value="2" />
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
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="80" />
        <el-table-column prop="college" label="学院" min-width="150" />
        <el-table-column prop="major" label="专业" min-width="150" />
        <el-table-column prop="className" label="班级" width="120" />
        <el-table-column prop="batchName" label="批次" width="150" />
        <el-table-column prop="role" label="角色" width="120">
          <template #default="{ row }">
            <el-tag :type="row.role === 'special' ? 'warning' : 'info'" size="small">
              {{ row.roleName || '普通学生' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="联系电话" width="130">
          <template #default="{ row }">
            {{ maskPhone(row.phone) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="success" link size="small" @click="handleProcessProgress(row)">办理进度</el-button>
            <el-button type="warning" link size="small" @click="handleSetRole(row)">设置角色</el-button>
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

    <!-- 导入弹窗 -->
    <import-dialog
      v-model:visible="showImportDialog"
      title="导入学生名单"
      template-url="/templates/student_list_template.xlsx"
      @success="handleImportSuccess"
    />

    <!-- 添加/编辑弹窗 -->
    <el-dialog
      v-model="showFormDialog"
      :title="isEdit ? '编辑学生' : '添加学生'"
      width="600px"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="批次" prop="batchId">
          <el-select v-model="form.batchId" placeholder="选择批次" style="width: 100%">
            <el-option
              v-for="batch in batchList"
              :key="batch.id"
              :label="batch.name"
              :value="batch.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="学号" prop="studentNo">
          <el-input v-model="form.studentNo" placeholder="请输入学号" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="form.gender">
            <el-radio label="男">男</el-radio>
            <el-radio label="女">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="学院" prop="college">
          <el-input v-model="form.college" placeholder="请输入学院" />
        </el-form-item>
        <el-form-item label="专业" prop="major">
          <el-input v-model="form.major" placeholder="请输入专业" />
        </el-form-item>
        <el-form-item label="班级" prop="className">
          <el-input v-model="form.className" placeholder="请输入班级" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入联系电话" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showFormDialog = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 设置角色弹窗 -->
    <el-dialog
      v-model="showSetRoleDialog"
      title="设置学生角色"
      width="400px"
    >
      <div class="set-role-info">
        <p><strong>学生：</strong>{{ currentStudent?.name }} ({{ currentStudent?.studentNo }})</p>
        <p><strong>当前角色：</strong>{{ currentStudent?.roleName || '普通学生' }}</p>
      </div>
      <el-form :model="roleForm" label-width="80px">
        <el-form-item label="选择角色">
          <el-select v-model="roleForm.role" placeholder="选择角色" style="width: 100%">
            <el-option label="普通学生" value="normal" />
            <el-option label="学生干部" value="cadre" />
            <el-option label="特殊学生" value="special" />
            <el-option label="延期毕业" value="delayed" />
            <el-option label="提前毕业" value="early" />
            <el-option label="留学生" value="international" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showSetRoleDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitRole">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import ImportDialog from './components/import-dialog.vue'

interface BatchItem {
  id: number
  name: string
}

interface StudentRow {
  id: number
  studentNo: string
  name: string
  gender: string
  college: string
  major: string
  className: string
  batchName: string
  role?: string
  roleName?: string
  phone: string
  status: number
}

interface StudentForm {
  id: number | undefined
  batchId: number | undefined
  studentNo: string
  name: string
  gender: string
  college: string
  major: string
  className: string
  phone: string
}

const router = useRouter()

const searchForm = reactive({
  batchId: undefined as number | undefined,
  college: '',
  status: undefined as number | undefined,
  keyword: ''
})

const batchList = ref<BatchItem[]>([
  { id: 1, name: '2024届毕业生离校' },
  { id: 2, name: '2025届毕业生离校' }
])

const loading = ref(false)
const tableData = ref<StudentRow[]>([])
const selectedRows = ref<StudentRow[]>([])
const pagination = reactive({
  page: 1,
  size: 20,
  total: 3500
})

const showImportDialog = ref(false)

const showFormDialog = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref<FormInstance>()
const showSetRoleDialog = ref(false)
const currentStudent = ref<StudentRow | null>(null)
const roleForm = reactive({
  role: ''
})

// 角色映射
const roleMap: Record<string, string> = {
  normal: '普通学生',
  cadre: '学生干部',
  special: '特殊学生',
  delayed: '延期毕业',
  early: '提前毕业',
  international: '留学生'
}
const form = reactive<StudentForm>({
  id: undefined,
  batchId: undefined,
  studentNo: '',
  name: '',
  gender: '男',
  college: '',
  major: '',
  className: '',
  phone: ''
})

const rules = {
  batchId: [{ required: true, message: '请选择批次', trigger: 'change' }],
  studentNo: [{ required: true, message: '请输入学号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  college: [{ required: true, message: '请输入学院', trigger: 'blur' }],
  major: [{ required: true, message: '请输入专业', trigger: 'blur' }]
}

const maskPhone = (phone: string): string => {
  if (!phone || phone.length < 7) return phone
  return phone.slice(0, 3) + '****' + phone.slice(7)
}

const getStatusType = (status: number): string => {
  const map: Record<number, string> = { 0: 'info', 1: 'warning', 2: 'success' }
  return map[status] || 'info'
}

const getStatusText = (status: number): string => {
  const map: Record<number, string> = { 0: '未办理', 1: '办理中', 2: '已完成' }
  return map[status] || '未知'
}

const mockData: StudentRow[] = [
  { id: 1, studentNo: '2021001001', name: '张三', gender: '男', college: '计算机学院', major: '软件工程', className: '软工2101', batchName: '2024届毕业生离校', role: 'normal', roleName: '普通学生', phone: '13800138001', status: 2 },
  { id: 2, studentNo: '2021001002', name: '李四', gender: '女', college: '计算机学院', major: '计算机科学', className: '计科2101', batchName: '2024届毕业生离校', role: 'cadre', roleName: '学生干部', phone: '13800138002', status: 1 },
  { id: 3, studentNo: '2021001003', name: '王五', gender: '男', college: '电子信息学院', major: '通信工程', className: '通信2101', batchName: '2024届毕业生离校', role: 'special', roleName: '特殊学生', phone: '13800138003', status: 0 }
]

const fetchData = async () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = mockData
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.batchId = undefined
  searchForm.college = ''
  searchForm.status = undefined
  searchForm.keyword = ''
  handleSearch()
}

const handleCreate = () => {
  isEdit.value = false
  form.id = undefined
  form.batchId = undefined
  form.studentNo = ''
  form.name = ''
  form.gender = '男'
  form.college = ''
  form.major = ''
  form.className = ''
  form.phone = ''
  showFormDialog.value = true
}

const handleEdit = (row: StudentRow) => {
  isEdit.value = true
  form.id = row.id
  form.batchId = 1
  form.studentNo = row.studentNo
  form.name = row.name
  form.gender = row.gender
  form.college = row.college
  form.major = row.major
  form.className = row.className
  form.phone = row.phone
  showFormDialog.value = true
}

// 设置角色
const handleSetRole = (row: StudentRow) => {
  currentStudent.value = row
  roleForm.role = row.role || 'normal'
  showSetRoleDialog.value = true
}

// 提交角色设置
const handleSubmitRole = async () => {
  if (!roleForm.role) {
    ElMessage.warning('请选择角色')
    return
  }
  setTimeout(() => {
    if (currentStudent.value) {
      currentStudent.value.role = roleForm.role
      currentStudent.value.roleName = roleMap[roleForm.role]
      ElMessage.success('角色设置成功')
    }
    showSetRoleDialog.value = false
  }, 300)
}

const handleView = (row: StudentRow) => {
  router.push(`/student-list/${row.id}`)
}

const handleProcessProgress = (row: StudentRow) => {
  router.push(`/student-list/${row.id}`)
}

const handleDelete = async (row: StudentRow) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除学生 "${row.name}" 吗？`,
      '提示',
      { type: 'warning' }
    )
    ElMessage.success('删除成功')
    fetchData()
  } catch {
    // 取消
  }
}

const handleSubmit = async () => {
  try {
    await formRef.value?.validate()
    submitLoading.value = true
    setTimeout(() => {
      ElMessage.success(isEdit.value ? '更新成功' : '添加成功')
      showFormDialog.value = false
      fetchData()
      submitLoading.value = false
    }, 500)
  } catch {
    submitLoading.value = false
  }
}

const handleImport = () => {
  showImportDialog.value = true
}

const handleImportSuccess = () => {
  ElMessage.success('导入成功')
  fetchData()
}

const handleExport = () => {
  ElMessage.success('开始导出，请稍后在下载中心查看')
}

const handleSelectionChange = (rows: StudentRow[]) => {
  selectedRows.value = rows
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
.student-list-management {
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

.set-role-info {
  margin-bottom: var(--spacing-md);
  padding: var(--spacing-sm) 0;
}

.set-role-info p {
  margin: var(--spacing-xs) 0;
  color: var(--color-text-secondary);
}
</style>

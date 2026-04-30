<template>
  <div class="teacher-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h3 class="page-title">教师管理</h3>
      <div class="header-actions">
        <el-button @click="handleImport">
          <el-icon><Upload /></el-icon> 批量导入
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon> 导出名单
        </el-button>
        <el-button type="primary" @click="handleCreate">
          <el-icon><Plus /></el-icon> 添加教师
        </el-button>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <div class="filter-grid">
        <el-form-item label="学院">
          <el-select v-model="searchForm.college" placeholder="选择学院" clearable>
            <el-option label="计算机学院" value="计算机学院" />
            <el-option label="电子信息学院" value="电子信息学院" />
            <el-option label="机械工程学院" value="机械工程学院" />
          </el-select>
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="searchForm.role" placeholder="选择角色" clearable>
            <el-option label="普通教师" value="teacher" />
            <el-option label="院系管理员" value="dept_admin" />
            <el-option label="部门负责人" value="dept_leader" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="工号/姓名" clearable />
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
        <el-table-column prop="teacherNo" label="工号" width="120" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="80" />
        <el-table-column prop="college" label="学院" min-width="150" />
        <el-table-column prop="department" label="部门" min-width="150" />
        <el-table-column prop="roleName" label="角色" width="120" />
        <el-table-column prop="phone" label="联系电话" width="130">
          <template #default="{ row }">
            {{ maskPhone(row.phone) }}
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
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
      title="导入教师名单"
      template-url="/templates/teacher_list_template.xlsx"
      @success="handleImportSuccess"
    />

    <!-- 添加/编辑弹窗 -->
    <el-dialog
      v-model="showFormDialog"
      :title="isEdit ? '编辑教师' : '添加教师'"
      width="600px"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="工号" prop="teacherNo">
          <el-input v-model="form.teacherNo" placeholder="请输入工号" />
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
        <el-form-item label="部门" prop="department">
          <el-input v-model="form.department" placeholder="请输入部门" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" placeholder="选择角色" style="width: 100%">
            <el-option label="普通教师" value="teacher" />
            <el-option label="院系管理员" value="dept_admin" />
            <el-option label="部门负责人" value="dept_leader" />
          </el-select>
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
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
      title="设置角色"
      width="400px"
    >
      <div class="set-role-info">
        <p><strong>教师：</strong>{{ currentTeacher?.name }} ({{ currentTeacher?.teacherNo }})</p>
        <p><strong>当前角色：</strong>{{ currentTeacher?.roleName || '无' }}</p>
      </div>
      <el-form :model="roleForm" label-width="80px">
        <el-form-item label="选择角色">
          <el-select v-model="roleForm.role" placeholder="选择角色" style="width: 100%">
            <el-option label="普通教师" value="teacher" />
            <el-option label="院系管理员" value="dept_admin" />
            <el-option label="部门负责人" value="dept_leader" />
            <el-option label="超级管理员" value="super_admin" />
            <el-option label="辅导员" value="counselor" />
            <el-option label="班主任" value="class_advisor" />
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
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import ImportDialog from './components/import-dialog.vue'

interface TeacherRow {
  id: number
  teacherNo: string
  name: string
  gender: string
  college: string
  department: string
  role: string
  roleName: string
  phone: string
  email: string
  status: number
}

interface TeacherForm {
  id: number | undefined
  teacherNo: string
  name: string
  gender: string
  college: string
  department: string
  role: string
  phone: string
  email: string
  status: number
}

const roleMap: Record<string, string> = {
  teacher: '普通教师',
  dept_admin: '院系管理员',
  dept_leader: '部门负责人',
  super_admin: '超级管理员',
  counselor: '辅导员',
  class_advisor: '班主任'
}

const searchForm = reactive({
  college: '',
  role: '',
  status: undefined as number | undefined,
  keyword: ''
})

const loading = ref(false)
const tableData = ref<TeacherRow[]>([])
const selectedRows = ref<TeacherRow[]>([])
const pagination = reactive({
  page: 1,
  size: 20,
  total: 500
})

const showImportDialog = ref(false)

const showFormDialog = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref<FormInstance>()
const showSetRoleDialog = ref(false)
const currentTeacher = ref<TeacherRow | null>(null)
const roleForm = reactive({
  role: ''
})
const form = reactive<TeacherForm>({
  id: undefined,
  teacherNo: '',
  name: '',
  gender: '男',
  college: '',
  department: '',
  role: 'teacher',
  phone: '',
  email: '',
  status: 1
})

const rules = {
  teacherNo: [{ required: true, message: '请输入工号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  college: [{ required: true, message: '请输入学院', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }]
}

const maskPhone = (phone: string): string => {
  if (!phone || phone.length < 7) return phone
  return phone.slice(0, 3) + '****' + phone.slice(7)
}

const mockData: TeacherRow[] = [
  { id: 1, teacherNo: 'T2021001', name: '张老师', gender: '男', college: '计算机学院', department: '软件工程系', role: 'teacher', roleName: '普通教师', phone: '13800138001', email: 'zhang@example.com', status: 1 },
  { id: 2, teacherNo: 'T2021002', name: '李老师', gender: '女', college: '计算机学院', department: '网络工程系', role: 'dept_admin', roleName: '院系管理员', phone: '13800138002', email: 'li@example.com', status: 1 },
  { id: 3, teacherNo: 'T2021003', name: '王老师', gender: '男', college: '电子信息学院', department: '通信工程系', role: 'teacher', roleName: '普通教师', phone: '13800138003', email: 'wang@example.com', status: 1 },
  { id: 4, teacherNo: 'T2021004', name: '赵老师', gender: '女', college: '机械工程学院', department: '机械设计系', role: 'dept_leader', roleName: '部门负责人', phone: '13800138004', email: 'zhao@example.com', status: 0 }
]

const fetchData = async () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = mockData.map(item => ({ ...item, roleName: roleMap[item.role] }))
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.college = ''
  searchForm.role = ''
  searchForm.status = undefined
  searchForm.keyword = ''
  handleSearch()
}

const handleCreate = () => {
  isEdit.value = false
  form.id = undefined
  form.teacherNo = ''
  form.name = ''
  form.gender = '男'
  form.college = ''
  form.department = ''
  form.role = 'teacher'
  form.phone = ''
  form.email = ''
  form.status = 1
  showFormDialog.value = true
}

const handleEdit = (row: TeacherRow) => {
  isEdit.value = true
  form.id = row.id
  form.teacherNo = row.teacherNo
  form.name = row.name
  form.gender = row.gender
  form.college = row.college
  form.department = row.department
  form.role = row.role
  form.phone = row.phone
  form.email = row.email
  form.status = row.status
  showFormDialog.value = true
}

// 设置角色
const handleSetRole = (row: TeacherRow) => {
  currentTeacher.value = row
  roleForm.role = row.role
  showSetRoleDialog.value = true
}

// 提交角色设置
const handleSubmitRole = async () => {
  if (!roleForm.role) {
    ElMessage.warning('请选择角色')
    return
  }
  setTimeout(() => {
    if (currentTeacher.value) {
      currentTeacher.value.role = roleForm.role
      currentTeacher.value.roleName = roleMap[roleForm.role]
      ElMessage.success('角色设置成功')
    }
    showSetRoleDialog.value = false
  }, 300)
}

const handleView = (row: TeacherRow) => {
  ElMessage.info(`查看教师: ${row.name}`)
}

const handleDelete = async (row: TeacherRow) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除教师 "${row.name}" 吗？`,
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

const handleSelectionChange = (rows: TeacherRow[]) => {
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
.teacher-management {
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

<template>
  <div class="user-management">
    <PageTitle title="用户管理" description="管理系统用户账号，包括管理员和教师账号" />

    <SearchForm
      :fields="searchFields"
      @search="handleSearch"
      @reset="handleReset"
    />

    <div class="table-toolbar">
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>新增用户
      </el-button>
      <el-button @click="handleExport">导出</el-button>
    </div>

    <DataTable
      :columns="columns"
      :data="tableData"
      :loading="loading"
      :pagination="pagination"
      @page-change="handlePageChange"
    >
      <template #status="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'danger'">
          {{ row.status === 1 ? '启用' : '禁用' }}
        </el-tag>
      </template>

      <template #role="{ row }">
        <el-tag>{{ row.roleName }}</el-tag>
      </template>

      <template #action="{ row }">
        <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
        <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        <el-button link @click="handleResetPassword(row)">重置密码</el-button>
      </template>
    </DataTable>

    <!-- 用户表单弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑用户' : '新增用户'"
      width="500px"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="真实姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="角色" prop="roleId">
          <el-select v-model="form.roleId" placeholder="请选择角色" style="width: 100%">
            <el-option label="系统管理员" :value="1" />
            <el-option label="教师" :value="2" />
            <el-option label="学生" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="院系" prop="deptId">
          <el-select v-model="form.deptId" placeholder="请选择院系" style="width: 100%">
            <el-option label="计算机学院" :value="1" />
            <el-option label="管理学院" :value="2" />
            <el-option label="工程学院" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import PageTitle from '@/components/common/page-title.vue'
import SearchForm from '@/components/common/search-form.vue'
import DataTable from '@/components/common/data-table.vue'

interface UserRecord {
  id: number
  username: string
  name: string
  phone: string
  email: string
  roleName: string
  deptName: string
  status: number
  lastLoginTime: string
}

const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

const searchFields = [
  { key: 'keyword', label: '关键字', type: 'input', placeholder: '用户名/姓名' },
  { key: 'roleId', label: '角色', type: 'select', options: [
    { label: '系统管理员', value: 1 },
    { label: '教师', value: 2 },
    { label: '学生', value: 3 }
  ]},
  { key: 'status', label: '状态', type: 'select', options: [
    { label: '启用', value: 1 },
    { label: '禁用', value: 0 }
  ]}
]

const columns = [
  { key: 'username', title: '用户名', width: 120 },
  { key: 'name', title: '真实姓名', width: 100 },
  { key: 'phone', title: '手机号', width: 130 },
  { key: 'email', title: '邮箱', minWidth: 180 },
  { key: 'roleName', title: '角色', slot: 'role', width: 100 },
  { key: 'deptName', title: '院系', width: 120 },
  { key: 'status', title: '状态', slot: 'status', width: 80 },
  { key: 'lastLoginTime', title: '最后登录', width: 150 },
  { key: 'action', title: '操作', slot: 'action', fixed: 'right', width: 200 }
]

const tableData = ref<UserRecord[]>([
  { id: 1, username: 'admin', name: '系统管理员', phone: '13800138000', email: 'admin@school.com', roleName: '系统管理员', deptName: '-', status: 1, lastLoginTime: '2026-04-17 09:30:00' },
  { id: 2, username: 'teacher001', name: '张老师', phone: '13800138001', email: 'teacher001@school.com', roleName: '教师', deptName: '计算机学院', status: 1, lastLoginTime: '2026-04-17 08:45:00' },
  { id: 3, username: 'teacher002', name: '李老师', phone: '13800138002', email: 'teacher002@school.com', roleName: '教师', deptName: '管理学院', status: 1, lastLoginTime: '2026-04-16 17:20:00' }
])

const pagination = reactive({
  page: 1,
  size: 20,
  total: 3
})

const form = reactive({
  username: '',
  name: '',
  phone: '',
  email: '',
  roleId: undefined as number | undefined,
  deptId: undefined as number | undefined,
  status: 1
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  name: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  roleId: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

const handleSearch = (_values: Record<string, unknown>) => {
  // TODO: 调用API
}

const handleReset = () => {
  // TODO: 重置搜索
}

const handlePageChange = (page: number, size: number) => {
  pagination.page = page
  pagination.size = size
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(form, {
    username: '', name: '', phone: '', email: '', roleId: undefined, deptId: undefined, status: 1
  })
  dialogVisible.value = true
}

const handleEdit = (row: UserRecord) => {
  isEdit.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleDelete = (row: UserRecord) => {
  ElMessageBox.confirm(`确定要删除用户 "${row.name}" 吗？`, '提示', {
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
  })
}

const handleResetPassword = (row: UserRecord) => {
  ElMessageBox.confirm(`确定要重置 "${row.name}" 的密码吗？`, '提示', {
    type: 'warning'
  }).then(() => {
    ElMessage.success('密码已重置为: 123456')
  })
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate()
  ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
  dialogVisible.value = false
}
</script>

<style scoped>
.user-management .table-toolbar {
  margin-bottom: var(--spacing-md);
}
</style>

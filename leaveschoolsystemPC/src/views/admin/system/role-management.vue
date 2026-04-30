<template>
  <div class="role-management">
    <PageTitle title="角色管理" description="管理系统角色和权限分配" />

    <div class="table-toolbar">
      <div class="search-box">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索角色名称"
          clearable
          @keyup.enter="handleSearch"
        >
          <template #append>
            <el-button @click="handleSearch">
              <el-icon><Search /></el-icon>
            </el-button>
          </template>
        </el-input>
      </div>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>新增角色
      </el-button>
    </div>

    <DataTable
      :columns="columns"
      :data="tableData"
      :loading="loading"
    >
      <template #dataScope="{ row }">
        <el-tag>{{ dataScopeMap[row.dataScope] }}</el-tag>
      </template>

      <template #status="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'danger'">
          {{ row.status === 1 ? '启用' : '禁用' }}
        </el-tag>
      </template>

      <template #action="{ row }">
        <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
        <el-button link type="primary" @click="handlePermission(row)">权限配置</el-button>
        <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
      </template>
    </DataTable>

    <!-- 角色表单弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑角色' : '新增角色'"
      width="500px"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色编码" prop="code">
          <el-input v-model="form.code" placeholder="请输入角色编码" />
        </el-form-item>
        <el-form-item label="数据范围" prop="dataScope">
          <el-select v-model="form.dataScope" placeholder="请选择数据范围" style="width: 100%">
            <el-option label="全部数据" :value="1" />
            <el-option label="本部门" :value="2" />
            <el-option label="本部门及以下" :value="3" />
            <el-option label="仅本人" :value="4" />
            <el-option label="自定义" :value="5" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" rows="3" placeholder="请输入角色描述" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" />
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

    <!-- 权限配置弹窗 -->
    <el-dialog
      v-model="permissionVisible"
      title="权限配置"
      width="600px"
    >
      <el-tree
        ref="permissionTree"
        :data="permissionData"
        show-checkbox
        node-key="id"
        :default-checked-keys="checkedKeys"
        :props="{ label: 'name', children: 'children' }"
      />
      <template #footer>
        <el-button @click="permissionVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSavePermission">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import type { FormInstance } from 'element-plus'
import PageTitle from '@/components/common/page-title.vue'
import DataTable from '@/components/common/data-table.vue'

interface RoleRecord {
  id: number
  name: string
  code: string
  dataScope: number
  description: string
  sort: number
  status: number
}

interface PermissionNode {
  id: number
  name: string
  children?: PermissionNode[]
}

const loading = ref(false)
const dialogVisible = ref(false)
const permissionVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const permissionTree = ref()
const searchKeyword = ref('')

const dataScopeMap: Record<number, string> = {
  1: '全部数据',
  2: '本部门',
  3: '本部门及以下',
  4: '仅本人',
  5: '自定义'
}

const columns = [
  { key: 'name', title: '角色名称', width: 150 },
  { key: 'code', title: '角色编码', width: 150 },
  { key: 'dataScope', title: '数据范围', slot: 'dataScope', width: 120 },
  { key: 'description', title: '描述', minWidth: 200 },
  { key: 'sort', title: '排序', width: 80 },
  { key: 'status', title: '状态', slot: 'status', width: 80 },
  { key: 'action', title: '操作', slot: 'action', fixed: 'right', width: 200 }
]

const tableData = ref<RoleRecord[]>([
  { id: 1, name: '系统管理员', code: 'admin', dataScope: 1, description: '拥有全部权限', sort: 0, status: 1 },
  { id: 2, name: '教师', code: 'teacher', dataScope: 4, description: '普通教师角色，可管理所带学生', sort: 1, status: 1 },
  { id: 3, name: '院系管理员', code: 'dept_admin', dataScope: 2, description: '管理本院系数据', sort: 2, status: 1 },
  { id: 4, name: '学生', code: 'student', dataScope: 4, description: '学生角色', sort: 3, status: 1 }
])

const form = reactive({
  name: '',
  code: '',
  dataScope: 1,
  description: '',
  sort: 0,
  status: 1
})

const rules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入角色编码', trigger: 'blur' }]
}

const checkedKeys = ref<number[]>([])
const permissionData = ref<PermissionNode[]>([
  {
    id: 1,
    name: '系统管理',
    children: [
      { id: 11, name: '用户管理' },
      { id: 12, name: '角色管理' },
      { id: 13, name: '菜单管理' },
      { id: 14, name: '系统配置' }
    ]
  },
  {
    id: 2,
    name: '离校管理',
    children: [
      { id: 21, name: '批次管理' },
      { id: 22, name: '学生名单' },
      { id: 23, name: '流程配置' },
      { id: 24, name: '退寝管理' }
    ]
  },
  {
    id: 3,
    name: '报表统计',
    children: [
      { id: 31, name: '离校报表' },
      { id: 32, name: '退寝报表' }
    ]
  }
])

const handleAdd = () => {
  isEdit.value = false
  Object.assign(form, { name: '', code: '', dataScope: 1, description: '', sort: 0, status: 1 })
  dialogVisible.value = true
}

const handleEdit = (row: RoleRecord) => {
  isEdit.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleDelete = (row: RoleRecord) => {
  ElMessageBox.confirm(`确定要删除角色 "${row.name}" 吗？`, '提示', {
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
  })
}

const handlePermission = (row: RoleRecord) => {
  checkedKeys.value = [11, 12, 21, 22]
  permissionVisible.value = true
}

const handleSavePermission = () => {
  if (permissionTree.value) {
    permissionTree.value.getCheckedKeys()
  }
  ElMessage.success('权限配置成功')
  permissionVisible.value = false
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate()
  ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
  dialogVisible.value = false
}

const handleSearch = () => {
  // 搜索功能实现
  if (!searchKeyword.value) {
    // 如果搜索关键字为空，恢复原始数据
    return
  }
  // 这里可以添加实际的搜索逻辑
  ElMessage.success(`搜索: ${searchKeyword.value}`)
}
</script>

<style scoped>
.role-management .table-toolbar {
  margin-bottom: var(--spacing-md);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.role-management .search-box {
  display: flex;
  gap: var(--spacing-sm);
}

.role-management .search-box .el-input {
  width: 240px;
}
</style>

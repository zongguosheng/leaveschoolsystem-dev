<template>
  <div class="menu-management">
    <PageTitle title="菜单管理" description="管理系统菜单和权限标识" />

    <div class="table-toolbar">
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>新增菜单
      </el-button>
    </div>

    <el-table
      :data="tableData"
      row-key="id"
      border
      stripe
      :tree-props="{ children: 'children' }"
    >
      <el-table-column prop="name" label="菜单名称" min-width="150" />
      <el-table-column prop="code" label="菜单编码" width="150" />
      <el-table-column prop="type" label="类型" width="80">
        <template #default="{ row }">
          <el-tag :type="row.type === 1 ? 'primary' : row.type === 2 ? 'success' : 'warning'">
            {{ row.type === 1 ? '目录' : row.type === 2 ? '菜单' : '按钮' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="icon" label="图标" width="80">
        <template #default="{ row }">
          <el-icon v-if="row.icon"><component :is="row.icon" /></el-icon>
        </template>
      </el-table-column>
      <el-table-column prop="path" label="路由路径" min-width="150" />
      <el-table-column prop="permission" label="权限标识" width="150" />
      <el-table-column prop="sort" label="排序" width="80" />
      <el-table-column prop="status" label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleAdd(row)">新增</el-button>
          <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 菜单表单弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑菜单' : '新增菜单'"
      width="500px"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="上级菜单" prop="parentId">
          <el-tree-select
            v-model="form.parentId"
            :data="menuTreeData"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            placeholder="请选择上级菜单"
            clearable
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="菜单名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item label="菜单编码" prop="code">
          <el-input v-model="form.code" placeholder="请输入菜单编码" />
        </el-form-item>
        <el-form-item label="菜单类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio :value="1">目录</el-radio>
            <el-radio :value="2">菜单</el-radio>
            <el-radio :value="3">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="菜单图标" prop="icon" v-if="form.type !== 3">
          <el-input v-model="form.icon" placeholder="请输入图标名称" />
        </el-form-item>
        <el-form-item label="路由路径" prop="path" v-if="form.type !== 3">
          <el-input v-model="form.path" placeholder="请输入路由路径" />
        </el-form-item>
        <el-form-item label="组件路径" prop="component" v-if="form.type === 2">
          <el-input v-model="form.component" placeholder="请输入组件路径" />
        </el-form-item>
        <el-form-item label="权限标识" prop="permission">
          <el-input v-model="form.permission" placeholder="请输入权限标识" />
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import PageTitle from '@/components/common/page-title.vue'

interface MenuItem {
  id: number
  name: string
  code: string
  type: number
  icon?: string
  path?: string
  component?: string
  permission?: string
  sort: number
  status: number
  children?: MenuItem[]
}

const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

const tableData = ref<MenuItem[]>([
  {
    id: 1,
    name: '系统管理',
    code: 'system',
    type: 1,
    icon: 'Setting',
    path: '/system',
    permission: 'system:*',
    sort: 0,
    status: 1,
    children: [
      { id: 11, name: '用户管理', code: 'user', type: 2, icon: 'User', path: '/system/users', component: 'system/UserManagement', permission: 'user:view', sort: 0, status: 1 },
      { id: 12, name: '角色管理', code: 'role', type: 2, icon: 'UserFilled', path: '/system/roles', component: 'system/RoleManagement', permission: 'role:view', sort: 1, status: 1 },
      { id: 13, name: '菜单管理', code: 'menu', type: 2, icon: 'Menu', path: '/system/menus', component: 'system/MenuManagement', permission: 'menu:view', sort: 2, status: 1 }
    ]
  },
  {
    id: 2,
    name: '离校管理',
    code: 'leave',
    type: 1,
    icon: 'School',
    path: '/leave',
    permission: 'leave:*',
    sort: 1,
    status: 1,
    children: [
      { id: 21, name: '批次管理', code: 'batch', type: 2, icon: 'Calendar', path: '/batch', component: 'admin/BatchManagement', permission: 'batch:manage', sort: 0, status: 1 },
      { id: 22, name: '学生名单', code: 'student', type: 2, icon: 'UserFilled', path: '/student-list', component: 'admin/StudentList', permission: 'student:view', sort: 1, status: 1 },
      { id: 23, name: '流程配置', code: 'process', type: 2, icon: 'Connection', path: '/flow-config', component: 'admin/FlowConfig', permission: 'process:view', sort: 2, status: 1 }
    ]
  }
])

const menuTreeData = ref([
  { id: 0, name: '根目录', children: tableData.value }
])

const form = reactive({
  parentId: 0,
  name: '',
  code: '',
  type: 2,
  icon: '',
  path: '',
  component: '',
  permission: '',
  sort: 0,
  status: 1
})

const rules = {
  name: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入菜单编码', trigger: 'blur' }],
  type: [{ required: true, message: '请选择菜单类型', trigger: 'change' }]
}

const handleAdd = (parent?: MenuItem) => {
  isEdit.value = false
  Object.assign(form, {
    parentId: parent?.id || 0,
    name: '',
    code: '',
    type: 2,
    icon: '',
    path: '',
    component: '',
    permission: '',
    sort: 0,
    status: 1
  })
  dialogVisible.value = true
}

const handleEdit = (row: MenuItem) => {
  isEdit.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleDelete = (row: MenuItem) => {
  ElMessageBox.confirm(`确定要删除菜单 "${row.name}" 吗？`, '提示', {
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
  })
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate()
  ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
  dialogVisible.value = false
}
</script>

<style scoped>
.menu-management .table-toolbar {
  margin-bottom: var(--spacing-md);
}
</style>

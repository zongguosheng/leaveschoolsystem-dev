<template>
  <div class="role-menu-config">
    <PageTitle title="角色菜单配置" description="为角色分配可访问的菜单和权限" />

    <div class="config-container">
      <!-- 左侧角色列表 -->
      <el-card class="role-list-card">
        <template #header>
          <div class="card-header">
            <div class="header-actions">
              <el-input v-model="roleSearch" placeholder="搜索角色" size="small" clearable>
                <template #prefix><el-icon><Search /></el-icon></template>
              </el-input>
              <el-button type="primary" size="small" @click="handleAddRole">
                <el-icon><Plus /></el-icon>新增角色
              </el-button>
            </div>
          </div>
        </template>

        <el-scrollbar height="calc(100vh - 280px)">
          <div
            v-for="role in filteredRoles"
            :key="role.id"
            class="role-item"
            :class="{ active: selectedRole?.id === role.id }"
            @click="selectRole(role)"
          >
            <div class="role-info">
              <span class="role-name">{{ role.name }}</span>
              <el-tag size="small" :type="role.status === 1 ? 'success' : 'danger'">
                {{ role.status === 1 ? '启用' : '禁用' }}
              </el-tag>
            </div>
            <div class="role-desc">{{ role.code }}</div>
            <div class="role-menu-count">
              <el-icon><Menu /></el-icon>
              <span>{{ getRoleMenuCount(role.id) }} 个菜单</span>
            </div>
            <div class="role-actions" @click.stop>
              <el-switch
                v-model="role.status"
                :active-value="1"
                :inactive-value="0"
                size="small"
                @change="(val) => handleToggleStatus(role, val as number)"
              />
              <el-button type="danger" link size="small" @click="handleDeleteRole(role)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
        </el-scrollbar>
      </el-card>

      <!-- 右侧菜单权限配置 -->
      <el-card class="menu-config-card" v-loading="loading">
        <template #header>
          <div class="card-header">
            <div class="header-left">
              <span>菜单权限配置</span>
              <el-tag v-if="selectedRole" type="primary" size="small" style="margin-left: var(--spacing-sm);">
                {{ selectedRole.name }}
              </el-tag>
            </div>
            <div class="header-right" v-if="selectedRole">
              <el-button type="primary" @click="handleSave" :loading="saving">
                <el-icon><Check /></el-icon>保存配置
              </el-button>
            </div>
          </div>
        </template>

        <div v-if="!selectedRole" class="empty-state">
          <el-icon :size="48" class="empty-icon"><User /></el-icon>
          <p>请选择左侧角色进行配置</p>
        </div>

        <template v-else>
          <!-- 快捷操作 -->
          <div class="quick-actions">
            <el-button link type="primary" @click="checkAll">
              <el-icon><Check /></el-icon>全选
            </el-button>
            <el-button link type="primary" @click="uncheckAll">
              <el-icon><Close /></el-icon>全不选
            </el-button>
            <el-button link type="primary" @click="expandAll">
              <el-icon><ArrowDown /></el-icon>展开全部
            </el-button>
            <el-button link type="primary" @click="collapseAll">
              <el-icon><ArrowUp /></el-icon>收起全部
            </el-button>
          </div>

          <!-- 菜单树 -->
          <el-scrollbar height="calc(100vh - 340px)">
            <el-tree
              ref="menuTreeRef"
              :data="menuTreeData"
              show-checkbox
              node-key="id"
              :default-checked-keys="checkedKeys"
              :default-expanded-keys="expandedKeys"
              :props="{ label: 'name', children: 'children' }"
              :check-strictly="false"
              @check="handleCheckChange"
            >
              <template #default="{ node, data }">
                <span class="tree-node">
                  <el-icon v-if="data.icon" class="node-icon">
                    <component :is="data.icon" />
                  </el-icon>
                  <span class="node-name">{{ data.name }}</span>
                  <el-tag v-if="data.menuType === 1" size="small" type="info" style="margin-left: var(--spacing-sm);">目录</el-tag>
                  <el-tag v-else-if="data.menuType === 2" size="small" type="success" style="margin-left: var(--spacing-sm);">菜单</el-tag>
                  <el-tag v-else-if="data.menuType === 3" size="small" type="warning" style="margin-left: var(--spacing-sm);">按钮</el-tag>
                  <span v-if="data.permission" class="node-permission">{{ data.permission }}</span>
                </span>
              </template>
            </el-tree>
          </el-scrollbar>

          <!-- 已选权限汇总 -->
          <div class="selected-summary">
            <span class="summary-label">已选权限：</span>
            <span class="summary-count">{{ checkedKeys.length }} 个</span>
            <el-divider direction="vertical" />
            <span class="summary-label">菜单：</span>
            <span class="summary-count">{{ selectedMenuCount }} 个</span>
            <el-divider direction="vertical" />
            <span class="summary-label">按钮：</span>
            <span class="summary-count">{{ selectedButtonCount }} 个</span>
          </div>
        </template>
      </el-card>
    </div>

    <!-- 数据范围配置弹窗 -->
    <el-dialog
      v-model="dataScopeVisible"
      title="数据范围配置"
      width="500px"
    >
      <el-form :model="dataScopeForm" label-width="100px">
        <el-form-item label="数据范围">
          <el-radio-group v-model="dataScopeForm.dataScope">
            <el-radio :value="1">全部数据</el-radio>
            <el-radio :value="2">本部门</el-radio>
            <el-radio :value="3">本部门及以下</el-radio>
            <el-radio :value="4">仅本人</el-radio>
            <el-radio :value="5">自定义</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="选择部门" v-if="dataScopeForm.dataScope === 5">
          <el-tree
            :data="deptTreeData"
            show-checkbox
            node-key="id"
            :props="{ label: 'name', children: 'children' }"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dataScopeVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveDataScope">确定</el-button>
      </template>
    </el-dialog>

    <!-- 新增角色弹窗 -->
    <el-dialog
      v-model="addRoleVisible"
      title="新增角色"
      width="500px"
    >
      <el-form :model="addRoleForm" :rules="addRoleRules" ref="addRoleFormRef" label-width="100px">
        <el-form-item label="角色编码" prop="code">
          <el-input v-model="addRoleForm.code" placeholder="请输入角色编码" />
        </el-form-item>
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="addRoleForm.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色描述">
          <el-input v-model="addRoleForm.description" type="textarea" :rows="2" placeholder="请输入角色描述" />
        </el-form-item>
        <el-form-item label="数据范围">
          <el-select v-model="addRoleForm.dataScope" placeholder="选择数据范围" style="width: 100%">
            <el-option label="全部数据" :value="1" />
            <el-option label="本部门" :value="2" />
            <el-option label="本部门及以下" :value="3" />
            <el-option label="仅本人" :value="4" />
            <el-option label="自定义" :value="5" />
          </el-select>
        </el-form-item>
        <el-form-item label="是否启用">
          <el-switch v-model="addRoleForm.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addRoleVisible = false">取消</el-button>
        <el-button type="primary" :loading="addRoleLoading" @click="confirmAddRole">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageTitle from '@/components/common/page-title.vue'

interface Role {
  id: number
  code: string
  name: string
  description?: string
  dataScope: number
  status: number
  menuIds?: number[]
}

interface Menu {
  id: number
  parentId: number
  name: string
  title?: string
  icon?: string
  path?: string
  component?: string
  permission?: string
  menuType: number
  sortOrder: number
  visible: boolean
  status: number
  children?: Menu[]
}

// ========== 角色数据 ==========
const roleList = ref<Role[]>([
  { id: 1, code: 'admin', name: '系统管理员', description: '拥有全部权限', dataScope: 1, status: 1, menuIds: [1, 11, 12, 13, 14, 2, 21, 22, 23, 24, 3, 31, 32] },
  { id: 2, code: 'teacher', name: '教师', description: '普通教师角色', dataScope: 4, status: 1, menuIds: [2, 21, 23] },
  { id: 3, code: 'dept_admin', name: '院系管理员', description: '管理本院系数据', dataScope: 2, status: 1, menuIds: [2, 21, 22, 23, 24, 3, 31] },
  { id: 4, code: 'student', name: '学生', description: '学生角色', dataScope: 4, status: 1, menuIds: [] },
  { id: 5, code: 'dorm_admin', name: '宿管', description: '宿舍管理员', dataScope: 2, status: 1, menuIds: [2, 24] },
  { id: 6, code: 'finance_admin', name: '财务管理员', description: '财务管理', dataScope: 1, status: 0, menuIds: [2, 22] }
])

const roleSearch = ref('')
const selectedRole = ref<Role | null>(null)

const filteredRoles = computed(() => {
  if (!roleSearch.value) return roleList.value
  return roleList.value.filter(r =>
    r.name.includes(roleSearch.value) ||
    r.code.includes(roleSearch.value)
  )
})

// ========== 菜单数据 ==========
const menuTreeData = ref<Menu[]>([
  {
    id: 1,
    parentId: 0,
    name: '系统管理',
    icon: 'Setting',
    menuType: 1,
    sortOrder: 0,
    visible: true,
    status: 1,
    children: [
      { id: 11, parentId: 1, name: '用户管理', icon: 'User', path: '/system/users', component: 'system/UserManagement', permission: 'user:view', menuType: 2, sortOrder: 0, visible: true, status: 1 },
      { id: 111, parentId: 11, name: '用户新增', permission: 'user:create', menuType: 3, sortOrder: 0, visible: true, status: 1 },
      { id: 112, parentId: 11, name: '用户编辑', permission: 'user:edit', menuType: 3, sortOrder: 1, visible: true, status: 1 },
      { id: 113, parentId: 11, name: '用户删除', permission: 'user:delete', menuType: 3, sortOrder: 2, visible: true, status: 1 },
      { id: 12, parentId: 1, name: '角色管理', icon: 'UserFilled', path: '/system/roles', component: 'system/RoleManagement', permission: 'role:view', menuType: 2, sortOrder: 1, visible: true, status: 1 },
      { id: 121, parentId: 12, name: '角色新增', permission: 'role:create', menuType: 3, sortOrder: 0, visible: true, status: 1 },
      { id: 122, parentId: 12, name: '角色编辑', permission: 'role:edit', menuType: 3, sortOrder: 1, visible: true, status: 1 },
      { id: 123, parentId: 12, name: '角色删除', permission: 'role:delete', menuType: 3, sortOrder: 2, visible: true, status: 1 },
      { id: 13, parentId: 1, name: '菜单管理', icon: 'Menu', path: '/system/menus', component: 'system/MenuManagement', permission: 'menu:view', menuType: 2, sortOrder: 2, visible: true, status: 1 },
      { id: 14, parentId: 1, name: '系统配置', icon: 'Tools', path: '/system/config', component: 'system/ConfigManagement', permission: 'config:view', menuType: 2, sortOrder: 3, visible: true, status: 1 }
    ]
  },
  {
    id: 2,
    parentId: 0,
    name: '离校管理',
    icon: 'DocumentChecked',
    menuType: 1,
    sortOrder: 1,
    visible: true,
    status: 1,
    children: [
      { id: 21, parentId: 2, name: '批次管理', icon: 'Calendar', path: '/batch', component: 'admin/BatchManagement', permission: 'batch:manage', menuType: 2, sortOrder: 0, visible: true, status: 1 },
      { id: 211, parentId: 21, name: '批次新增', permission: 'batch:create', menuType: 3, sortOrder: 0, visible: true, status: 1 },
      { id: 212, parentId: 21, name: '批次编辑', permission: 'batch:edit', menuType: 3, sortOrder: 1, visible: true, status: 1 },
      { id: 213, parentId: 21, name: '批次删除', permission: 'batch:delete', menuType: 3, sortOrder: 2, visible: true, status: 1 },
      { id: 22, parentId: 2, name: '学生管理', icon: 'UserFilled', path: '/student-list', component: 'admin/StudentListManagement', permission: 'student:view', menuType: 2, sortOrder: 1, visible: true, status: 1 },
      { id: 23, parentId: 2, name: '流程配置', icon: 'Connection', path: '/flow-config', component: 'admin/FlowConfig', permission: 'process:view', menuType: 2, sortOrder: 2, visible: true, status: 1 },
      { id: 24, parentId: 2, name: '退寝管理', icon: 'House', path: '/checkout', component: 'admin/CheckoutManagement', permission: 'checkout:manage', menuType: 2, sortOrder: 3, visible: true, status: 1 },
      { id: 241, parentId: 24, name: '退寝审核', permission: 'checkout:audit', menuType: 3, sortOrder: 0, visible: true, status: 1 },
      { id: 242, parentId: 24, name: '批量办理', permission: 'checkout:batch', menuType: 3, sortOrder: 1, visible: true, status: 1 }
    ]
  },
  {
    id: 3,
    parentId: 0,
    name: '报表统计',
    icon: 'TrendCharts',
    menuType: 1,
    sortOrder: 2,
    visible: true,
    status: 1,
    children: [
      { id: 31, parentId: 3, name: '离校报表', icon: 'Document', path: '/report', component: 'admin/Report', permission: 'report:view', menuType: 2, sortOrder: 0, visible: true, status: 1 },
      { id: 32, parentId: 3, name: '退寝报表', icon: 'House', path: '/report/checkout', component: 'admin/CheckoutReport', permission: 'report:checkout', menuType: 2, sortOrder: 1, visible: true, status: 1 }
    ]
  }
])

const menuTreeRef = ref()
const checkedKeys = ref<number[]>([])
const expandedKeys = ref<number[]>([1, 2, 3])
const loading = ref(false)
const saving = ref(false)

const findMenu = (menus: Menu[], id: number): Menu | undefined => {
  for (const m of menus) {
    if (m.id === id) return m
    if (m.children) {
      const found = findMenu(m.children, id)
      if (found) return found
    }
  }
  return undefined
}

const selectedMenuCount = computed(() => {
  return checkedKeys.value.filter(id => {
    const menu = findMenu(menuTreeData.value, id)
    return menu && menu.menuType === 2
  }).length
})

const selectedButtonCount = computed(() => {
  return checkedKeys.value.filter(id => {
    const menu = findMenu(menuTreeData.value, id)
    return menu && menu.menuType === 3
  }).length
})

// ========== 方法 ==========
const getRoleMenuCount = (roleId: number) => {
  const role = roleList.value.find(r => r.id === roleId)
  return role?.menuIds?.length || 0
}

const selectRole = (role: Role) => {
  selectedRole.value = role
  loading.value = true

  setTimeout(() => {
    checkedKeys.value = role.menuIds ? [...role.menuIds] : []
    loading.value = false
  }, 300)
}

const handleCheckChange = () => {
  if (menuTreeRef.value) {
    checkedKeys.value = menuTreeRef.value.getCheckedKeys()
  }
}

const checkAll = () => {
  const allIds: number[] = []
  const collectIds = (menus: Menu[]) => {
    menus.forEach(m => {
      allIds.push(m.id)
      if (m.children) collectIds(m.children)
    })
  }
  collectIds(menuTreeData.value)
  checkedKeys.value = allIds
  menuTreeRef.value?.setCheckedKeys(allIds)
}

const uncheckAll = () => {
  checkedKeys.value = []
  menuTreeRef.value?.setCheckedKeys([])
}

const expandAll = () => {
  const collectIds = (menus: Menu[]): number[] => {
    const ids: number[] = []
    menus.forEach(m => {
      ids.push(m.id)
      if (m.children) ids.push(...collectIds(m.children))
    })
    return ids
  }
  expandedKeys.value = collectIds(menuTreeData.value)
}

const collapseAll = () => {
  expandedKeys.value = []
}

const handleSave = async () => {
  if (!selectedRole.value) return

  saving.value = true
  const menuIds = menuTreeRef.value.getCheckedKeys()

  setTimeout(() => {
    const role = roleList.value.find(r => r.id === selectedRole.value!.id)
    if (role) {
      role.menuIds = menuIds
    }
    ElMessage.success('配置保存成功')
    saving.value = false
  }, 500)
}

// ========== 角色管理 ==========
const addRoleVisible = ref(false)
const addRoleLoading = ref(false)
const addRoleFormRef = ref()
const addRoleForm = reactive({
  code: '',
  name: '',
  description: '',
  dataScope: 1,
  status: 1
})

const addRoleRules = {
  code: [
    { required: true, message: '请输入角色编码', trigger: 'blur' },
    { pattern: /^[a-zA-Z][a-zA-Z0-9_]*$/, message: '角色编码必须以字母开头，只能包含字母、数字和下划线', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' }
  ]
}

const handleAddRole = () => {
  addRoleForm.code = ''
  addRoleForm.name = ''
  addRoleForm.description = ''
  addRoleForm.dataScope = 1
  addRoleForm.status = 1
  addRoleVisible.value = true
}

const confirmAddRole = async () => {
  if (!addRoleFormRef.value) return

  await addRoleFormRef.value.validate((valid: boolean) => {
    if (!valid) return

    if (roleList.value.some(r => r.code === addRoleForm.code)) {
      ElMessage.error('角色编码已存在')
      return
    }

    addRoleLoading.value = true
    setTimeout(() => {
      const newRole: Role = {
        id: Date.now(),
        code: addRoleForm.code,
        name: addRoleForm.name,
        description: addRoleForm.description,
        dataScope: addRoleForm.dataScope,
        status: addRoleForm.status,
        menuIds: []
      }
      roleList.value.push(newRole)
      ElMessage.success('新增角色成功')
      addRoleVisible.value = false
      addRoleLoading.value = false
    }, 300)
  })
}

const handleDeleteRole = async (role: Role) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除角色 "${role.name}" 吗？`,
      '警告',
      { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' }
    )

    roleList.value = roleList.value.filter(r => r.id !== role.id)
    if (selectedRole.value?.id === role.id) {
      selectedRole.value = null
      checkedKeys.value = []
    }
    ElMessage.success('删除成功')
  } catch {
    // 取消删除
  }
}

const handleToggleStatus = async (role: Role, status: number) => {
  const actionText = status === 1 ? '启用' : '禁用'
  try {
    await ElMessageBox.confirm(
      `确定要${actionText}角色 "${role.name}" 吗？`,
      '提示',
      { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' }
    )

    role.status = status
    ElMessage.success(`${actionText}成功`)
  } catch {
    // 取消操作，恢复原状态
    role.status = status === 1 ? 0 : 1
  }
}

// ========== 数据范围配置 ==========
const dataScopeVisible = ref(false)
const dataScopeForm = reactive({
  dataScope: 1
})

const deptTreeData = ref([
  { id: 1, name: '计算机学院', children: [
    { id: 11, name: '软件工程系' },
    { id: 12, name: '网络工程系' }
  ]},
  { id: 2, name: '电子信息学院', children: [
    { id: 21, name: '通信工程' },
    { id: 22, name: '电子工程' }
  ]}
])

const handleSaveDataScope = () => {
  ElMessage.success('数据范围配置成功')
  dataScopeVisible.value = false
}

onMounted(() => {
  if (roleList.value.length > 0) {
    selectRole(roleList.value[0])
  }
})
</script>

<style scoped>
.role-menu-config .config-container {
  display: flex;
  gap: var(--spacing-md);
  margin-top: var(--spacing-md);
}

.role-menu-config .config-container .role-list-card {
  width: 280px;
  flex-shrink: 0;
}

.role-menu-config .config-container .role-list-card .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.role-menu-config .config-container .role-list-card .card-header span {
  font-weight: 500;
  color: var(--color-text-primary);
  flex-shrink: 0;
}

.role-menu-config .config-container .role-list-card .card-header .header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.role-menu-config .config-container .role-list-card .card-header .header-actions .el-input {
  width: 140px;
}

.role-menu-config .config-container .role-list-card .role-item {
  padding: 12px;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
  transition: all var(--transition-base);
}

.role-menu-config .config-container .role-list-card .role-item:hover {
  background: var(--bg-hover);
}

.role-menu-config .config-container .role-list-card .role-item.active {
  background: var(--color-neutral-50);
  border-left: 3px solid var(--color-primary);
}

.role-menu-config .config-container .role-list-card .role-item .role-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.role-menu-config .config-container .role-list-card .role-item .role-info .role-name {
  font-weight: 500;
  font-size: var(--font-size-sm);
}

.role-menu-config .config-container .role-list-card .role-item .role-desc {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-bottom: var(--spacing-sm);
}

.role-menu-config .config-container .role-list-card .role-item .role-menu-count {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-size-xs);
  color: var(--color-primary);
}

.role-menu-config .config-container .role-list-card .role-item .role-menu-count .el-icon {
  font-size: var(--font-size-sm);
}

.role-menu-config .config-container .role-list-card .role-item .role-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: var(--spacing-sm);
  padding-top: var(--spacing-sm);
  border-top: 1px solid var(--border-color-light);
}

.role-menu-config .config-container .role-list-card .role-item .role-actions .el-button {
  padding: 0;
}

.role-menu-config .config-container .menu-config-card {
  flex: 1;
}

.role-menu-config .config-container .menu-config-card .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.role-menu-config .config-container .menu-config-card .card-header .header-left {
  display: flex;
  align-items: center;
}

.role-menu-config .config-container .menu-config-card .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  color: var(--color-text-tertiary);
}

.role-menu-config .config-container .menu-config-card .empty-state .empty-icon {
  margin-bottom: var(--spacing-md);
  color: var(--color-text-placeholder);
}

.role-menu-config .config-container .menu-config-card .quick-actions {
  padding: var(--spacing-sm) 0;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--border-color);
}

.role-menu-config .config-container .menu-config-card .tree-node {
  display: flex;
  align-items: center;
}

.role-menu-config .config-container .menu-config-card .tree-node .node-icon {
  margin-right: 4px;
  color: var(--color-text-tertiary);
}

.role-menu-config .config-container .menu-config-card .tree-node .node-name {
  margin-right: var(--spacing-sm);
}

.role-menu-config .config-container .menu-config-card .tree-node .node-permission {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-left: auto;
}

.role-menu-config .config-container .menu-config-card .selected-summary {
  margin-top: var(--spacing-md);
  padding: 12px;
  background: var(--bg-page);
  border-radius: var(--radius-small);
  display: flex;
  align-items: center;
}

.role-menu-config .config-container .menu-config-card .selected-summary .summary-label {
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
}

.role-menu-config .config-container .menu-config-card .selected-summary .summary-count {
  color: var(--color-primary);
  font-weight: bold;
  font-size: var(--font-size-sm);
  margin-right: var(--spacing-md);
}
</style>

<template>
  <div class="terminal-management">
    <PageTitle title="离校终端管理" description="管理各类办理终端设备" />

    <SearchForm
      :fields="searchFields"
      @search="handleSearch"
      @reset="handleReset"
    />

    <div class="table-toolbar">
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>添加终端
      </el-button>
    </div>

    <DataTable
      :columns="columns"
      :data="tableData"
      :loading="loading"
      :pagination="pagination"
      @page-change="handlePageChange"
    >
      <template #status="{ row }">
        <el-tag :type="getStatusType(row.status)">
          {{ getStatusText(row.status) }}
        </el-tag>
      </template>

      <template #action="{ row }">
        <el-button link type="primary" @click="handleView(row)">查看</el-button>
        <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
        <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
      </template>
    </DataTable>

    <!-- 终端表单弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑终端' : '添加终端'"
      width="500px"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="终端名称" prop="name">
          <el-input v-model="form.name" placeholder="如：图书馆自助机" />
        </el-form-item>
        <el-form-item label="终端类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择类型" style="width: 100%">
            <el-option label="自助终端" value="self" />
            <el-option label="刷卡机" value="card" />
            <el-option label="扫码终端" value="qr" />
            <el-option label="平板终端" value="tablet" />
          </el-select>
        </el-form-item>
        <el-form-item label="终端编号" prop="code">
          <el-input v-model="form.code" placeholder="请输入唯一编号" />
        </el-form-item>
        <el-form-item label="所属部门" prop="department">
          <el-select v-model="form.department" placeholder="请选择部门" style="width: 100%">
            <el-option label="图书馆" value="library" />
            <el-option label="财务处" value="finance" />
            <el-option label="宿管中心" value="dormitory" />
            <el-option label="教务处" value="academic" />
          </el-select>
        </el-form-item>
        <el-form-item label="位置" prop="location">
          <el-input v-model="form.location" placeholder="如：图书馆一楼大厅" />
        </el-form-item>
        <el-form-item label="IP地址" prop="ip">
          <el-input v-model="form.ip" placeholder="192.168.1.100" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" rows="2" />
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

interface TerminalItem {
  id: number
  name: string
  code: string
  type: string
  department: string
  location: string
  ip: string
  status: number
  lastOnline: string
}

const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

const searchFields = [
  { key: 'keyword', label: '关键字', type: 'input', placeholder: '名称/编号' },
  { key: 'type', label: '类型', type: 'select', options: [
    { label: '自助终端', value: 'self' },
    { label: '刷卡机', value: 'card' },
    { label: '扫码终端', value: 'qr' },
    { label: '平板终端', value: 'tablet' }
  ]},
  { key: 'status', label: '状态', type: 'select', options: [
    { label: '在线', value: 1 },
    { label: '离线', value: 0 }
  ]}
]

const columns = [
  { key: 'name', title: '终端名称', width: 150 },
  { key: 'code', title: '终端编号', width: 120 },
  { key: 'type', title: '类型', width: 100 },
  { key: 'department', title: '所属部门', width: 120 },
  { key: 'location', title: '位置', minWidth: 180 },
  { key: 'ip', title: 'IP地址', width: 130 },
  { key: 'status', title: '状态', slot: 'status', width: 80 },
  { key: 'lastOnline', title: '最后在线', width: 150 },
  { key: 'action', title: '操作', slot: 'action', fixed: 'right', width: 180 }
]

const tableData = ref<TerminalItem[]>([
  { id: 1, name: '图书馆自助机01', code: 'LIB-001', type: '自助终端', department: '图书馆', location: '图书馆一楼大厅', ip: '192.168.1.101', status: 1, lastOnline: '2026-04-17 10:30:00' },
  { id: 2, name: '财务处刷卡机', code: 'FIN-001', type: '刷卡机', department: '财务处', location: '财务处大厅', ip: '192.168.1.102', status: 1, lastOnline: '2026-04-17 10:25:00' },
  { id: 3, name: '宿管扫码终端', code: 'DOR-001', type: '扫码终端', department: '宿管中心', location: 'A1栋值班室', ip: '192.168.1.103', status: 0, lastOnline: '2026-04-17 08:00:00' }
])

const pagination = reactive({
  page: 1,
  size: 20,
  total: 3
})

const form = reactive({
  name: '',
  type: '',
  code: '',
  department: '',
  location: '',
  ip: '',
  remark: ''
})

const rules = {
  name: [{ required: true, message: '请输入终端名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择终端类型', trigger: 'change' }],
  code: [{ required: true, message: '请输入终端编号', trigger: 'blur' }],
  department: [{ required: true, message: '请选择所属部门', trigger: 'change' }]
}

const getStatusType = (status: number): string => status === 1 ? 'success' : 'danger'
const getStatusText = (status: number): string => status === 1 ? '在线' : '离线'

const handleSearch = (_values: Record<string, unknown>) => {
  // TODO: 调用API搜索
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
  Object.assign(form, { name: '', type: '', code: '', department: '', location: '', ip: '', remark: '' })
  dialogVisible.value = true
}

const handleEdit = (row: TerminalItem) => {
  isEdit.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleView = (row: TerminalItem) => {
  ElMessage.info(`查看终端: ${row.name}`)
}

const handleDelete = (row: TerminalItem) => {
  ElMessageBox.confirm(`确定要删除终端 "${row.name}" 吗？`, '提示', {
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
.terminal-management .table-toolbar {
  margin-bottom: var(--spacing-md);
}
</style>

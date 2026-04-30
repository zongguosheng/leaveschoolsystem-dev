<template>
  <div class="config-management">
    <PageTitle title="系统配置" description="管理系统基础参数和配置项" />

    <div class="table-toolbar">
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>新增配置
      </el-button>
    </div>

    <DataTable
      :columns="columns"
      :data="tableData"
      :loading="loading"
      :pagination="pagination"
      @page-change="handlePageChange"
    >
      <template #configValue="{ row }">
        <el-tooltip :content="row.configValue" placement="top" :disabled="row.configValue.length < 50">
          <span class="value-preview">{{ truncate(row.configValue, 50) }}</span>
        </el-tooltip>
      </template>

      <template #action="{ row }">
        <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
        <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
      </template>
    </DataTable>

    <!-- 配置表单弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑配置' : '新增配置'"
      width="500px"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="配置键" prop="configKey">
          <el-input v-model="form.configKey" placeholder="请输入配置键" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="配置值" prop="configValue">
          <el-input
            v-model="form.configValue"
            type="textarea"
            rows="5"
            placeholder="请输入配置值"
          />
        </el-form-item>
        <el-form-item label="配置描述" prop="description">
          <el-input v-model="form.description" type="textarea" rows="3" placeholder="请输入配置描述" />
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
import DataTable from '@/components/common/data-table.vue'

interface ConfigRecord {
  id: number
  configKey: string
  configValue: string
  description: string
  updateTime: string
}

const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

const columns = [
  { key: 'configKey', title: '配置键', minWidth: 200 },
  { key: 'configValue', title: '配置值', slot: 'configValue', minWidth: 300 },
  { key: 'description', title: '描述', minWidth: 200 },
  { key: 'updateTime', title: '更新时间', width: 150 },
  { key: 'action', title: '操作', slot: 'action', fixed: 'right', width: 150 }
]

const tableData = ref<ConfigRecord[]>([
  { id: 1, configKey: 'system.name', configValue: '离校管理系统', description: '系统名称', updateTime: '2026-04-17 10:00:00' },
  { id: 2, configKey: 'system.logo', configValue: '/logo.png', description: '系统Logo路径', updateTime: '2026-04-17 10:00:00' },
  { id: 3, configKey: 'batch.current', configValue: '1', description: '当前批次ID', updateTime: '2026-04-17 10:00:00' },
  { id: 4, configKey: 'process.maxGroups', configValue: '5', description: '流程最大分组数', updateTime: '2026-04-17 10:00:00' },
  { id: 5, configKey: 'notify.enabled', configValue: 'true', description: '是否开启通知', updateTime: '2026-04-17 10:00:00' }
])

const pagination = reactive({
  page: 1,
  size: 20,
  total: 5
})

const form = reactive({
  configKey: '',
  configValue: '',
  description: ''
})

const rules = {
  configKey: [{ required: true, message: '请输入配置键', trigger: 'blur' }],
  configValue: [{ required: true, message: '请输入配置值', trigger: 'blur' }]
}

const truncate = (text: string, length: number) => {
  return text.length > length ? text.substring(0, length) + '...' : text
}

const handlePageChange = (page: number, size: number) => {
  pagination.page = page
  pagination.size = size
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(form, { configKey: '', configValue: '', description: '' })
  dialogVisible.value = true
}

const handleEdit = (row: ConfigRecord) => {
  isEdit.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleDelete = (row: ConfigRecord) => {
  ElMessageBox.confirm(`确定要删除配置 "${row.configKey}" 吗？`, '提示', {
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
.config-management .table-toolbar {
  margin-bottom: var(--spacing-md);
}

.config-management .value-preview {
  color: var(--color-text-secondary);
}
</style>

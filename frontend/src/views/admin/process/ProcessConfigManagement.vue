<template>
  <div class="process-config-management">
    <PageTitle title="流程配置管理" description="管理离校流程配置，支持多批次、多学生类型的流程配置" />

    <!-- 搜索筛选 -->
    <SearchForm
      :fields="searchFields"
      @search="handleSearch"
      @reset="handleReset"
    />

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">流程配置总数</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card success">
          <div class="stat-value">{{ stats.active }}</div>
          <div class="stat-label">已启用</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card warning">
          <div class="stat-value">{{ stats.inactive }}</div>
          <div class="stat-label">已禁用</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card info">
          <div class="stat-value">{{ stats.templates }}</div>
          <div class="stat-label">模板数量</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 操作栏 -->
    <div class="table-toolbar">
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>新建流程
      </el-button>
      <el-button @click="handleImport">
        <el-icon><Upload /></el-icon>导入配置
      </el-button>
      <el-button @click="handleExport">
        <el-icon><Download /></el-icon>导出配置
      </el-button>
    </div>

    <!-- 流程列表 -->
    <DataTable
      :columns="columns"
      :data="tableData"
      :loading="loading"
      :pagination="pagination"
      selectable
      @selection-change="handleSelectionChange"
      @page-change="handlePageChange"
    >
      <template #name="{ row }">
        <div class="flow-name-cell">
          <span class="name">{{ row.name }}</span>
          <el-tag v-if="row.isDefault" type="success" size="small" effect="plain">默认</el-tag>
        </div>
      </template>

      <template #studentType="{ row }">
        <el-tag :type="row.studentType === 'undergraduate' ? 'primary' : 'success'">
          {{ row.studentType === 'undergraduate' ? '本科生' : '研究生' }}
        </el-tag>
      </template>

      <template #batch="{ row }">
        <span v-if="row.batchName">{{ row.batchName }}</span>
        <el-tag v-else type="info" size="small">所有批次</el-tag>
      </template>

      <template #nodes="{ row }">
        <el-tooltip placement="top">
          <template #content>
            <div class="nodes-tooltip">
              <div v-for="group in row.groups" :key="group.id" class="tooltip-group">
                <strong>{{ group.name }}:</strong>
                <span v-for="node in group.nodes" :key="node.id" class="tooltip-node">
                  {{ node.name }}
                </span>
              </div>
            </div>
          </template>
          <span class="nodes-count">{{ getTotalNodes(row) }} 个节点</span>
        </el-tooltip>
      </template>

      <template #status="{ row }">
        <el-switch
          v-model="row.status"
          :active-value="1"
          :inactive-value="0"
          @change="handleStatusChange(row)"
        />
      </template>

      <template #action="{ row }">
        <el-button link type="primary" @click="handleView(row)">查看</el-button>
        <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
        <el-dropdown @command="handleCommand($event, row)">
          <el-button link>
            更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="copy">复制配置</el-dropdown-item>
              <el-dropdown-item command="preview">预览流程</el-dropdown-item>
              <el-dropdown-item command="setDefault" v-if="!row.isDefault">设为默认</el-dropdown-item>
              <el-dropdown-item command="history">历史版本</el-dropdown-item>
              <el-dropdown-item divided command="delete" type="danger">删除</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </template>
    </DataTable>

    <!-- 新建/编辑弹窗 -->
    <ProcessConfigEditDialog
      v-model="editDialogVisible"
      :data="currentRow"
      @success="handleEditSuccess"
    />

    <!-- 预览弹窗 -->
    <ProcessPreviewDialog
      v-model="previewDialogVisible"
      :data="currentRow"
    />

    <!-- 导入弹窗 -->
    <el-dialog v-model="importDialogVisible" title="导入流程配置" width="500px">
      <el-upload
        drag
        action="#"
        :auto-upload="false"
        accept=".json"
      >
        <el-icon class="el-icon--upload"><Upload /></el-icon>
        <div class="el-upload__text">
          拖拽文件到此处或 <em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            请上传 JSON 格式的流程配置文件
          </div>
        </template>
      </el-upload>
      <template #footer>
        <el-button @click="importDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmImport">确定导入</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageTitle from '@/components/common/PageTitle.vue'
import SearchForm from '@/components/common/SearchForm.vue'
import DataTable from '@/components/common/DataTable.vue'
import ProcessConfigEditDialog from './components/ProcessConfigEditDialog.vue'
import ProcessPreviewDialog from './components/ProcessPreviewDialog.vue'

const loading = ref(false)
const editDialogVisible = ref(false)
const previewDialogVisible = ref(false)
const importDialogVisible = ref(false)
const currentRow = ref<any>(null)
const selectedRows = ref<any[]>([])

const searchFields = [
  { key: 'keyword', label: '关键字', type: 'input', placeholder: '流程名称' },
  { key: 'studentType', label: '学生类型', type: 'select', options: [
    { label: '本科生', value: 'undergraduate' },
    { label: '研究生', value: 'postgraduate' }
  ]},
  { key: 'batchId', label: '所属批次', type: 'select', options: [
    { label: '2026届毕业生', value: 1 },
    { label: '2025届毕业生', value: 2 }
  ]},
  { key: 'status', label: '状态', type: 'select', options: [
    { label: '已启用', value: 1 },
    { label: '已禁用', value: 0 }
  ]}
]

const stats = reactive({
  total: 5,
  active: 4,
  inactive: 1,
  templates: 3
})

const columns = [
  { key: 'name', title: '流程名称', slot: 'name', minWidth: 200 },
  { key: 'studentType', title: '学生类型', slot: 'studentType', width: 100 },
  { key: 'batch', title: '所属批次', slot: 'batch', width: 150 },
  { key: 'nodes', title: '节点数', slot: 'nodes', width: 100 },
  { key: 'updateTime', title: '更新时间', width: 150 },
  { key: 'status', title: '状态', slot: 'status', width: 80 },
  { key: 'action', title: '操作', slot: 'action', fixed: 'right', width: 200 }
]

const tableData = ref([
  {
    id: 1,
    name: '本科生离校流程',
    studentType: 'undergraduate',
    batchId: 1,
    batchName: '2026届毕业生',
    isDefault: true,
    status: 1,
    updateTime: '2026-04-17 10:00:00',
    groups: [
      {
        id: 'g1',
        name: '基本信息',
        nodes: [
          { id: 'n1', name: '信息确认', isRequired: true },
          { id: 'n2', name: '照片上传', isRequired: false }
        ]
      },
      {
        id: 'g2',
        name: '费用相关',
        nodes: [
          { id: 'n3', name: '学费清缴', isRequired: true },
          { id: 'n4', name: '住宿费', isRequired: true },
          { id: 'n5', name: '图书罚款', isRequired: true }
        ]
      }
    ]
  },
  {
    id: 2,
    name: '研究生离校流程',
    studentType: 'postgraduate',
    batchId: 1,
    batchName: '2026届毕业生',
    isDefault: false,
    status: 1,
    updateTime: '2026-04-17 09:30:00',
    groups: [
      {
        id: 'g1',
        name: '学业相关',
        nodes: [
          { id: 'n1', name: '论文提交', isRequired: true },
          { id: 'n2', name: '答辩通过', isRequired: true }
        ]
      }
    ]
  },
  {
    id: 3,
    name: '延期毕业流程',
    studentType: 'undergraduate',
    batchId: null,
    batchName: null,
    isDefault: false,
    status: 0,
    updateTime: '2026-04-16 15:00:00',
    groups: []
  }
])

const pagination = reactive({
  page: 1,
  size: 20,
  total: 3
})

const getTotalNodes = (row: any) => {
  return row.groups?.reduce((sum: number, group: any) => sum + (group.nodes?.length || 0), 0) || 0
}

const handleSearch = (values: any) => {
  console.log('搜索:', values)
}

const handleReset = () => {
  console.log('重置搜索')
}

const handlePageChange = (page: number, size: number) => {
  pagination.page = page
  pagination.size = size
}

const handleSelectionChange = (selection: any[]) => {
  selectedRows.value = selection
}

const handleCreate = () => {
  currentRow.value = null
  editDialogVisible.value = true
}

const handleView = (row: any) => {
  currentRow.value = row
  previewDialogVisible.value = true
}

const handleEdit = (row: any) => {
  currentRow.value = row
  editDialogVisible.value = true
}

const handleEditSuccess = () => {
  ElMessage.success('保存成功')
}

const handleStatusChange = (row: any) => {
  ElMessage.success(`流程已${row.status === 1 ? '启用' : '禁用'}`)
}

const handleCommand = (command: string, row: any) => {
  switch (command) {
    case 'copy':
      handleCopy(row)
      break
    case 'preview':
      currentRow.value = row
      previewDialogVisible.value = true
      break
    case 'setDefault':
      handleSetDefault(row)
      break
    case 'history':
      handleViewHistory(row)
      break
    case 'delete':
      handleDelete(row)
      break
  }
}

const handleCopy = (row: any) => {
  ElMessage.success('流程配置已复制')
}

const handleSetDefault = (row: any) => {
  tableData.value.forEach(item => item.isDefault = false)
  row.isDefault = true
  ElMessage.success('已设为默认流程')
}

const handleViewHistory = (row: any) => {
  ElMessage.info('查看历史版本')
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除流程"${row.name}"吗？`, '提示', { type: 'warning' })
    ElMessage.success('删除成功')
  } catch {
    // 取消
  }
}

const handleImport = () => {
  importDialogVisible.value = true
}

const confirmImport = () => {
  ElMessage.success('导入成功')
  importDialogVisible.value = false
}

const handleExport = () => {
  ElMessage.success('导出成功')
}
</script>

<style scoped lang="scss">
.process-config-management {
  .stat-row {
    margin-bottom: 20px;

    .stat-card {
      text-align: center;

      .stat-value {
        font-size: 28px;
        font-weight: bold;
        color: #409EFF;
      }

      .stat-label {
        font-size: 14px;
        color: #909399;
        margin-top: 8px;
      }

      &.success .stat-value { color: #67C23A; }
      &.warning .stat-value { color: #E6A23C; }
      &.info .stat-value { color: #909399; }
    }
  }

  .table-toolbar {
    margin-bottom: 16px;
  }

  .flow-name-cell {
    display: flex;
    align-items: center;
    gap: 8px;

    .name {
      font-weight: 500;
    }
  }

  .nodes-count {
    color: #409EFF;
    cursor: pointer;
  }
}

.nodes-tooltip {
  .tooltip-group {
    margin-bottom: 8px;

    strong {
      display: block;
      margin-bottom: 4px;
    }

    .tooltip-node {
      display: inline-block;
      margin-right: 8px;
      padding: 2px 8px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 4px;
      font-size: 12px;
    }
  }
}
</style>

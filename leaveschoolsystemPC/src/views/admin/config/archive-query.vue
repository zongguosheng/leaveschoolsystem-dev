<template>
  <div class="archive-query">
    <PageTitle title="归档数据查询" description="查询和下载历史批次数据" />

    <SearchForm
      :fields="searchFields"
      @search="handleSearch"
      @reset="handleReset"
    />

    <DataTable
      :columns="columns"
      :data="tableData"
      :loading="loading"
      :pagination="pagination"
      @page-change="handlePageChange"
    >
      <template #status="{ row }">
        <el-tag type="info">{{ row.status }}</el-tag>
      </template>

      <template #action="{ row }">
        <el-button link type="primary" @click="handleViewDetail(row)">查看详情</el-button>
        <el-button link type="primary" @click="handleDownload(row)">下载数据</el-button>
      </template>
    </DataTable>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="归档批次详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="批次名称">{{ currentBatch?.name }}</el-descriptions-item>
        <el-descriptions-item label="毕业年份">{{ currentBatch?.year }}</el-descriptions-item>
        <el-descriptions-item label="归档时间">{{ currentBatch?.archiveTime }}</el-descriptions-item>
        <el-descriptions-item label="学生人数">{{ currentBatch?.studentCount }}</el-descriptions-item>
        <el-descriptions-item label="完成人数">{{ currentBatch?.completedCount }}</el-descriptions-item>
        <el-descriptions-item label="完成率">{{ currentBatch?.completionRate }}%</el-descriptions-item>
      </el-descriptions>

      <h4 style="margin: var(--spacing-lg) 0 var(--spacing-md);">数据统计</h4>
      <el-row :gutter="16">
        <el-col :span="6">
          <el-statistic title="总人数" :value="currentBatch?.studentCount" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="已完成" :value="currentBatch?.completedCount" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="未完成" :value="currentBatch?.studentCount - currentBatch?.completedCount" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="完成率" :value="currentBatch?.completionRate" suffix="%" />
        </el-col>
      </el-row>

      <h4 style="margin: var(--spacing-lg) 0 var(--spacing-md);">可下载文件</h4>
      <el-table :data="fileList" border>
        <el-table-column prop="name" label="文件名" />
        <el-table-column prop="size" label="大小" width="120" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag>{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleDownloadFile(row)">下载</el-button>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import PageTitle from '@/components/common/page-title.vue'
import SearchForm from '@/components/common/search-form.vue'
import DataTable from '@/components/common/data-table.vue'

interface ArchiveBatch {
  id: number
  name: string
  year: string
  archiveTime: string
  studentCount: number
  completedCount: number
  completionRate: number
  status: string
}

interface FileItem {
  name: string
  size: string
  type: string
}

const loading = ref(false)
const detailVisible = ref(false)
const currentBatch = ref<ArchiveBatch | null>(null)

const searchFields = [
  { key: 'keyword', label: '关键字', type: 'input', placeholder: '批次名称' },
  { key: 'year', label: '年份', type: 'select', options: [
    { label: '2026', value: '2026' },
    { label: '2025', value: '2025' },
    { label: '2024', value: '2024' }
  ]},
  { key: 'archiveTime', label: '归档时间', type: 'daterange' }
]

const columns = [
  { key: 'name', title: '批次名称', minWidth: 200 },
  { key: 'year', title: '毕业年份', width: 100 },
  { key: 'archiveTime', title: '归档时间', width: 150 },
  { key: 'studentCount', title: '学生人数', width: 100 },
  { key: 'completedCount', title: '完成人数', width: 100 },
  { key: 'completionRate', title: '完成率', width: 100 },
  { key: 'status', title: '状态', slot: 'status', width: 100 },
  { key: 'action', title: '操作', slot: 'action', fixed: 'right', width: 180 }
]

const tableData = ref<ArchiveBatch[]>([
  { id: 1, name: '2025届毕业生离校', year: '2025', archiveTime: '2025-07-01 10:00:00', studentCount: 3200, completedCount: 3150, completionRate: 98.4, status: '已归档' },
  { id: 2, name: '2024届毕业生离校', year: '2024', archiveTime: '2024-07-01 10:00:00', studentCount: 2800, completedCount: 2795, completionRate: 99.8, status: '已归档' }
])

const pagination = reactive({
  page: 1,
  size: 20,
  total: 2
})

const fileList = ref<FileItem[]>([
  { name: '学生名单.xlsx', size: '2.5MB', type: 'Excel' },
  { name: '办理记录.xlsx', size: '15MB', type: 'Excel' },
  { name: '退寝记录.xlsx', size: '1.2MB', type: 'Excel' },
  { name: '统计报表.pdf', size: '3.8MB', type: 'PDF' }
])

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

const handleViewDetail = (row: ArchiveBatch) => {
  currentBatch.value = row
  detailVisible.value = true
}

const handleDownload = (row: ArchiveBatch) => {
  ElMessage.success(`开始下载: ${row.name}`)
}

const handleDownloadFile = (row: FileItem) => {
  ElMessage.success(`下载文件: ${row.name}`)
}
</script>

<style scoped>
.archive-query {
  /* Styles added as needed */
}
</style>

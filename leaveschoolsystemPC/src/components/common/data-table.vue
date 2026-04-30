<template>
  <div class="data-table">
    <el-table
      v-loading="loading"
      :data="data"
      :height="tableHeight"
      style="width: 100%"
      @selection-change="handleSelectionChange"
    >
      <el-table-column v-if="selectable" type="selection" width="50" fixed="left" />

      <template v-for="col in columns" :key="col.key">
        <el-table-column
          v-if="!col.slot"
          :prop="col.key"
          :label="col.title"
          :width="col.width"
          :min-width="col.minWidth"
          :fixed="col.fixed"
          :sortable="col.sortable"
        />
        <el-table-column
          v-else
          :label="col.title"
          :width="col.width"
          :min-width="col.minWidth"
          :fixed="col.fixed"
        >
          <template #default="{ row }">
            <slot :name="col.slot" :row="row" />
          </template>
        </el-table-column>
      </template>
    </el-table>

    <div v-if="showPagination" class="pagination-wrapper">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Column {
  key: string
  title: string
  width?: number | string
  minWidth?: number | string
  fixed?: 'left' | 'right'
  sortable?: boolean
  slot?: string
}

interface Pagination {
  page: number
  size: number
  total: number
}

interface Props {
  columns: Column[]
  data: Record<string, unknown>[]
  loading?: boolean
  pagination?: Pagination | null
  selectable?: boolean
  autoHeight?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  pagination: null,
  selectable: false,
  autoHeight: true
})

interface Emits {
  (e: 'page-change', page: number, size: number): void
  (e: 'selection-change', selection: Record<string, unknown>[]): void
}

const emit = defineEmits<Emits>()

const showPagination = computed(() => props.pagination !== null)

const tableHeight = computed(() => {
  if (!props.autoHeight) return undefined
  return `calc(100vh - var(--layout-table-height-offset))`
})

const currentPage = computed({
  get: () => props.pagination?.page || 1,
  set: (val: number) => emit('page-change', val, pageSize.value)
})

const pageSize = computed({
  get: () => props.pagination?.size || 20,
  set: (val: number) => emit('page-change', currentPage.value, val)
})

const total = computed(() => props.pagination?.total || 0)

const handleSizeChange = (size: number) => {
  emit('page-change', currentPage.value, size)
}

const handleCurrentChange = (page: number) => {
  emit('page-change', page, pageSize.value)
}

const handleSelectionChange = (selection: Record<string, unknown>[]) => {
  emit('selection-change', selection)
}
</script>

<style scoped>
.data-table .pagination-wrapper {
  justify-content: center;
  margin-top: var(--spacing-md);
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--bg-card);
  border-radius: var(--radius-medium);
}
</style>

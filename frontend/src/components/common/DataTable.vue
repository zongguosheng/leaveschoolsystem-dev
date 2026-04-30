<template>
  <div class="data-table">
    <el-table
      v-loading="loading"
      :data="data"
      border
      stripe
      style="width: 100%"
      @selection-change="handleSelectionChange"
    >
      <el-table-column v-if="selectable" type="selection" width="55" />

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
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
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

interface Props {
  columns: Column[]
  data: any[]
  loading?: boolean
  pagination?: {
    page: number
    size: number
    total: number
  } | null
  selectable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  pagination: null,
  selectable: false
})

const emit = defineEmits<{
  (e: 'page-change', page: number, size: number): void
  (e: 'selection-change', selection: any[]): void
}>()

const showPagination = computed(() => props.pagination !== null)

const currentPage = computed({
  get: () => props.pagination?.page || 1,
  set: (val) => emit('page-change', val, pageSize.value)
})

const pageSize = computed({
  get: () => props.pagination?.size || 10,
  set: (val) => emit('page-change', currentPage.value, val)
})

const total = computed(() => props.pagination?.total || 0)

const handleSizeChange = (size: number) => {
  emit('page-change', currentPage.value, size)
}

const handleCurrentChange = (page: number) => {
  emit('page-change', page, pageSize.value)
}

const handleSelectionChange = (selection: any[]) => {
  emit('selection-change', selection)
}
</script>

<style scoped lang="scss">
.data-table {
  .pagination-wrapper {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
  }
}
</style>

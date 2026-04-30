<template>
  <div class="filter-bar">
    <div class="filter-grid">
      <template v-for="field in fields" :key="field.key">
        <el-form-item v-if="field.type !== 'actions'" :label="field.label">
          <el-input
            v-if="field.type === 'input'"
            v-model="form[field.key]"
            :placeholder="field.placeholder || `请输入${field.label}`"
            clearable
          />
          <el-select
            v-else-if="field.type === 'select'"
            v-model="form[field.key]"
            :placeholder="field.placeholder || `请选择${field.label}`"
            clearable
            :filterable="field.options && field.options.length > 7"
          >
            <el-option
              v-for="opt in field.options"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
          <el-date-picker
            v-else-if="field.type === 'date'"
            v-model="form[field.key]"
            type="date"
            :placeholder="field.placeholder || '请选择日期'"
          />
          <el-date-picker
            v-else-if="field.type === 'daterange'"
            v-model="form[field.key]"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
      </template>
    </div>
    <div class="filter-buttons">
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'

interface FieldOption {
  label: string
  value: string | number
}

interface Field {
  key: string
  label: string
  type: 'input' | 'select' | 'date' | 'daterange' | 'actions'
  placeholder?: string
  options?: FieldOption[]
}

interface Props {
  fields: Field[]
  initialValues?: Record<string, unknown>
}

const props = defineProps<Props>()

interface Emits {
  (e: 'search', values: Record<string, unknown>): void
  (e: 'reset'): void
}

const emit = defineEmits<Emits>()

const form = reactive<Record<string, unknown>>({})

watch(() => props.initialValues, (val) => {
  if (val) {
    Object.assign(form, val)
  }
}, { immediate: true })

const handleSearch = () => {
  emit('search', { ...form })
}

const handleReset = () => {
  Object.keys(form).forEach(key => {
    form[key] = undefined
  })
  emit('reset')
}
</script>

<style scoped>
.filter-bar {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md);
}

.filter-grid .el-form-item {
  margin-bottom: 0;
}

.filter-grid :deep(.el-input),
.filter-grid :deep(.el-select) {
  height: var(--input-height);
}

.filter-buttons {
  border-top: 1px dashed var(--border-color);
  margin-top: var(--spacing-md);
  padding-top: var(--spacing-md);
  display: flex;
  justify-content: flex-end;
  gap: var(--button-gap);
}

.filter-buttons .el-button {
  width: var(--button-width);
  height: var(--button-height);
}
</style>

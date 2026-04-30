<template>
  <el-form :model="form" inline class="search-form">
    <template v-for="field in fields" :key="field.key">
      <el-form-item :label="field.label" v-if="field.type !== 'actions'">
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
          style="width: 160px"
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
          style="width: 160px"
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

    <el-form-item>
      <el-button type="primary" @click="handleSearch">
        <el-icon><Search /></el-icon>查询
      </el-button>
      <el-button @click="handleReset">重置</el-button>
    </el-form-item>
  </el-form>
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
  initialValues?: Record<string, any>
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'search', values: Record<string, any>): void
  (e: 'reset'): void
}>()

const form = reactive<Record<string, any>>({})

// 初始化表单值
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

<style scoped lang="scss">
.search-form {
  padding: 16px;
  background: #fff;
  border-radius: 4px;
  margin-bottom: 16px;
}
</style>

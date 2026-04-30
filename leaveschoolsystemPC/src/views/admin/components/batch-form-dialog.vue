<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑批次' : '新建批次'"
    width="600px"
    destroy-on-close
    @closed="handleClosed"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
    >
      <el-form-item label="批次名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入批次名称" />
      </el-form-item>
      <el-form-item label="届别" prop="year">
        <el-input-number v-model="form.year" :min="2020" :max="2100" />
      </el-form-item>
      <el-form-item label="开始时间" prop="startTime">
        <el-date-picker
          v-model="form.startTime"
          type="datetime"
          placeholder="选择开始时间"
          format="YYYY-MM-DD HH:mm"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>
      <el-form-item label="结束时间" prop="endTime">
        <el-date-picker
          v-model="form.endTime"
          type="datetime"
          placeholder="选择结束时间"
          format="YYYY-MM-DD HH:mm"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>
      <el-form-item label="批次说明" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          placeholder="请输入批次说明"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'

interface BatchData {
  id?: number
  name?: string
  year?: number
  startTime?: string
  endTime?: string
  description?: string
}

interface Props {
  visible: boolean
  isEdit?: boolean
  batchData?: BatchData
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  isEdit: false,
  batchData: () => ({})
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
  success: []
}>()

const visible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val)
})

const formRef = ref<FormInstance>()
const submitting = ref(false)

const form = reactive({
  id: null as number | null,
  name: '',
  year: new Date().getFullYear(),
  startTime: '',
  endTime: '',
  description: ''
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入批次名称', trigger: 'blur' }],
  year: [{ required: true, message: '请选择届别', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

const resetForm = () => {
  form.id = null
  form.name = ''
  form.year = new Date().getFullYear()
  form.startTime = ''
  form.endTime = ''
  form.description = ''
}

watch(() => props.batchData, (val) => {
  if (val && props.isEdit) {
    form.id = val.id
    form.name = val.name
    form.year = val.year
    form.startTime = val.startTime
    form.endTime = val.endTime
    form.description = val.description || ''
  } else {
    resetForm()
  }
}, { immediate: true })

const handleClosed = () => {
  resetForm()
  formRef.value?.clearValidate()
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500))
      ElMessage.success(props.isEdit ? '编辑成功' : '创建成功')
      emit('success')
      visible.value = false
    } finally {
      submitting.value = false
    }
  })
}
</script>

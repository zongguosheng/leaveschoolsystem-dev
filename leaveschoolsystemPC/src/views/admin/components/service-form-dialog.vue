<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑服务' : '添加服务'"
    width="500px"
    destroy-on-close
    @closed="handleClosed"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
    >
      <el-form-item label="服务名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入服务名称" />
      </el-form-item>
      <el-form-item label="图标" prop="icon">
        <el-select v-model="form.icon" placeholder="选择图标" style="width: 100%">
          <el-option label="工具" value="Tools" />
          <el-option label="急救" value="FirstAidKit" />
          <el-option label="文档" value="Document" />
          <el-option label="设置" value="Setting" />
          <el-option label="用户" value="User" />
          <el-option label="首页" value="HomeFilled" />
        </el-select>
      </el-form-item>
      <el-form-item label="链接地址" prop="url">
        <el-input v-model="form.url" placeholder="请输入链接地址" />
      </el-form-item>
      <el-form-item label="排序" prop="sort">
        <el-input-number v-model="form.sort" :min="1" :max="100" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="form.status">
          <el-radio :label="1">启用</el-radio>
          <el-radio :label="0">禁用</el-radio>
        </el-radio-group>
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

interface ServiceData {
  id?: number
  name?: string
  icon?: string
  url?: string
  sort?: number
  status?: number
}

interface Props {
  visible: boolean
  isEdit?: boolean
  serviceData?: ServiceData
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  isEdit: false,
  serviceData: () => ({})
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
  icon: 'Tools',
  url: '',
  sort: 1,
  status: 1
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入服务名称', trigger: 'blur' }],
  icon: [{ required: true, message: '请选择图标', trigger: 'change' }],
  url: [{ required: true, message: '请输入链接地址', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const resetForm = () => {
  form.id = null
  form.name = ''
  form.icon = 'Tools'
  form.url = ''
  form.sort = 1
  form.status = 1
}

watch(() => props.serviceData, (val) => {
  if (val && props.isEdit) {
    form.id = val.id
    form.name = val.name
    form.icon = val.icon
    form.url = val.url
    form.sort = val.sort
    form.status = val.status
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
      await new Promise(resolve => setTimeout(resolve, 500))
      ElMessage.success(props.isEdit ? '编辑成功' : '添加成功')
      emit('success')
      visible.value = false
    } finally {
      submitting.value = false
    }
  })
}
</script>

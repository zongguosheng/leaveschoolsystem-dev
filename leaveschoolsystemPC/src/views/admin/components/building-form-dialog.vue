<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑楼栋' : '新建楼栋'"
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
      <el-form-item label="楼栋名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入楼栋名称，如：A栋" />
      </el-form-item>
      <el-form-item label="楼层数" prop="floors">
        <el-input-number v-model="form.floors" :min="1" :max="30" />
      </el-form-item>
      <el-form-item label="房间数" prop="rooms">
        <el-input-number v-model="form.rooms" :min="1" :max="500" />
      </el-form-item>
      <el-form-item label="床位总数" prop="beds">
        <el-input-number v-model="form.beds" :min="1" :max="2000" />
      </el-form-item>
      <el-form-item label="楼栋类型" prop="type">
        <el-radio-group v-model="form.type">
          <el-radio value="male">男生宿舍</el-radio>
          <el-radio value="female">女生宿舍</el-radio>
          <el-radio value="mixed">混合宿舍</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="form.remark"
          type="textarea"
          :rows="2"
          placeholder="请输入备注"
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

interface BuildingData {
  id?: number
  name?: string
  floors?: number
  rooms?: number
  beds?: number
  type?: string
  remark?: string
}

interface Props {
  visible: boolean
  isEdit?: boolean
  buildingData?: BuildingData
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  isEdit: false,
  buildingData: () => ({})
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
  floors: 6,
  rooms: 100,
  beds: 400,
  type: 'male',
  remark: ''
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入楼栋名称', trigger: 'blur' }],
  floors: [{ required: true, message: '请输入楼层数', trigger: 'change' }],
  rooms: [{ required: true, message: '请输入房间数', trigger: 'change' }],
  beds: [{ required: true, message: '请输入床位总数', trigger: 'change' }],
  type: [{ required: true, message: '请选择楼栋类型', trigger: 'change' }]
}

const resetForm = () => {
  form.id = null
  form.name = ''
  form.floors = 6
  form.rooms = 100
  form.beds = 400
  form.type = 'male'
  form.remark = ''
}

watch(() => props.buildingData, (val) => {
  if (val && props.isEdit) {
    form.id = val.id
    form.name = val.name
    form.floors = val.floors
    form.rooms = val.rooms
    form.beds = val.beds
    form.type = val.type
    form.remark = val.remark || ''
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
      ElMessage.success(props.isEdit ? '编辑成功' : '创建成功')
      emit('success')
      visible.value = false
    } finally {
      submitting.value = false
    }
  })
}
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑学生' : '批量添加学生'"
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
      <template v-if="isEdit">
        <el-form-item label="学号" prop="studentNo">
          <el-input v-model="form.studentNo" placeholder="请输入学号" disabled />
        </el-form-item>
        <el-form-item label="姓名" prop="studentName">
          <el-input v-model="form.studentName" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="form.gender">
            <el-radio :label="1">男</el-radio>
            <el-radio :label="0">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="院系" prop="department">
          <el-input v-model="form.department" placeholder="请输入院系" />
        </el-form-item>
        <el-form-item label="专业" prop="major">
          <el-input v-model="form.major" placeholder="请输入专业" />
        </el-form-item>
        <el-form-item label="班级" prop="className">
          <el-input v-model="form.className" placeholder="请输入班级" />
        </el-form-item>
        <el-form-item label="楼栋" prop="buildingId">
          <el-select v-model="form.buildingId" placeholder="选择楼栋" style="width: 100%">
            <el-option label="A栋" :value="1" />
            <el-option label="B栋" :value="2" />
            <el-option label="C栋" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="房间号" prop="roomNo">
          <el-input v-model="form.roomNo" placeholder="请输入房间号" />
        </el-form-item>
        <el-form-item label="床位" prop="bedNo">
          <el-input v-model="form.bedNo" placeholder="请输入床位号" />
        </el-form-item>
        <el-form-item label="免退寝" prop="isExempt">
          <el-switch v-model="form.isExempt" :active-value="1" :inactive-value="0" />
          <span class="form-tip">开启后该学生无需办理退寝</span>
        </el-form-item>
      </template>

      <template v-else>
        <el-form-item label="添加方式">
          <el-radio-group v-model="form.addMode">
            <el-radio :label="1">单个添加</el-radio>
            <el-radio :label="2">批量添加</el-radio>
          </el-radio-group>
        </el-form-item>

        <template v-if="form.addMode === 1">
          <el-form-item label="学号" prop="studentNo">
            <el-input v-model="form.studentNo" placeholder="请输入学号" />
          </el-form-item>
          <el-form-item label="姓名" prop="studentName">
            <el-input v-model="form.studentName" placeholder="请输入姓名" />
          </el-form-item>
        </template>

        <template v-else>
          <el-form-item label="学号范围" prop="studentRange">
            <el-input
              v-model="form.studentRange"
              type="textarea"
              :rows="4"
              placeholder="请输入学号范围，每行一个学号，或输入范围如：2022010001-2022010100"
            />
          </el-form-item>
        </template>

        <el-form-item label="楼栋" prop="buildingId">
          <el-select v-model="form.buildingId" placeholder="选择楼栋" style="width: 100%">
            <el-option label="A栋" :value="1" />
            <el-option label="B栋" :value="2" />
            <el-option label="C栋" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="房间号" prop="roomNo">
          <el-input v-model="form.roomNo" placeholder="请输入房间号，批量添加时可留空自动分配" />
        </el-form-item>
      </template>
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

interface StudentData {
  id?: number
  studentNo?: string
  studentName?: string
  gender?: number
  department?: string
  major?: string
  className?: string
  buildingId?: number
  roomNo?: string
  bedNo?: string
  isExempt?: number
}

interface Props {
  visible: boolean
  isEdit?: boolean
  studentData?: StudentData
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  isEdit: false,
  studentData: () => ({})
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
  addMode: 1,
  studentNo: '',
  studentName: '',
  gender: 1,
  department: '',
  major: '',
  className: '',
  buildingId: null as number | null,
  roomNo: '',
  bedNo: '',
  isExempt: 0,
  studentRange: ''
})

const rules: FormRules = {
  studentNo: [{ required: true, message: '请输入学号', trigger: 'blur' }],
  studentName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  buildingId: [{ required: true, message: '请选择楼栋', trigger: 'change' }]
}

const resetForm = () => {
  form.id = null
  form.addMode = 1
  form.studentNo = ''
  form.studentName = ''
  form.gender = 1
  form.department = ''
  form.major = ''
  form.className = ''
  form.buildingId = null
  form.roomNo = ''
  form.bedNo = ''
  form.isExempt = 0
  form.studentRange = ''
}

watch(() => props.studentData, (val) => {
  if (val && props.isEdit) {
    form.id = val.id
    form.studentNo = val.studentNo
    form.studentName = val.studentName
    form.gender = val.gender
    form.department = val.department
    form.major = val.major
    form.className = val.className
    form.buildingId = val.buildingId
    form.roomNo = val.roomNo
    form.bedNo = val.bedNo
    form.isExempt = val.isExempt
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

<style scoped>
.form-tip {
  margin-left: var(--spacing-sm);
  color: var(--color-text-tertiary);
  font-size: var(--font-size-xs);
}
</style>

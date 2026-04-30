<template>
  <el-dialog
    v-model="visible"
    title="添加延迟离校学生"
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
      <el-form-item label="学生" prop="studentNo">
        <el-select-v2
          v-model="form.studentNo"
          :options="studentOptions"
          placeholder="选择学生"
          filterable
          remote
          :remote-method="searchStudents"
          :loading="searching"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="延迟原因" prop="delayReason">
        <el-select v-model="form.delayReason" placeholder="选择延迟原因" style="width: 100%">
          <el-option label="科研项目延期" value="科研项目延期" />
          <el-option label="实习延期" value="实习延期" />
          <el-option label="毕业论文延期" value="毕业论文延期" />
          <el-option label="其他" value="其他" />
        </el-select>
      </el-form-item>
      <el-form-item v-if="form.delayReason === '其他'" label="具体原因" prop="customReason">
        <el-input
          v-model="form.customReason"
          type="textarea"
          :rows="2"
          placeholder="请输入具体原因"
        />
      </el-form-item>
      <el-form-item label="延迟至" prop="delayEndDate">
        <el-date-picker
          v-model="form.delayEndDate"
          type="date"
          placeholder="选择延迟截止日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          style="width: 100%"
        />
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
import { ref, reactive, computed } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'

interface Props {
  visible: boolean
}

const props = withDefaults(defineProps<Props>(), {
  visible: false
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
const searching = ref(false)

const studentOptions = ref([
  { label: '2022010001 - 张三', value: '2022010001' },
  { label: '2022010002 - 李四', value: '2022010002' },
  { label: '2022010003 - 王五', value: '2022010003' }
])

const form = reactive({
  studentNo: '',
  delayReason: '',
  customReason: '',
  delayEndDate: '',
  remark: ''
})

const rules: FormRules = {
  studentNo: [{ required: true, message: '请选择学生', trigger: 'change' }],
  delayReason: [{ required: true, message: '请选择延迟原因', trigger: 'change' }],
  delayEndDate: [{ required: true, message: '请选择延迟截止日期', trigger: 'change' }]
}

const searchStudents = (query: string) => {
  if (!query) return
  searching.value = true
  setTimeout(() => {
    searching.value = false
    // 模拟搜索结果
  }, 300)
}

const resetForm = () => {
  form.studentNo = ''
  form.delayReason = ''
  form.customReason = ''
  form.delayEndDate = ''
  form.remark = ''
}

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
      ElMessage.success('添加成功')
      emit('success')
      visible.value = false
    } finally {
      submitting.value = false
    }
  })
}
</script>

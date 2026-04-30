<template>
  <el-dialog
    v-model="visible"
    title="批量添加学生"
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
      <el-form-item label="添加方式" prop="addMode">
        <el-radio-group v-model="form.addMode">
          <el-radio label="manual">手动输入</el-radio>
          <el-radio label="range">学号范围</el-radio>
        </el-radio-group>
      </el-form-item>

      <template v-if="form.addMode === 'manual'">
        <el-form-item label="学号列表" prop="studentNos">
          <el-input
            v-model="form.studentNos"
            type="textarea"
            :rows="6"
            placeholder="请输入学号，每行一个，例如：&#10;2022010001&#10;2022010002&#10;2022010003"
          />
          <div class="form-tip">共 {{ studentCount }} 个学号</div>
        </el-form-item>
      </template>

      <template v-else>
        <el-form-item label="起始学号" prop="startNo">
          <el-input v-model="form.startNo" placeholder="请输入起始学号，如：2022010001" />
        </el-form-item>
        <el-form-item label="结束学号" prop="endNo">
          <el-input v-model="form.endNo" placeholder="请输入结束学号，如：2022010100" />
        </el-form-item>
        <el-form-item v-if="rangeCount > 0">
          <el-alert type="info" :closable="false">
            将添加 {{ rangeCount }} 名学生
          </el-alert>
        </el-form-item>
      </template>

      <el-divider />

      <el-form-item label="默认楼栋" prop="buildingId">
        <el-select v-model="form.buildingId" placeholder="选择楼栋" style="width: 100%">
          <el-option label="A栋" :value="1" />
          <el-option label="B栋" :value="2" />
          <el-option label="C栋" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="自动分配">
        <el-checkbox-group v-model="form.autoAssign">
          <el-checkbox label="room">自动分配房间</el-checkbox>
          <el-checkbox label="bed">自动分配床位</el-checkbox>
        </el-checkbox-group>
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

const form = reactive({
  addMode: 'manual',
  studentNos: '',
  startNo: '',
  endNo: '',
  buildingId: null as number | null,
  autoAssign: [] as string[]
})

const studentCount = computed(() => {
  if (!form.studentNos.trim()) return 0
  return form.studentNos.split(/\n/).filter(no => no.trim()).length
})

const rangeCount = computed(() => {
  if (!form.startNo || !form.endNo) return 0
  const start = parseInt(form.startNo)
  const end = parseInt(form.endNo)
  if (isNaN(start) || isNaN(end) || end < start) return 0
  return end - start + 1
})

const rules: FormRules = {
  addMode: [{ required: true, message: '请选择添加方式', trigger: 'change' }],
  studentNos: [
    {
      required: true,
      message: '请输入学号列表',
      trigger: 'blur',
      validator: () => form.addMode === 'manual' ? !!form.studentNos.trim() : true
    }
  ],
  startNo: [
    {
      required: true,
      message: '请输入起始学号',
      trigger: 'blur',
      validator: () => form.addMode === 'range' ? !!form.startNo.trim() : true
    }
  ],
  endNo: [
    {
      required: true,
      message: '请输入结束学号',
      trigger: 'blur',
      validator: () => form.addMode === 'range' ? !!form.endNo.trim() : true
    }
  ],
  buildingId: [{ required: true, message: '请选择楼栋', trigger: 'change' }]
}

const resetForm = () => {
  form.addMode = 'manual'
  form.studentNos = ''
  form.startNo = ''
  form.endNo = ''
  form.buildingId = null
  form.autoAssign = []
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
      await new Promise(resolve => setTimeout(resolve, 800))
      ElMessage.success('批量添加成功')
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
  margin-top: var(--spacing-sm);
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
}
</style>

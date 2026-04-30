<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑房间' : '新建房间'"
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
      <el-form-item label="所属楼栋" prop="buildingId">
        <el-select v-model="form.buildingId" placeholder="选择楼栋" style="width: 100%">
          <el-option label="A栋" :value="1" />
          <el-option label="B栋" :value="2" />
          <el-option label="C栋" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="楼层" prop="floor">
        <el-select v-model="form.floor" placeholder="选择楼层" style="width: 100%">
          <el-option v-for="f in 10" :key="f" :label="`${f}层`" :value="f" />
        </el-select>
      </el-form-item>
      <el-form-item label="房间号" prop="roomNo">
        <el-input v-model="form.roomNo" placeholder="请输入房间号，如：101" />
      </el-form-item>
      <el-form-item label="房间类型" prop="roomType">
        <el-select v-model="form.roomType" placeholder="选择房间类型" style="width: 100%">
          <el-option label="普通宿舍" value="normal" />
          <el-option label="特殊宿舍" value="special" />
        </el-select>
      </el-form-item>
      <el-form-item label="容量" prop="capacity">
        <el-input-number v-model="form.capacity" :min="1" :max="8" />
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

interface RoomData {
  id?: number
  buildingId?: number
  floor?: number
  roomNo?: string
  roomType?: string
  capacity?: number
  remark?: string
}

interface Props {
  visible: boolean
  isEdit?: boolean
  roomData?: RoomData
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  isEdit: false,
  roomData: () => ({})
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
  buildingId: null as number | null,
  floor: null as number | null,
  roomNo: '',
  roomType: 'normal',
  capacity: 4,
  remark: ''
})

const rules: FormRules = {
  buildingId: [{ required: true, message: '请选择所属楼栋', trigger: 'change' }],
  floor: [{ required: true, message: '请选择楼层', trigger: 'change' }],
  roomNo: [{ required: true, message: '请输入房间号', trigger: 'blur' }],
  roomType: [{ required: true, message: '请选择房间类型', trigger: 'change' }],
  capacity: [{ required: true, message: '请输入容量', trigger: 'change' }]
}

const resetForm = () => {
  form.id = null
  form.buildingId = null
  form.floor = null
  form.roomNo = ''
  form.roomType = 'normal'
  form.capacity = 4
  form.remark = ''
}

watch(() => props.roomData, (val) => {
  if (val && props.isEdit) {
    form.id = val.id
    form.buildingId = val.buildingId
    form.floor = val.floor
    form.roomNo = val.roomNo
    form.roomType = val.roomType
    form.capacity = val.capacity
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

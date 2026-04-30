<template>
  <el-dialog
    v-model="visible"
    title="最终离校确认"
    width="500px"
    destroy-on-close
  >
    <div v-if="studentData" class="checkout-info">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="学号">{{ studentData.studentNo }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ studentData.studentName }}</el-descriptions-item>
        <el-descriptions-item label="院系">{{ studentData.department }}</el-descriptions-item>
        <el-descriptions-item label="楼栋">{{ studentData.buildingName }}</el-descriptions-item>
        <el-descriptions-item label="房间号">{{ studentData.roomNo }}</el-descriptions-item>
        <el-descriptions-item label="床位">{{ studentData.bedNo }}</el-descriptions-item>
        <el-descriptions-item label="延迟原因">{{ studentData.delayReason }}</el-descriptions-item>
        <el-descriptions-item label="延迟至">{{ studentData.delayEndDate }}</el-descriptions-item>
      </el-descriptions>

      <el-divider />

      <el-form :model="form" label-width="100px">
        <el-form-item label="检查项">
          <el-checkbox-group v-model="form.checkItems">
            <el-checkbox label="门窗完好">门窗完好</el-checkbox>
            <el-checkbox label="水电正常">水电正常</el-checkbox>
            <el-checkbox label="钥匙归还">钥匙归还</el-checkbox>
            <el-checkbox label="家具完好">家具完好</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="问题描述">
          <el-input
            v-model="form.problemDesc"
            type="textarea"
            :rows="2"
            placeholder="如有问题请描述"
          />
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">确认离校</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'

interface StudentCheckData {
  studentNo?: string
  studentName?: string
  department?: string
  buildingName?: string
  roomNo?: string
  bedNo?: string
  delayReason?: string
  delayEndDate?: string
}

interface Props {
  visible: boolean
  studentData?: StudentCheckData
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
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

const submitting = ref(false)

const form = reactive({
  checkItems: [] as string[],
  problemDesc: ''
})

const handleSubmit = async () => {
  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('最终离校确认成功')
    emit('success')
    visible.value = false
    form.checkItems = []
    form.problemDesc = ''
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.checkout-info :deep(.el-descriptions) {
  margin-bottom: var(--spacing-lg);
}
</style>

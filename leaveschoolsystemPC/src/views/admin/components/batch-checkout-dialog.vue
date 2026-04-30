<template>
  <el-dialog
    v-model="visible"
    title="统一退寝"
    width="500px"
    destroy-on-close
  >
    <div v-if="roomData" class="batch-checkout">
      <el-alert
        type="info"
        :closable="false"
        show-icon
      >
        <template #default>
          <div>
            <strong>{{ roomData.buildingName }} {{ roomData.roomNo }}</strong>
            <span> 共 {{ roomData.currentCount }} 人，已退寝 {{ roomData.checkoutCount }} 人</span>
          </div>
        </template>
      </el-alert>

      <div v-if="pendingStudents.length" class="pending-list">
        <h4>待退寝学生</h4>
        <el-table :data="pendingStudents" style="width: 100%">
          <el-table-column prop="bedNo" label="床位" width="80" />
          <el-table-column prop="studentNo" label="学号" width="120" />
          <el-table-column prop="studentName" label="姓名" />
        </el-table>
      </div>
      <div v-else class="all-checked">
        <el-empty description="该房间所有学生已退寝" />
      </div>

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
      <el-button
        type="primary"
        :loading="submitting"
        :disabled="!pendingStudents.length"
        @click="handleSubmit"
      >
        确认统一退寝
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'

interface RoomStudent {
  bedNo: string
  studentNo: string
  studentName: string
  checkoutStatus: number
}

interface RoomCheckData {
  buildingName?: string
  roomNo?: string
  currentCount?: number
  checkoutCount?: number
  students?: RoomStudent[]
}

interface Props {
  visible: boolean
  roomData?: RoomCheckData
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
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

const submitting = ref(false)

const form = reactive({
  checkItems: [] as string[],
  problemDesc: ''
})

const pendingStudents = computed(() => {
  if (!props.roomData?.students) return []
  return props.roomData.students.filter((s: RoomStudent) => s.checkoutStatus === 0)
})

const handleSubmit = async () => {
  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('统一退寝成功')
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
.batch-checkout .pending-list {
  margin-top: var(--spacing-lg);
}

.batch-checkout .pending-list h4 {
  margin: 0 0 var(--spacing-sm) 0;
  font-size: var(--font-size-sm);
  font-weight: 500;
}

.batch-checkout .all-checked {
  margin-top: var(--spacing-lg);
}
</style>

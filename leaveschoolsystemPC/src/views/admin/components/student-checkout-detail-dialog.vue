<template>
  <el-dialog
    v-model="visible"
    title="学生退寝详情"
    width="600px"
    destroy-on-close
  >
    <div v-if="studentData" class="student-detail">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="学号">{{ studentData.studentNo }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ studentData.studentName }}</el-descriptions-item>
        <el-descriptions-item label="性别">
          {{ studentData.gender === 1 ? '男' : '女' }}
        </el-descriptions-item>
        <el-descriptions-item label="院系">{{ studentData.department }}</el-descriptions-item>
        <el-descriptions-item label="班级">{{ studentData.className }}</el-descriptions-item>
        <el-descriptions-item label="楼栋">{{ studentData.buildingName }}</el-descriptions-item>
        <el-descriptions-item label="房间号">{{ studentData.roomNo }}</el-descriptions-item>
        <el-descriptions-item label="床位">{{ studentData.bedNo }}</el-descriptions-item>
      </el-descriptions>

      <el-divider />

      <el-descriptions :column="1" border>
        <el-descriptions-item label="退寝状态">
          <el-tag :type="getCheckoutStatusType(studentData.checkoutStatus)">
            {{ getCheckoutStatusText(studentData.checkoutStatus) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item v-if="studentData.checkoutTime" label="退寝时间">
          {{ studentData.checkoutTime }}
        </el-descriptions-item>
        <el-descriptions-item v-if="studentData.checkoutByName" label="办理人">
          {{ studentData.checkoutByName }}
        </el-descriptions-item>
        <el-descriptions-item v-if="studentData.checkItems?.length" label="检查项">
          <el-tag
            v-for="item in studentData.checkItems"
            :key="item"
            size="small"
            class="check-item-tag"
          >
            {{ item }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item v-if="studentData.problemDesc" label="问题描述">
          {{ studentData.problemDesc }}
        </el-descriptions-item>
        <el-descriptions-item v-if="studentData.isDelay" label="延迟离校">
          <el-tag type="info">是</el-tag>
          <div v-if="studentData.delayReason" class="delay-reason">
            原因：{{ studentData.delayReason }}
          </div>
        </el-descriptions-item>
      </el-descriptions>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface StudentCheckoutData {
  studentNo?: string
  studentName?: string
  gender?: number
  department?: string
  className?: string
  buildingName?: string
  roomNo?: string
  bedNo?: string
  checkoutStatus?: number
  checkoutTime?: string
  checkoutByName?: string
  checkItems?: string[]
  problemDesc?: string
  isDelay?: boolean
  delayReason?: string
}

interface Props {
  visible: boolean
  studentData?: StudentCheckoutData
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  studentData: () => ({})
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const visible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val)
})

const getCheckoutStatusType = (status: number) => {
  const map: Record<number, string> = { 0: 'warning', 1: 'success', 2: 'info' }
  return map[status] || 'info'
}

const getCheckoutStatusText = (status: number) => {
  const map: Record<number, string> = { 0: '未退寝', 1: '已退寝', 2: '延迟离校' }
  return map[status] || '未知'
}
</script>

<style scoped>
.student-detail .check-item-tag {
  margin-right: var(--spacing-sm);
  margin-bottom: var(--spacing-xs);
}

.student-detail .delay-reason {
  margin-top: var(--spacing-sm);
  color: var(--color-text-secondary);
}
</style>

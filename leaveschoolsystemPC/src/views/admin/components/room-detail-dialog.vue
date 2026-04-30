<template>
  <el-dialog
    v-model="visible"
    title="房间详情"
    width="700px"
    destroy-on-close
  >
    <div v-if="roomData" class="room-detail">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="楼栋">{{ roomData.buildingName }}</el-descriptions-item>
        <el-descriptions-item label="房间号">{{ roomData.roomNo }}</el-descriptions-item>
        <el-descriptions-item label="楼层">{{ roomData.floor }}层</el-descriptions-item>
        <el-descriptions-item label="类型">
          <el-tag :type="roomData.roomType === 'normal' ? '' : 'warning'">
            {{ roomData.roomType === 'normal' ? '普通' : '特殊' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="容量">{{ roomData.capacity }}人</el-descriptions-item>
        <el-descriptions-item label="当前人数">{{ roomData.currentCount }}人</el-descriptions-item>
        <el-descriptions-item label="已退寝">{{ roomData.checkoutCount }}人</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(roomData.status)">
            {{ getStatusText(roomData.status) }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <el-divider />

      <h4>入住学生</h4>
      <el-table v-if="roomData.students?.length" :data="roomData.students" style="width: 100%">
        <el-table-column prop="bedNo" label="床位" width="80" />
        <el-table-column prop="studentNo" label="学号" width="120" />
        <el-table-column prop="studentName" label="姓名" width="100" />
        <el-table-column prop="checkoutStatus" label="退寝状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.checkoutStatus === 1 ? 'success' : 'warning'" size="small">
              {{ row.checkoutStatus === 1 ? '已退寝' : '未退寝' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-else description="暂无入住学生" />
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface RoomStudent {
  bedNo: string
  studentNo: string
  studentName: string
  checkoutStatus: number
}

interface RoomDetailData {
  buildingName?: string
  roomNo?: string
  floor?: number
  roomType?: string
  capacity?: number
  currentCount?: number
  checkoutCount?: number
  status?: number
  students?: RoomStudent[]
}

interface Props {
  visible: boolean
  roomData?: RoomDetailData
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  roomData: () => ({})
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const visible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val)
})

const getStatusType = (status: number) => {
  const map: Record<number, string> = { 0: 'warning', 1: 'success', 2: 'info' }
  return map[status] || 'info'
}

const getStatusText = (status: number) => {
  const map: Record<number, string> = { 0: '未退完', 1: '已退完', 2: '空置' }
  return map[status] || '未知'
}
</script>

<style scoped>
.room-detail h4 {
  margin: 0 0 var(--spacing-md) 0;
  font-size: var(--font-size-base);
  font-weight: 500;
}
</style>

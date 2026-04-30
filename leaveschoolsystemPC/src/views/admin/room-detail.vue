<template>
  <div class="room-detail">
    <!-- 页面标题 -->
    <div class="page-header">
      <h3 class="page-title">{{ roomInfo.roomNo }} - 寝室详情</h3>
      <span class="back-link" @click="$router.back()">← 返回列表</span>
    </div>

    <!-- 详情卡片 -->
    <div class="detail-card">
      <!-- 基本信息 -->
      <div class="detail-group">
        <div class="group-title">
          <span class="group-title__bar"></span>
          <span class="group-title__text">基本信息</span>
        </div>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">房间号</span>
            <span class="detail-value">{{ roomInfo.roomNo }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">楼栋</span>
            <span class="detail-value">{{ roomInfo.buildingName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">楼层</span>
            <span class="detail-value">{{ roomInfo.floor }}层</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">类型</span>
            <span class="detail-value">{{ roomInfo.type }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">床位数</span>
            <span class="detail-value">{{ roomInfo.bedCount }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">已入住</span>
            <span class="detail-value">{{ roomInfo.occupiedCount }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">状态</span>
            <span class="detail-value">
              <el-tag :type="getStatusType(roomInfo.status)">
                {{ getStatusText(roomInfo.status) }}
              </el-tag>
            </span>
          </div>
        </div>
      </div>

      <!-- 入住学生 -->
      <div class="detail-group">
        <div class="group-title">
          <span class="group-title__bar"></span>
          <span class="group-title__text">入住学生</span>
        </div>
        <el-table :data="studentList" :border="false" :stripe="false" style="width: 100%">
          <el-table-column type="index" width="60" />
          <el-table-column prop="studentNo" label="学号" width="120" />
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="gender" label="性别" width="80" />
          <el-table-column prop="college" label="学院" min-width="150" />
          <el-table-column prop="major" label="专业" min-width="150" />
          <el-table-column prop="phone" label="联系电话" width="150">
            <template #default="{ row }">
              {{ maskPhone(row.phone) }}
            </template>
          </el-table-column>
          <el-table-column prop="bedNo" label="床位号" width="100" />
        </el-table>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="detail-actions">
      <el-button type="primary" @click="handleEdit">编辑</el-button>
      <el-button @click="$router.back()">返回</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

interface RoomInfo {
  id: number
  roomNo: string
  buildingName: string
  floor: number
  type: string
  bedCount: number
  occupiedCount: number
  status: number
}

interface StudentInfo {
  studentNo: string
  name: string
  gender: string
  college: string
  major: string
  phone: string
  bedNo: string
}

const route = useRoute()
const roomId = Number(route.params.id)

const roomInfo = ref<RoomInfo>({
  id: roomId,
  roomNo: '101',
  buildingName: 'A栋',
  floor: 1,
  type: '四人间',
  bedCount: 4,
  occupiedCount: 3,
  status: 0
})

const studentList = ref<StudentInfo[]>([
  { studentNo: '2021001', name: '张三', gender: '男', college: '计算机学院', major: '软件工程', phone: '13800138001', bedNo: '1号床' },
  { studentNo: '2021002', name: '李四', gender: '男', college: '计算机学院', major: '软件工程', phone: '13800138002', bedNo: '2号床' }
])

const maskPhone = (phone: string): string => {
  if (!phone || phone.length < 7) return phone
  return phone.slice(0, 3) + '****' + phone.slice(7)
}

const getStatusType = (status: number): string => {
  const map: Record<number, string> = { 0: 'warning', 1: 'danger', 2: 'info' }
  return map[status] || 'info'
}

const getStatusText = (status: number): string => {
  const map: Record<number, string> = { 0: '未满', 1: '已满', 2: '空置' }
  return map[status] || '未知'
}

const fetchRoomDetail = async () => {
  // TODO: 调用API获取寝室详情
}

const handleEdit = () => {
  // TODO: 编辑寝室
}

onMounted(() => {
  fetchRoomDetail()
})
</script>

<style scoped>
.room-detail {
  padding: var(--spacing-md);
  background: var(--bg-page);
}

.page-header {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: var(--font-size-lg);
  color: var(--color-text-primary);
  font-weight: 600;
  margin: 0;
}

.back-link {
  color: var(--color-primary);
  cursor: pointer;
  font-size: var(--font-size-sm);
}

.back-link:hover {
  color: var(--color-primary-dark);
}

.detail-card {
  background: var(--bg-card);
  padding: var(--spacing-lg);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-hover);
}

.detail-group {
  margin-bottom: var(--layout-group-gap);
}

.detail-group:last-of-type {
  margin-bottom: 0;
}

.group-title {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid var(--border-color);
}

.group-title__bar {
  width: 4px;
  height: 12px;
  background: var(--color-primary);
  border-radius: 2px;
}

.group-title__text {
  font-size: var(--font-size-base);
  color: var(--color-text-primary);
  font-weight: 500;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-md) var(--spacing-lg);
  padding: 0 var(--spacing-md);
}

.detail-item {
  display: flex;
  align-items: center;
}

.detail-label {
  width: var(--layout-label-width);
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
}

.detail-value {
  flex: 1;
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
}

.detail-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--button-gap);
  margin-top: var(--spacing-md);
  padding: var(--spacing-md) var(--spacing-lg);
  background: var(--bg-card);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-hover);
}

.detail-actions .el-button {
  width: var(--button-width);
  height: var(--button-height);
}
</style>
